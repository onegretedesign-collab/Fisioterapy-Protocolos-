import React, { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { SPECIAL_TESTS } from '../data/clinicalData';
import { AnatomicalRegion } from '../types';

interface SpecialTestsViewProps {
  highlightedTestId?: string | null;
}

const TEST_REGIONS: ('Todas' | AnatomicalRegion)[] = [
  'Todas',
  'Coluna',
  'Ombro',
  'Cotovelo',
  'Joelho',
  'Quadril',
  'Tornozelo',
  'Mão',
];

export const SpecialTestsView: React.FC<SpecialTestsViewProps> = ({ highlightedTestId }) => {
  const [region, setRegion] = useState<'Todas' | AnatomicalRegion>('Todas');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (highlightedTestId) {
      const found = SPECIAL_TESTS.find((t) => t.id === highlightedTestId);
      if (found) {
        setRegion(found.region);
        setSearch(found.name);
      }
    }
  }, [highlightedTestId]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SPECIAL_TESTS.filter((t) => {
      const matchRegion = region === 'Todas' || t.region === region;
      const matchSearch =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.structure.toLowerCase().includes(q) ||
        t.positiveFinding.toLowerCase().includes(q);
      return matchRegion && matchSearch;
    });
  }, [region, search]);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Testes Ortopédicos Especiais</h1>
        <p className="text-sm text-slate-600 mt-1">
          Referência rápida de posicionamento, execução passo a passo, sinal positivo e interpretação clínica.
        </p>
      </div>

      {/* Filters */}
      <div className="space-y-3">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar teste por nome ou estrutura (ex: LCA, menisco, ciático)..."
            className="w-full h-10 pl-10 pr-4 rounded-lg bg-white border border-slate-200 text-sm focus:outline-none focus:border-emerald-600"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {TEST_REGIONS.map((r) => {
            const active = r === region;
            return (
              <button
                key={r}
                type="button"
                onClick={() => setRegion(r)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-emerald-700 text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {r}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tests Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          Nenhum teste ortopédico encontrado para esta busca.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((test) => (
            <article
              key={test.id}
              className="bg-white rounded-xl border border-slate-200 p-5 space-y-3"
            >
              <div className="pb-3 border-b border-slate-100">
                <p className="text-xs font-medium text-emerald-700">
                  {test.region} · {test.structure}
                </p>
                <h2 className="text-base font-bold text-slate-900 mt-0.5">{test.name}</h2>
              </div>

              <div className="space-y-2.5 text-sm text-slate-700 leading-relaxed">
                <p>
                  <strong className="font-semibold text-slate-900">Posicionamento:</strong>{' '}
                  {test.positioning}
                </p>
                <p>
                  <strong className="font-semibold text-slate-900">Execução:</strong>{' '}
                  {test.execution}
                </p>
                <p className="p-3 rounded-lg bg-emerald-50/60 border border-emerald-200/70 text-xs text-emerald-950">
                  <strong className="font-semibold">Teste Positivo:</strong> {test.positiveFinding}
                </p>
                <p className="text-xs text-slate-500">
                  <strong className="font-medium text-slate-700">Nota clínica:</strong>{' '}
                  {test.clinicalNote}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
