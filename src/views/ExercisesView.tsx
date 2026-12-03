import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, FileDown, Trash2 } from 'lucide-react';
import { LockedPatientField } from '../components/PatientAccessGate';
import { ANATOMICAL_REGIONS, EXERCISES_LIBRARY } from '../data/clinicalData';
import {
  AnatomicalRegion,
  ExerciseCategory,
  Patient,
  PrintableDocument,
} from '../types';

interface ExercisesViewProps {
  patients: Patient[];
  patientAccessUnlocked: boolean;
  onRequestUnlockPatients: () => void;
  initialRegion?: AnatomicalRegion;
  highlightedExerciseId?: string | null;
  onPrintDocument: (doc: PrintableDocument) => void;
  onNotify: (msg: string) => void;
}

const CATEGORIES: ('Todos' | ExerciseCategory)[] = [
  'Todos',
  'Mobilidade',
  'Estabilidade',
  'Fortalecimento',
  'Alongamento',
  'Propriocepção',
  'Força',
];

export const ExercisesView: React.FC<ExercisesViewProps> = ({
  patients,
  patientAccessUnlocked,
  onRequestUnlockPatients,
  initialRegion = 'Coluna',
  highlightedExerciseId,
  onPrintDocument,
  onNotify,
}) => {
  const [region, setRegion] = useState<AnatomicalRegion>(initialRegion);
  const [category, setCategory] = useState<'Todos' | ExerciseCategory>('Todos');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [patientId, setPatientId] = useState<string>('');
  const [customNotes, setCustomNotes] = useState<string>(
    'Executar os exercícios em ritmo controlado, respirando normalmente. Interromper caso surja dor aguda acima de 3/10.'
  );

  useEffect(() => {
    setRegion(initialRegion);
  }, [initialRegion]);

  useEffect(() => {
    if (highlightedExerciseId) {
      const found = EXERCISES_LIBRARY.find((ex) => ex.id === highlightedExerciseId);
      if (found) {
        setRegion(found.region);
        setCategory('Todos');
      }
    }
  }, [highlightedExerciseId]);

  const filtered = useMemo(() => {
    return EXERCISES_LIBRARY.filter((ex) => {
      const matchRegion = ex.region === region;
      const matchCat = category === 'Todos' || ex.category === category;
      return matchRegion && matchCat;
    });
  }, [region, category]);

  const selectedExercises = useMemo(
    () => EXERCISES_LIBRARY.filter((ex) => selectedIds.includes(ex.id)),
    [selectedIds]
  );

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCopyPrescription = async () => {
    if (selectedExercises.length === 0) return;
    const patient = patients.find((p) => p.id === patientId);
    const lines = [
      `PRESCRIÇÃO DE EXERCÍCIOS${patient ? ` — ${patient.name}` : ''}`,
      '',
      ...selectedExercises.map(
        (ex, i) =>
          `${i + 1}. ${ex.name} (${ex.dosage})\nObjetivo: ${ex.objective}\nComo fazer: ${ex.execution}`
      ),
      '',
      `Observações: ${customNotes}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      onNotify('Prescrição copiada para enviar ao paciente.');
    } catch {
      onNotify('Não foi possível copiar automaticamente.');
    }
  };

  const handleExportPdf = () => {
    if (selectedExercises.length === 0) return;
    const patient = patients.find((p) => p.id === patientId);
    onPrintDocument({
      title: 'Prescrição de Exercícios Fisioterapêuticos',
      subtitle: `${selectedExercises.length} exercícios selecionados`,
      patientName: patient?.name,
      patientCpf: patient?.cpf,
      date: new Date().toLocaleDateString('pt-BR'),
      sections: [
        ...selectedExercises.map((ex, i) => ({
          heading: `${i + 1}. ${ex.name} · ${ex.region} (${ex.category})`,
          text: `Dosagem: ${ex.dosage}\nObjetivo: ${ex.objective}\nExecução: ${ex.execution}`,
        })),
        {
          heading: 'Orientações Gerais do Fisioterapeuta',
          text: customNotes,
        },
      ],
    });
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Prescrição de Exercícios</h1>
          <p className="text-sm text-slate-600 mt-1">
            Selecione exercícios detalhados por região e objetivo para montar e exportar o plano do paciente.
          </p>
        </div>
        <span className="text-xs font-medium text-slate-500 tabular-nums">
          {filtered.length} exercícios nesta região · {selectedIds.length} selecionados
        </span>
      </div>

      {/* Region segmented selector */}
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {ANATOMICAL_REGIONS.map((r) => {
            const active = r === region;
            return (
              <button
                key={r}
                type="button"
                onClick={() => setRegion(r)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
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

        {/* Category sub-filters */}
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => {
            const active = cat === category;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Prescription Builder Bar */}
      {selectedExercises.length > 0 && (
        <div className="bg-emerald-50/70 rounded-xl border border-emerald-200 p-5 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-emerald-950 tabular-nums">
                Plano em montagem ({selectedExercises.length}{' '}
                {selectedExercises.length === 1 ? 'exercício' : 'exercícios'})
              </h2>
              <p className="text-xs text-emerald-800 mt-0.5">
                {selectedExercises.map((e) => e.name).join(' · ')}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-emerald-200 bg-white hover:bg-red-50 text-xs font-medium text-slate-700 hover:text-red-700 transition-colors whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Limpar
              </button>
              <button
                type="button"
                onClick={handleCopyPrescription}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-emerald-300 bg-white hover:bg-emerald-50 text-xs font-semibold text-emerald-900 transition-colors whitespace-nowrap"
              >
                <Copy className="w-3.5 h-3.5" />
                Copiar Texto
              </button>
              <button
                type="button"
                onClick={handleExportPdf}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <FileDown className="w-4 h-4" />
                Gerar Prescrição PDF
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-emerald-200/70">
            <div>
              {patientAccessUnlocked ? (
                <>
                  <label className="block text-xs font-medium text-emerald-950 mb-1">
                    Paciente (opcional)
                  </label>
                  <select
                    value={patientId}
                    onChange={(e) => setPatientId(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-emerald-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-emerald-600"
                  >
                    <option value="">Prescrição avulsa</option>
                    {patients.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </>
              ) : (
                <LockedPatientField
                  label="Paciente (opcional)"
                  helperText="Protegido por senha"
                  onRequestUnlock={onRequestUnlockPatients}
                />
              )}
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-emerald-950 mb-1">
                Observações personalizadas para o paciente
              </label>
              <input
                type="text"
                value={customNotes}
                onChange={(e) => setCustomNotes(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-emerald-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>
        </div>
      )}

      {/* Exercises Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          Nenhum exercício encontrado nessa combinação de região e categoria. Selecione &ldquo;Todos&rdquo; para ver toda a biblioteca de {region}.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((ex) => {
            const isSelected = selectedIds.includes(ex.id);
            const isHighlighted = highlightedExerciseId === ex.id;
            return (
              <div
                key={ex.id}
                onClick={() => toggleSelect(ex.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleSelect(ex.id);
                  }
                }}
                className={`cursor-pointer bg-white rounded-xl border p-5 transition-colors flex flex-col justify-between gap-3 ${
                  isSelected
                    ? 'border-emerald-600 bg-emerald-50/20'
                    : isHighlighted
                    ? 'border-emerald-500'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-semibold text-slate-900">{ex.name}</h3>
                      <p className="text-xs text-emerald-700 font-medium mt-0.5">
                        {ex.region} · {ex.category}
                      </p>
                    </div>
                    <div
                      className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                        isSelected
                          ? 'bg-emerald-700 border-emerald-700 text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5" />}
                    </div>
                  </div>

                  <div className="text-xs text-slate-700 space-y-2 leading-relaxed">
                    <p>
                      <strong className="font-semibold text-slate-900">Objetivo:</strong>{' '}
                      {ex.objective}
                    </p>
                    <p>
                      <strong className="font-semibold text-slate-900">Forma de aplicação:</strong>{' '}
                      {ex.execution}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 space-y-1">
                  <p className="font-medium text-slate-800 tabular-nums">{ex.dosage}</p>
                  <p className="text-slate-500">Progressão: {ex.progression}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
