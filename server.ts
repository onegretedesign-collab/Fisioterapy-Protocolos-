import crypto from 'crypto';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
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
const revokedTokenIds = new Map<string, number>();
const failedAttemptsByIp = new Map<string, { count: number; resetAt: number }>();

function pruneExpiredMemoryState(): void {
  const now = Date.now();
  for (const [jti, exp] of revokedTokenIds.entries()) {
    if (exp <= now) revokedTokenIds.delete(jti);
  }
  for (const [ip, entry] of failedAttemptsByIp.entries()) {
    if (entry.resetAt <= now) failedAttemptsByIp.delete(ip);
  }
}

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
  pruneExpiredMemoryState();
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

const DATA_DIR = path.resolve(__dirname, '.data');
const CLINICAL_STORE_PATH = path.resolve(DATA_DIR, 'clinical_records_v1.json');

interface ServerClinicalArchive {
  version: number;
  updatedAt: string;
  profile: Record<string, unknown> | null;
  patients: Record<string, unknown>[];
  anamneses: Record<string, unknown>[];
  patientProtocols: Record<string, unknown>[];
  evolutions: Record<string, unknown>[];
  terms: Record<string, unknown>[];
  ndiResults: Record<string, unknown>[];
}

function readClinicalArchiveFromDisk(): ServerClinicalArchive | null {
  try {
    if (!CLINICAL_STORE_PATH.startsWith(DATA_DIR + path.sep)) return null;
    if (!fs.existsSync(CLINICAL_STORE_PATH)) return null;
    const raw = fs.readFileSync(CLINICAL_STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<ServerClinicalArchive>;
    if (!parsed || typeof parsed !== 'object') return null;
    return {
      version: 1,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
      profile:
        parsed.profile && typeof parsed.profile === 'object'
          ? (parsed.profile as Record<string, unknown>)
          : null,
      patients: Array.isArray(parsed.patients)
        ? (parsed.patients as Record<string, unknown>[])
        : [],
      anamneses: Array.isArray(parsed.anamneses)
        ? (parsed.anamneses as Record<string, unknown>[])
        : [],
      patientProtocols: Array.isArray(parsed.patientProtocols)
        ? (parsed.patientProtocols as Record<string, unknown>[])
        : [],
      evolutions: Array.isArray(parsed.evolutions)
        ? (parsed.evolutions as Record<string, unknown>[])
        : [],
      terms: Array.isArray(parsed.terms) ? (parsed.terms as Record<string, unknown>[]) : [],
      ndiResults: Array.isArray(parsed.ndiResults)
        ? (parsed.ndiResults as Record<string, unknown>[])
        : [],
    };
  } catch {
    return null;
  }
}

function writeClinicalArchiveToDisk(archive: ServerClinicalArchive): boolean {
  try {
    if (!CLINICAL_STORE_PATH.startsWith(DATA_DIR + path.sep)) return false;
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tempPath = `${CLINICAL_STORE_PATH}.tmp`;
    if (!tempPath.startsWith(DATA_DIR + path.sep)) return false;
    fs.writeFileSync(tempPath, JSON.stringify(archive, null, 2), 'utf8');
    fs.renameSync(tempPath, CLINICAL_STORE_PATH);
    return true;
  } catch {
    return false;
  }
}

const SAFE_SIGNATURE_DATA_URL_REGEX =
  /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/;
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function sanitizePlainObject(input: Record<string, unknown>): Record<string, unknown> {
  const clean: Record<string, unknown> = Object.create(null) as Record<string, unknown>;
  for (const [key, value] of Object.entries(input)) {
    if (DANGEROUS_KEYS.has(key)) continue;
    if (key === 'signatureDataUrl') {
      const str = typeof value === 'string' ? value.trim() : '';
      clean[key] =
        str.length <= 250000 && SAFE_SIGNATURE_DATA_URL_REGEX.test(str) ? str : '';
    } else if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      clean[key] = value;
    } else if (value === null || value === undefined) {
      clean[key] = '';
    }
  }
  return { ...clean };
}

function sanitizeRecordArray(input: unknown, maxItems = 2500): Record<string, unknown>[] {
  if (!Array.isArray(input)) return [];
  const result: Record<string, unknown>[] = [];
  for (let i = 0; i < Math.min(input.length, maxItems); i += 1) {
    const item = input[i];
    if (item && typeof item === 'object' && !Array.isArray(item)) {
      const id = (item as Record<string, unknown>).id;
      if (typeof id === 'string' && id.trim().length > 0 && id.length <= 128) {
        result.push(sanitizePlainObject(item as Record<string, unknown>));
      }
    }
  }
  return result;
}

