import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, FileDown, Search } from 'lucide-react';
import { ANATOMICAL_REGIONS, QUICK_GUIDES } from '../data/clinicalData';
import { AnatomicalRegion, PrintableDocument } from '../types';

interface QuickGuidesViewProps {
  highlightedGuideId?: string | null;
  onPrintDocument: (doc: PrintableDocument) => void;
}

export const QuickGuidesView: React.FC<QuickGuidesViewProps> = ({
  highlightedGuideId,
  onPrintDocument,
}) => {
  const [search, setSearch] = useState('');
  const [regionFilter, setRegionFilter] = useState<'Todas' | AnatomicalRegion>('Todas');
  const [expandedId, setExpandedId] = useState<string | null>(QUICK_GUIDES[0]?.id ?? null);

  useEffect(() => {
    if (highlightedGuideId) {
      setExpandedId(highlightedGuideId);
      setRegionFilter('Todas');
      setSearch('');
    }
  }, [highlightedGuideId]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return QUICK_GUIDES.filter((g) => {
      const matchesRegion = regionFilter === 'Todas' || g.region === regionFilter;
      const matchesSearch =
        !q ||
        g.title.toLowerCase().includes(q) ||
        g.region.toLowerCase().includes(q) ||
        g.summary.toLowerCase().includes(q);
      return matchesRegion && matchesSearch;
    });
  }, [search, regionFilter]);

  const handleExport = (guide: (typeof QUICK_GUIDES)[number]) => {
    onPrintDocument({
      title: guide.title,
      subtitle: `Região: ${guide.region} · ${guide.summary}`,
      date: new Date().toLocaleDateString('pt-BR'),
      sections: [
        { heading: 'Foco Clínico Imediato', items: guide.immediateFocus },
        { heading: 'Exercícios-Chave', items: guide.recommendedExercises },
        { heading: 'Orientação Domiciliar', text: guide.homeAdvice },
        { heading: 'Sinais de Alerta (Bandeiras Vermelhas)', items: guide.redFlags },
      ],
    });
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Guias de Conduta</h1>
        <p className="text-sm text-slate-600 mt-1">
          Resumo objetivo de conduta para consulta rápida durante o atendimento clínico.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar guia por patologia ou sintoma..."
            className="w-full h-10 pl-10 pr-4 rounded-lg bg-white border border-slate-200 text-sm focus:outline-none focus:border-emerald-600"
          />
        </div>
        <select
          value={regionFilter}
          onChange={(e) => setRegionFilter(e.target.value as 'Todas' | AnatomicalRegion)}
          className="h-10 px-3.5 rounded-lg bg-white border border-slate-200 text-sm text-slate-700 focus:outline-none focus:border-emerald-600"
        >
          <option value="Todas">Todas as regiões</option>
          {ANATOMICAL_REGIONS.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      {/* Expandable list */}
      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
            Nenhum guia encontrado para o filtro atual.
          </div>
        ) : (
          filtered.map((guide) => {
            const isOpen = expandedId === guide.id;
            return (
              <div
                key={guide.id}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : guide.id)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50/70 transition-colors"
                >
                  <div className="min-w-0">
                    <h2 className="text-sm sm:text-base font-semibold text-slate-900 truncate">
                      {guide.title}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      {guide.region} · {guide.summary}
                    </p>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-2 border-t border-slate-100 space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                        <h3 className="text-xs font-semibold text-slate-900 mb-2">
                          Foco Clínico Imediato
                        </h3>
                        <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-4">
                          {guide.immediateFocus.map((item, i) => (
                            <li key={i}>{item}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <h3 className="text-xs font-semibold text-slate-900 mb-2">
                            Exercícios Prioritários
                          </h3>
                          <ul className="space-y-1 text-sm text-slate-700 list-disc pl-4">
                            {guide.recommendedExercises.map((item, i) => (
                              <li key={i}>{item}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                          <h3 className="text-xs font-semibold text-slate-900 mb-1">
                            Orientação Domiciliar
                          </h3>
                          <p className="text-xs text-slate-700 leading-relaxed">{guide.homeAdvice}</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-slate-100">
                      <div className="flex items-start gap-2 text-xs text-amber-900">
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <span>
                          <strong className="font-semibold">Atenção:</strong>{' '}
                          {guide.redFlags.join(' · ')}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleExport(guide)}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors whitespace-nowrap shrink-0"
                      >
                        <FileDown className="w-3.5 h-3.5 text-emerald-700" />
                        Gerar PDF
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
