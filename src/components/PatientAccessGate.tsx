import React, { useState } from 'react';
import { Eye, EyeOff, KeyRound, Lock, ShieldCheck, X } from 'lucide-react';

export interface PatientAccessAuthProps {
  needsSetup: boolean;
  loadingStatus: boolean;
  onLogin: (login: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  onSetup: (login: string, password: string) => Promise<{ ok: boolean; error?: string }>;
}

interface AccessFormProps extends PatientAccessAuthProps {
  title?: string;
  description?: string;
  onSuccess?: () => void;
}

const PatientAccessForm: React.FC<AccessFormProps> = ({
  needsSetup,
  loadingStatus,
  onLogin,
  onSetup,
  title,
  description,
  onSuccess,
}) => {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedLogin = login.trim();
    if (!trimmedLogin || !password) {
      setError('Preencha o login e a senha para continuar.');
      return;
    }

    if (needsSetup) {
      if (trimmedLogin.length < 3) {
        setError('O login deve ter pelo menos 3 caracteres.');
        return;
      }
      if (password.length < 6) {
        setError('A senha deve ter pelo menos 6 caracteres.');
        return;
      }
      if (password !== confirmPassword) {
        setError('As senhas digitadas não coincidem.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const result = needsSetup
        ? await onSetup(trimmedLogin, password)
        : await onLogin(trimmedLogin, password);

      if (!result.ok) {
        setError(result.error || 'Login ou senha incorretos.');
        return;
      }

      setPassword('');
      setConfirmPassword('');
      onSuccess?.();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
          {needsSetup ? (
            <KeyRound className="w-5 h-5 text-emerald-800" />
          ) : (
            <Lock className="w-5 h-5 text-emerald-800" />
          )}
        </div>
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            {needsSetup
              ? 'Definir Login e Senha dos Pacientes'
              : title || 'Acesso Restrito — Dados dos Pacientes'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
            {needsSetup
              ? 'Primeiro acesso: cadastre o login e a senha que protegerão o cadastro de pacientes e todos os campos com nomes e prontuários.'
              : description ||
                'Informe o login e a senha de acesso para visualizar ou editar nomes, fichas e dados dos pacientes.'}
          </p>
        </div>
      </div>

      {loadingStatus ? (
        <div className="py-6 text-center text-xs text-slate-500">
          Verificando proteção de acesso...
        </div>
      ) : (
        <>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Login de Acesso
              </label>
              <input
                type="text"
                autoComplete="username"
                required
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                placeholder="Digite o login"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {needsSetup ? 'Criar Senha' : 'Senha'}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={needsSetup ? 'new-password' : 'current-password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Digite a senha"
                  className="w-full h-10 pl-3 pr-10 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {needsSetup && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Confirmar Senha
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repita a senha"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>
            )}
          </div>

          {error && (
            <div className="px-3 py-2.5 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-10 inline-flex items-center justify-center gap-2 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            {submitting
              ? 'Verificando...'
              : needsSetup
                ? 'Salvar Senha e Desbloquear'
                : 'Desbloquear Dados dos Pacientes'}
          </button>

          <p className="text-[11px] text-slate-500 text-center">
            A mesma senha libera o acesso aos pacientes cadastrados e a todos os campos com dados de pacientes nesta sessão.
          </p>
        </>
      )}
    </form>
  );
};

interface PatientAccessGateProps extends PatientAccessAuthProps {
  sectionTitle: string;
  sectionSubtitle?: string;
}

export const PatientAccessGate: React.FC<PatientAccessGateProps> = ({
  sectionTitle,
  sectionSubtitle,
  needsSetup,
  loadingStatus,
  onLogin,
  onSetup,
}) => {
  return (
    <div className="max-w-xl mx-auto py-8 sm:py-12">
      <div className="mb-6 text-center">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">{sectionTitle}</h1>
        {sectionSubtitle && (
          <p className="text-sm text-slate-500 mt-1">{sectionSubtitle}</p>
        )}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7 shadow-sm">
        <PatientAccessForm
          needsSetup={needsSetup}
          loadingStatus={loadingStatus}
          onLogin={onLogin}
          onSetup={onSetup}
        />
      </div>
    </div>
  );
};

interface PatientAccessModalProps extends PatientAccessAuthProps {
  open: boolean;
  onClose: () => void;
}

export const PatientAccessModal: React.FC<PatientAccessModalProps> = ({
  open,
  onClose,
  needsSetup,
  loadingStatus,
  onLogin,
  onSetup,
}) => {
  if (!open) return null;

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
      <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 bg-slate-50 border-b border-slate-200">
          <span className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
            Proteção de Prontuários
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="p-1 text-slate-500 hover:text-slate-900 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6">
          <PatientAccessForm
            needsSetup={needsSetup}
            loadingStatus={loadingStatus}
            onLogin={onLogin}
            onSetup={onSetup}
            onSuccess={onClose}
          />
        </div>
      </div>
    </div>
  );
};

interface LockedPatientFieldProps {
  label?: string;
  helperText?: string;
  onRequestUnlock: () => void;
}

export const LockedPatientField: React.FC<LockedPatientFieldProps> = ({
  label,
  helperText = 'Digite a senha de acesso para visualizar ou vincular pacientes cadastrados.',
  onRequestUnlock,
}) => {
  return (
    <div>
      {label && (
        <label className="block text-xs font-semibold text-slate-700 mb-1">{label}</label>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200">
        <div className="flex items-center gap-2 min-w-0">
          <Lock className="w-4 h-4 text-emerald-700 shrink-0" />
          <span className="text-xs text-slate-600 truncate">{helperText}</span>
        </div>
        <button
          type="button"
          onClick={onRequestUnlock}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <KeyRound className="w-3.5 h-3.5" />
          Desbloquear
        </button>
      </div>
    </div>
  );
};