function mergeById(
  existing: Record<string, unknown>[],
  incoming: Record<string, unknown>[]
): Record<string, unknown>[] {
  const map = new Map<string, Record<string, unknown>>();
  for (const item of existing) {
    const id = typeof item.id === 'string' ? item.id : '';
    if (id) map.set(id, item);
  }
  for (const item of incoming) {
    const id = typeof item.id === 'string' ? item.id : '';
    if (id) map.set(id, item);
  }
  return Array.from(map.values());
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'same-origin');
    next();
  });
  app.use(express.json({ limit: '5mb' }));

  // ==================== PATIENT ACCESS AUTH API ====================
  app.get('/api/patient-access/status', (req, res) => {
    const envCreds = getEnvCredentials();
    const configured = Boolean(envCreds || claimedCredential);
    const token = extractBearerToken(req);
    const verified = token ? verifySessionToken(token) : null;
    const diskArchive = readClinicalArchiveFromDisk();

    res.json({
      configured,
      needsSetup: !configured,
      source: envCreds ? 'env' : claimedCredential ? 'claimed' : 'none',
      unlocked: Boolean(verified),
      login: verified?.sub ?? null,
      serverArchiveUpdatedAt: diskArchive?.updatedAt ?? null,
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
    pruneExpiredMemoryState();
    const token = extractBearerToken(req);
    const verified = token ? verifySessionToken(token) : null;
    if (verified) {
      revokedTokenIds.set(verified.jti, verified.exp);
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

  // ==================== PERSISTENT PATIENT RECORDS ARCHIVE API ====================
  app.get('/api/patient-records', (req, res) => {
    const token = extractBearerToken(req);
    const verified = token ? verifySessionToken(token) : null;
    if (!verified) {
      res.status(401).json({ error: 'Sessão bloqueada. Desbloqueie o acesso aos pacientes.' });
      return;
    }
    const archive = readClinicalArchiveFromDisk();
    res.json({
      hasArchive: Boolean(archive),
      archive,
    });
  });

  app.post('/api/patient-records', (req, res) => {
    const token = extractBearerToken(req);
    const verified = token ? verifySessionToken(token) : null;
    if (!verified) {
      res.status(401).json({ error: 'Sessão bloqueada. Desbloqueie o acesso aos pacientes.' });
      return;
    }

    const mode = req.body?.mode === 'merge' ? 'merge' : 'replace';
    const existing = readClinicalArchiveFromDisk();

    const incomingPatients = sanitizeRecordArray(req.body?.patients);
    const incomingAnamneses = sanitizeRecordArray(req.body?.anamneses);
    const incomingProtocols = sanitizeRecordArray(req.body?.patientProtocols);
    const incomingEvolutions = sanitizeRecordArray(req.body?.evolutions);
    const incomingTerms = sanitizeRecordArray(req.body?.terms);
    const incomingNdi = sanitizeRecordArray(req.body?.ndiResults);
    const incomingProfile =
      req.body?.profile && typeof req.body.profile === 'object' && !Array.isArray(req.body.profile)
        ? sanitizePlainObject(req.body.profile as Record<string, unknown>)
        : existing?.profile ?? null;

    const nextArchive: ServerClinicalArchive = {
      version: 1,
      updatedAt: new Date().toISOString(),
      profile: incomingProfile,
      patients:
        mode === 'merge' && existing
          ? mergeById(existing.patients, incomingPatients)
          : incomingPatients,
      anamneses:
        mode === 'merge' && existing
          ? mergeById(existing.anamneses, incomingAnamneses)
          : incomingAnamneses,
      patientProtocols:
        mode === 'merge' && existing
          ? mergeById(existing.patientProtocols, incomingProtocols)
          : incomingProtocols,
      evolutions:
        mode === 'merge' && existing
          ? mergeById(existing.evolutions, incomingEvolutions)
          : incomingEvolutions,
      terms:
        mode === 'merge' && existing ? mergeById(existing.terms, incomingTerms) : incomingTerms,
      ndiResults:
        mode === 'merge' && existing
          ? mergeById(existing.ndiResults, incomingNdi)
          : incomingNdi,
    };

    const ok = writeClinicalArchiveToDisk(nextArchive);
    if (!ok) {
      res.status(500).json({ error: 'Falha ao gravar arquivo de armazenamento no servidor.' });
      return;
    }

    res.json({
      ok: true,
      updatedAt: nextArchive.updatedAt,
      counts: {
        patients: nextArchive.patients.length,
        anamneses: nextArchive.anamneses.length,
        patientProtocols: nextArchive.patientProtocols.length,
        evolutions: nextArchive.evolutions.length,
        terms: nextArchive.terms.length,
        ndiResults: nextArchive.ndiResults.length,
      },
      archive: nextArchive,
    });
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
