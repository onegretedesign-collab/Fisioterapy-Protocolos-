import React from 'react';
import {
  Activity,
  ArrowRight,
  BookOpen,
  ClipboardList,
  Compass,
  Dumbbell,
  FileText,
  KeyRound,
  Lock,
  Stethoscope,
  TrendingUp,
  Users,
} from 'lucide-react';
import { ANATOMICAL_REGIONS, EXERCISES_LIBRARY, PATHOLOGY_PROTOCOLS } from '../data/clinicalData';
import { AnatomicalRegion, NavSection, Patient } from '../types';

interface HomeViewProps {
  patients: Patient[];
  evolutionCount: number;
  anamnesisCount: number;
  patientAccessUnlocked: boolean;
  onRequestUnlockPatients: () => void;
  onNavigate: (section: NavSection) => void;
  onJumpToRegion: (region: AnatomicalRegion) => void;
}

const QUICK_MODULES: {
  id: NavSection;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'protocolos',
    title: 'Protocolos',
    description: 'Protocolos clínicos por patologia e fase de tratamento',
    icon: ClipboardList,
  },
  {
    id: 'conduta',
    title: 'Conduta Clínica',
    description: 'Direcionamento por região, sintoma e irritabilidade',
    icon: Stethoscope,
  },
  {
    id: 'guias',
    title: 'Guias Rápidos',
    description: 'Consulta objetiva à beira do atendimento',
    icon: BookOpen,
  },
  {
    id: 'decisao',
    title: 'Decisão Clínica',
    description: 'Suporte para progressão ou reavaliação por EVA e função',
    icon: Compass,
  },
  {
    id: 'exercicios',
    title: 'Exercícios',
    description: 'Biblioteca detalhada com prescritor pronto para PDF',
    icon: Dumbbell,
  },
  {
    id: 'anamnese',
    title: 'Anamnese',
    description: 'Avaliação completa com assinatura digital do paciente',
    icon: FileText,
  },
  {
    id: 'evolucao',
    title: 'Evolução Clínica',
    description: 'Registro por sessão com acompanhamento visual de dor',
    icon: TrendingUp,
  },
  {
    id: 'pacientes',
    title: 'Pacientes',
    description: 'Cadastro, histórico clínico, termos e prontuários',
    icon: Users,
  },
];

export const HomeView: React.FC<HomeViewProps> = ({
  patients,
  evolutionCount,
  anamnesisCount,
  patientAccessUnlocked,
  onRequestUnlockPatients,
  onNavigate,
  onJumpToRegion,
}) => {
  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Welcome Banner */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Bem-vindo à Fisioterapy
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5 max-w-2xl">
            Prevenção e tratamento da dor — protocolos por fase, condutas, testes especiais, exercícios e prontuário em um só lugar.
          </p>
        </div>
        <div className="flex items-center gap-6 text-sm text-slate-600 shrink-0 tabular-nums">
          <div>
            <span className="block text-xl font-bold text-slate-900">
              {patientAccessUnlocked ? patients.length : '••'}
            </span>
            <span className="text-xs text-slate-500">Pacientes ativos</span>
          </div>
          <div className="h-8 w-px bg-slate-200" aria-hidden="true" />
          <div>
            <span className="block text-xl font-bold text-slate-900">{PATHOLOGY_PROTOCOLS.length}</span>
            <span className="text-xs text-slate-500">Protocolos</span>
          </div>
          <div className="h-8 w-px bg-slate-200" aria-hidden="true" />
          <div>
            <span className="block text-xl font-bold text-slate-900">{EXERCISES_LIBRARY.length}</span>
            <span className="text-xs text-slate-500">Exercícios</span>
          </div>
        </div>
      </section>

      {/* Main 8-card Feature Grid */}
      <section>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {QUICK_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onNavigate(mod.id)}
                className="group text-left bg-white p-5 rounded-xl border border-slate-200 hover:border-emerald-600/50 transition-colors flex flex-col justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              >
                <div className="w-10 h-10 rounded-lg bg-emerald-700 text-white flex items-center justify-center shrink-0 group-hover:bg-emerald-800 transition-colors">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-semibold text-slate-900">{mod.title}</h2>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-700 transition-colors shrink-0" />
                  </div>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {mod.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Anatomical Regions & Procedures Quick Jump */}
      <section className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Regiões Anatômicas e Procedimentos</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Acesse diretamente os protocolos clínicos organizados por segmento corporal ou técnica terapêutica
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('testes')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 hover:text-emerald-800 whitespace-nowrap shrink-0"
          >
            <Activity className="w-3.5 h-3.5" />
            Ver Testes Especiais
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5">
          {ANATOMICAL_REGIONS.map((region) => {
            const count = PATHOLOGY_PROTOCOLS.filter((p) => p.region === region).length;
            return (
              <button
                key={region}
                type="button"
                onClick={() => onJumpToRegion(region)}
                className="px-3 py-3 rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-emerald-50 hover:border-emerald-600/40 text-center transition-colors"
              >
                <span className="block text-xs sm:text-sm font-medium text-slate-800 truncate" title={region}>
                  {region}
                </span>
                <span className="block text-xs text-slate-500 mt-0.5 tabular-nums">
                  {count} {count === 1 ? 'protocolo' : 'protocolos'}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Clinical Summary & Quick Tools Strip */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="text-base font-semibold text-slate-900">Pacientes Recentes</h2>
            <button
              type="button"
              onClick={() => onNavigate('pacientes')}
              className="text-xs font-medium text-emerald-700 hover:text-emerald-800 whitespace-nowrap shrink-0"
            >
              Ver todos
            </button>
          </div>
          {!patientAccessUnlocked ? (
            <div className="py-6 px-4 rounded-lg bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
                  <Lock className="w-4 h-4 text-emerald-800" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Nomes e dados de pacientes protegidos por senha
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Informe o login e a senha de acesso para visualizar os pacientes recentes e seus prontuários.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onRequestUnlockPatients}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5" />
                Desbloquear Pacientes
              </button>
            </div>
          ) : patients.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">
              Nenhum paciente cadastrado ainda. Cadastre seu primeiro paciente para iniciar prontuários e evoluções.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {patients.slice(0, 4).map((p) => (
                <div
                  key={p.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{p.name}</p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {p.diagnosis || 'Avaliação pendente'} · {p.insurance}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => onNavigate('anamnese')}
                      className="text-xs font-medium text-slate-600 hover:text-emerald-700 whitespace-nowrap"
                    >
                      Anamnese
                    </button>
                    <span className="text-slate-300" aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() => onNavigate('evolucao')}
                      className="text-xs font-medium text-emerald-700 hover:text-emerald-800 whitespace-nowrap"
                    >
                      Evoluir
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Ferramentas de Consultório</h2>
            <p className="text-xs text-slate-500 mt-1">
              Documentos prontos para entrega e educação do paciente.
            </p>
            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-600">Anamneses salvas</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {patientAccessUnlocked ? anamnesisCount : '••'}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-600">Evoluções registradas</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {patientAccessUnlocked ? evolutionCount : '••'}
                </span>
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => onNavigate('materiais')}
              className="w-full py-2.5 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              Orientações para Pacientes
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onNavigate('termos')}
                className="py-2 px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors whitespace-nowrap"
              >
                Gerar Termos
              </button>
              <button
                type="button"
                onClick={() => onNavigate('redes')}
                className="py-2 px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors whitespace-nowrap"
              >
                Redes Sociais
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
