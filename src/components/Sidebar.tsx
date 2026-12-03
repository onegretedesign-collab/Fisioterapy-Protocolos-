import React from 'react';
import {
  Activity,
  BookOpen,
  CheckSquare,
  ClipboardList,
  Cloud,
  CloudOff,
  Compass,
  Dumbbell,
  FileCheck,
  FileText,
  Home,
  Lock,
  LogOut,
  Share2,
  SlidersHorizontal,
  Stethoscope,
  TrendingUp,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { NavSection, ProfessionalProfile } from '../types';

interface SidebarProps {
  activeSection: NavSection;
  onSelect: (section: NavSection) => void;
  professional: ProfessionalProfile;
  onEditProfile: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  patientCount: number;
  patientAccessUnlocked: boolean;
  cloudUserEmail: string | null;
  cloudAuthReady: boolean;
  cloudConnecting: boolean;
  onConnectCloud: () => void;
  onDisconnectCloud: () => void;
}

const MAIN_MENU: { id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'inicio', label: 'Início', icon: Home },
  { id: 'pacientes', label: 'Pacientes Cadastrados', icon: Users },
  { id: 'protocolos', label: 'Protocolos', icon: ClipboardList },
  { id: 'conduta', label: 'Conduta Clínica', icon: Stethoscope },
  { id: 'guias', label: 'Guias Rápidos', icon: BookOpen },
  { id: 'decisao', label: 'Decisão Clínica', icon: Compass },
  { id: 'exercicios', label: 'Exercícios', icon: Dumbbell },
  { id: 'testes', label: 'Testes Especiais', icon: Activity },
  { id: 'ndi', label: 'Escala NDI', icon: SlidersHorizontal },
];

const TOOLS_MENU: { id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'anamnese', label: 'Anamnese', icon: FileText },
  { id: 'evolucao', label: 'Evolução Clínica', icon: TrendingUp },
  { id: 'termos', label: 'Termos', icon: FileCheck },
  { id: 'materiais', label: 'Material Paciente', icon: CheckSquare },
  { id: 'redes', label: 'Redes Sociais', icon: Share2 },
];

const PROTECTED_SECTIONS: NavSection[] = ['pacientes', 'anamnese', 'evolucao', 'termos'];

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelect,
  professional,
  onEditProfile,
  mobileOpen,
  onCloseMobile,
  patientCount,
  patientAccessUnlocked,
  cloudUserEmail,
  cloudAuthReady,
  cloudConnecting,
  onConnectCloud,
  onDisconnectCloud,
}) => {
  const handleNavClick = (id: NavSection) => {
    onSelect(id);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#111827] text-slate-200 select-none">
      {/* Brand header with Fisioterapy Logo above Menu Principal */}
      <div className="flex items-center justify-between gap-2 px-4 py-4 border-b border-slate-800/80">
        <button
          type="button"
          onClick={() => handleNavClick('inicio')}
          className="flex items-center text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-lg py-1 min-w-0 flex-1"
          aria-label="Fisioterapy — Ir para Início"
        >
          <img
            src="/assets/logo-fisioterapy-claro.png"
            onError={(e) => {
              const img = e.currentTarget;
              if (!img.dataset.fallbackTried) {
                img.dataset.fallbackTried = '1';
                img.src = 'https://i.postimg.cc/BvrSwm6N/LOGO-FISIOTERAPY-CLARO.png';
              }
            }}
            referrerPolicy="no-referrer"
            alt="Fisioterapy — Prevenção e Tratamento da Dor"
            className="w-full max-w-[196px] h-auto object-contain"
          />
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Fechar menu"
          className="lg:hidden p-1.5 text-slate-400 hover:text-white rounded-md shrink-0"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <div>
          <p className="px-3 mb-2 text-xs font-medium text-slate-400 tracking-wide">
            Menu Principal
          </p>
          <ul className="space-y-0.5">
            {MAIN_MENU.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-emerald-700 text-white'
                        : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-emerald-100' : 'text-slate-400'}`} />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.id === 'pacientes' && (
                      patientAccessUnlocked ? (
                        <span
                          className={`text-xs tabular-nums ${
                            isActive ? 'text-emerald-100' : 'text-slate-500'
                          }`}
                        >
                          {patientCount}
                        </span>
                      ) : (
                        <Lock
                          className={`w-3.5 h-3.5 shrink-0 ${
                            isActive ? 'text-emerald-100' : 'text-slate-500'
                          }`}
                        />
                      )
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <p className="px-3 mb-2 text-xs font-medium text-slate-400 tracking-wide">
            Ferramentas
          </p>
          <ul className="space-y-0.5">
            {TOOLS_MENU.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-emerald-700 text-white'
                        : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-emerald-100' : 'text-slate-400'}`} />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {!patientAccessUnlocked && PROTECTED_SECTIONS.includes(item.id) && (
                      <Lock
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isActive ? 'text-emerald-100' : 'text-slate-500'
                        }`}
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Cloud Database Sync & Professional footer */}
      <div className="p-3 border-t border-slate-800/80 space-y-2">
        {!cloudAuthReady ? (
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800/70 border border-slate-700/80">
            <Cloud className="w-4 h-4 text-emerald-400 animate-pulse shrink-0" />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-slate-200 leading-tight">
                Restaurando conexão...
              </p>
              <p className="text-[11px] text-slate-400 truncate">Conta Google vinculada</p>
            </div>
          </div>
        ) : cloudUserEmail ? (
          <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-emerald-950/50 border border-emerald-700/50">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <div className="relative shrink-0">
                <Cloud className="w-4 h-4 text-emerald-400" />
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-[#111827]" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-emerald-300 leading-tight">
                  Banco Sempre Conectado
                </p>
                <p className="text-[11px] text-slate-300 truncate">{cloudUserEmail}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onDisconnectCloud}
              title="Desconectar e-mail do banco de dados"
              className="p-1.5 text-slate-300 hover:text-white rounded-md hover:bg-slate-800 shrink-0 cursor-pointer transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onConnectCloud}
            disabled={cloudConnecting}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 border border-emerald-600 text-xs font-semibold text-white disabled:opacity-60 transition-colors cursor-pointer"
          >
            <CloudOff className="w-3.5 h-3.5 shrink-0" />
            <span>{cloudConnecting ? 'Conectando...' : 'Conectar Conta Google'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            onEditProfile();
            onCloseMobile();
          }}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-800/80 transition-colors text-left"
        >
          <div className="w-8 h-8 rounded-lg bg-emerald-700/30 border border-emerald-500/30 flex items-center justify-center text-emerald-300 shrink-0">
            <UserCheck className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-semibold text-white leading-snug">{professional.name}</p>
            <p className="text-xs text-slate-400 truncate mt-0.5">{professional.crefito}</p>
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0 border-r border-slate-800">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
