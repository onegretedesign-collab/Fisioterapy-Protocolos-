import crypto from 'crypto';
import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000; // 5 minutes
const RATE_LIMIT_MAX_ATTEMPTS = 12;

// Ephemeral HMAC key if SESSION_SECRET is not provided in environment
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

interface ClaimedCredential {
  login: string;
  salt: string;
  hashHex: string;
}

let claimedCredential: ClaimedCredential | null = null;
const revokedTokenIds = new Set<string>();
const failedAttemptsByIp = new Map<string, { count: number; resetAt: number }>();

function getEnvCredentials(): { login: string; password: string } | null {
  const envPass = process.env.PATIENT_ACCESS_PASSWORD?.trim();
  if (!envPass) return null;
  const envLogin = process.env.PATIENT_ACCESS_LOGIN?.trim() || 'admin';
  return { login: envLogin, password: envPass };
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const hashB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function hashPasswordScrypt(password: string, saltHex: string): string {
  return crypto.scryptSync(password, saltHex, 64).toString('hex');
}

function verifyPasswordScrypt(password: string, saltHex: string, expectedHex: string): boolean {
  const derived = crypto.scryptSync(password, saltHex, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function signSessionToken(login: string): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const payload = {
    sub: login,
    jti: crypto.randomBytes(16).toString('hex'),
    iat: Date.now(),
    exp: expiresAt,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return {
    token: `${encodedPayload}.${signature}`,
    expiresAt,
  };
}

function verifySessionToken(
  token: string
): { sub: string; jti: string; exp: number } | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  const sigBuf = Buffer.from(signature, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as {
      sub?: string;
      jti?: string;
      exp?: number;
    };
    if (!parsed.sub || !parsed.jti || typeof parsed.exp !== 'number') return null;
    if (parsed.exp <= Date.now()) return null;
    if (revokedTokenIds.has(parsed.jti)) return null;
    return { sub: parsed.sub, jti: parsed.jti, exp: parsed.exp };
  } catch {
    return null;
  }
}

function extractBearerToken(req: express.Request): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return null;
  if (!header.startsWith('Bearer ')) return null;
  return header.slice(7).trim() || null;
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = failedAttemptsByIp.get(ip);
  if (!entry || now > entry.resetAt) {
    return true;
  }
  return entry.count < RATE_LIMIT_MAX_ATTEMPTS;
}

function recordFailedAttempt(ip: string): void {
  const now = Date.now();
  const entry = failedAttemptsByIp.get(ip);
  if (!entry || now > entry.resetAt) {
    failedAttemptsByIp.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

function clearFailedAttempts(ip: string): void {
  failedAttemptsByIp.delete(ip);
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  // ==================== PATIENT ACCESS AUTH API ====================
  app.get('/api/patient-access/status', (req, res) => {
    const envCreds = getEnvCredentials();
    const configured = Boolean(envCreds || claimedCredential);
    const token = extractBearerToken(req);
    const verified = token ? verifySessionToken(token) : null;

    res.json({
      configured,
      needsSetup: !configured,
      source: envCreds ? 'env' : claimedCredential ? 'claimed' : 'none',
      unlocked: Boolean(verified),
      login: verified?.sub ?? null,
    });
  });

  app.post('/api/patient-access/setup', (req, res) => {
    // Only permitted once if neither env secret nor claimed credential exists
    if (getEnvCredentials() || claimedCredential) {
      res.status(409).json({
        error: 'A senha de acesso aos pacientes já está configurada.',
      });
      return;
    }

    const rawLogin = typeof req.body?.login === 'string' ? req.body.login.trim() : '';
    const rawPassword = typeof req.body?.password === 'string' ? req.body.password : '';

    if (rawLogin.length < 3 || rawLogin.length > 64) {
      res.status(400).json({ error: 'Informe um login entre 3 e 64 caracteres.' });
      return;
    }
    if (rawPassword.length < 6 || rawPassword.length > 128) {
      res.status(400).json({ error: 'Informe uma senha entre 6 e 128 caracteres.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hashHex = hashPasswordScrypt(rawPassword, salt);
    claimedCredential = {
      login: rawLogin,
      salt,
      hashHex,
    };

    const { token, expiresAt } = signSessionToken(rawLogin);
    res.status(201).json({
      unlocked: true,
      login: rawLogin,
      token,
      expiresAt,
    });
  });

  app.post('/api/patient-access/login', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Muitas tentativas incorretas. Aguarde alguns minutos e tente novamente.',
      });
      return;
    }

    const envCreds = getEnvCredentials();
    if (!envCreds && !claimedCredential) {
      res.status(409).json({
        error: 'Configure o login e a senha de acesso antes de entrar.',
        needsSetup: true,
      });
      return;
    }

    const rawLogin = typeof req.body?.login === 'string' ? req.body.login.trim() : '';
    const rawPassword = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!rawLogin || !rawPassword || rawLogin.length > 64 || rawPassword.length > 128) {
      recordFailedAttempt(clientIp);
      res.status(401).json({ error: 'Login ou senha incorretos.' });
      return;
    }

    let isValid = false;
    if (envCreds) {
      const loginOk = timingSafeStringEqual(rawLogin.toLowerCase(), envCreds.login.toLowerCase());
      const passOk = timingSafeStringEqual(rawPassword, envCreds.password);
      isValid = loginOk && passOk;
    } else if (claimedCredential) {
      const loginOk = timingSafeStringEqual(
        rawLogin.toLowerCase(),
        claimedCredential.login.toLowerCase()
      );
      const passOk = verifyPasswordScrypt(
        rawPassword,
        claimedCredential.salt,
        claimedCredential.hashHex
      );
      isValid = loginOk && passOk;
    }

    if (!isValid) {
      recordFailedAttempt(clientIp);
      res.status(401).json({ error: 'Login ou senha incorretos.' });
      return;
    }

    clearFailedAttempts(clientIp);
    const activeLogin = envCreds ? envCreds.login : claimedCredential!.login;
    const { token, expiresAt } = signSessionToken(activeLogin);
    res.json({
      unlocked: true,
      login: activeLogin,
      token,
      expiresAt,
    });
  });

  app.post('/api/patient-access/logout', (req, res) => {
    const token = extractBearerToken(req);
    const verified = token ? verifySessionToken(token) : null;
    if (verified) {
      revokedTokenIds.add(verified.jti);
    }
    res.json({ unlocked: false });
  });

  app.get('/api/patient-access/verify', (req, res) => {
    const token = extractBearerToken(req);
    const verified = token ? verifySessionToken(token) : null;
    if (!verified) {
      res.status(401).json({ unlocked: false });
      return;
    }
    res.json({ unlocked: true, login: verified.sub, expiresAt: verified.exp });
  });

  // ==================== VITE / STATIC FRONTEND ====================
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Fisioterapy server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
