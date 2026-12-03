import React, { useMemo, useRef, useState } from 'react';
import { ArrowRight, Lock, Menu, Search, Unlock, X } from 'lucide-react';
import {
  EXERCISES_LIBRARY,
  PATHOLOGY_PROTOCOLS,
  PATIENT_MATERIALS,
  QUICK_GUIDES,
  SPECIAL_TESTS,
} from '../data/clinicalData';
import { NavSection, Patient } from '../types';

export interface SearchJumpResult {
  id: string;
  title: string;
  category: string;
  section: NavSection;
  region?: string;
}

interface TopBarProps {
  activeSection: NavSection;
  patients: Patient[];
  patientAccessUnlocked: boolean;
  onRequestUnlockPatients: () => void;
  onLockPatients: () => void;
  onOpenMobileMenu: () => void;
  onJumpToResult: (result: SearchJumpResult) => void;
}

const SECTION_TITLES: Record<NavSection, string> = {
  inicio: 'Painel Inicial',
  pacientes: 'Pacientes Cadastrados',
  protocolos: 'Protocolos por Patologia',
  conduta: 'Conduta Clínica',
  guias: 'Guias Rápidos de Conduta',
  decisao: 'Tomada de Decisão Clínica',
  exercicios: 'Prescrição de Exercícios',
  testes: 'Testes Ortopédicos Especiais',
  ndi: 'Escala NDI (Índice de Incapacidade Cervical)',
  anamnese: 'Ficha de Anamnese',
  evolucao: 'Evolução Clínica',
  termos: 'Termos Clínicos',
  materiais: 'Materiais para Pacientes',
  redes: 'Conteúdo para Redes Sociais',
};

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  patients,
  patientAccessUnlocked,
  onRequestUnlockPatients,
  onLockPatients,
  onOpenMobileMenu,
  onJumpToResult,
}) => {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const results = useMemo<SearchJumpResult[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const list: SearchJumpResult[] = [];

    for (const p of PATHOLOGY_PROTOCOLS) {
      if (
        p.title.toLowerCase().includes(q) ||
        p.region.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q)
      ) {
        list.push({
          id: p.id,
          title: p.title,
          category: `Protocolo · ${p.region}`,
          section: 'protocolos',
          region: p.region,
        });
      }
    }

    for (const ex of EXERCISES_LIBRARY) {
      if (
        ex.name.toLowerCase().includes(q) ||
        ex.region.toLowerCase().includes(q) ||
        ex.objective.toLowerCase().includes(q)
      ) {
        list.push({
          id: ex.id,
          title: ex.name,
          category: `Exercício · ${ex.region}`,
          section: 'exercicios',
          region: ex.region,
        });
      }
    }

    for (const g of QUICK_GUIDES) {
      if (g.title.toLowerCase().includes(q) || g.region.toLowerCase().includes(q)) {
        list.push({
          id: g.id,
          title: g.title,
          category: `Guia Rápido · ${g.region}`,
          section: 'guias',
          region: g.region,
        });
      }
    }

    for (const t of SPECIAL_TESTS) {
      if (
        t.name.toLowerCase().includes(q) ||
        t.structure.toLowerCase().includes(q) ||
        t.region.toLowerCase().includes(q)
      ) {
        list.push({
          id: t.id,
          title: t.name,
          category: `Teste Especial · ${t.region}`,
          section: 'testes',
          region: t.region,
        });
      }
    }

    if (patientAccessUnlocked) {
      for (const pat of patients) {
        if (
          pat.name.toLowerCase().includes(q) ||
          pat.diagnosis.toLowerCase().includes(q)
        ) {
          list.push({
            id: pat.id,
            title: pat.name,
            category: `Paciente · ${pat.diagnosis || 'Cadastrado'}`,
            section: 'pacientes',
          });
        }
      }
    }

    for (const m of PATIENT_MATERIALS) {
      if (m.title.toLowerCase().includes(q) || m.region.toLowerCase().includes(q)) {
        list.push({
          id: m.id,
          title: m.title,
          category: `Material Paciente · ${m.region}`,
          section: 'materiais',
        });
      }
    }

    return list.slice(0, 10);
  }, [query, patients, patientAccessUnlocked]);

  const handleSelect = (item: SearchJumpResult) => {
    onJumpToResult(item);
    setQuery('');
    setOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 bg-[#3A5109] text-white border-b border-emerald-950/60">
      <div className="flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 h-16">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Abrir menu lateral"
            className="lg:hidden p-2 -ml-2 rounded-lg text-emerald-100 hover:bg-white/10 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="text-sm font-medium text-emerald-50 truncate hidden sm:inline">
            {SECTION_TITLES[activeSection]}
          </span>
        </div>

        {/* Global live search + Patient lock toggle */}
        <div className="flex items-center gap-2.5 flex-1 justify-end min-w-0">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-emerald-200/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onFocus={() => setOpen(true)}
              onBlur={() => setTimeout(() => setOpen(false), 180)}
              onChange={(e) => {
                setQuery(e.target.value);
                setOpen(true);
              }}
              placeholder={
                patientAccessUnlocked
                  ? 'Buscar protocolos, exercícios, guias, pacientes...'
                  : 'Buscar protocolos, exercícios, guias...'
              }
              className="w-full h-10 pl-10 pr-9 rounded-lg bg-white/12 border border-white/20 text-sm text-white placeholder:text-emerald-100/70 focus:outline-none focus:bg-white/18 focus:border-white/40 transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                aria-label="Limpar busca"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-emerald-100/80 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            {open && query.trim().length > 0 && (
              <div className="absolute left-0 right-0 top-12 bg-white text-slate-900 rounded-xl border border-slate-200 shadow-xl overflow-hidden z-50">
                {results.length === 0 ? (
                  <div className="px-4 py-5 text-sm text-slate-500 text-center">
                    Nenhum resultado encontrado para &ldquo;{query}&rdquo;.
                  </div>
                ) : (
                  <ul className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                    {results.map((item) => (
                      <li key={`${item.section}-${item.id}`}>
                        <button
                          type="button"
                          onMouseDown={() => handleSelect(item)}
                          className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-emerald-50/70 transition-colors"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-900 truncate">
                              {item.title}
                            </p>
                            <p className="text-xs text-slate-500 truncate mt-0.5">
                              {item.category}
                            </p>
                          </div>
                          <ArrowRight className="w-4 h-4 text-emerald-700 shrink-0" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {patientAccessUnlocked ? (
            <button
              type="button"
              onClick={onLockPatients}
              title="Bloquear acesso aos dados dos pacientes"
              className="inline-flex items-center gap-1.5 h-10 px-3 rounded-lg bg-white/12 hover:bg-white/20 border border-white/20 text-xs font-medium text-emerald-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Unlock className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Bloquear Pacientes</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onRequestUnlockPatients}
              title="Desbloquear acesso aos dados dos pacientes"
              className="inline-flex items-center gap-1.5 h-10 px-3 rounded-lg bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Desbloquear</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
