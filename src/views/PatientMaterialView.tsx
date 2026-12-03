import React, { useState } from 'react';
import { Copy, FileDown } from 'lucide-react';
import { LockedPatientField } from '../components/PatientAccessGate';
import { PATIENT_MATERIALS } from '../data/clinicalData';
import { Patient, PrintableDocument } from '../types';

interface PatientMaterialViewProps {
  patients: Patient[];
  patientAccessUnlocked: boolean;
  onRequestUnlockPatients: () => void;
  onPrintDocument: (doc: PrintableDocument) => void;
  onNotify: (msg: string) => void;
}

export const PatientMaterialView: React.FC<PatientMaterialViewProps> = ({
  patients,
  patientAccessUnlocked,
  onRequestUnlockPatients,
  onPrintDocument,
  onNotify,
}) => {
  const [selectedPatientId, setSelectedPatientId] = useState<string>('');
  const [filterCat, setFilterCat] = useState<'Todos' | 'Orientação' | 'Exercícios' | 'Pós-Operatório'>('Todos');
  const [customNotes, setCustomNotes] = useState<Record<string, string>>(() =>
    Object.fromEntries(PATIENT_MATERIALS.map((m) => [m.id, m.defaultNote]))
  );

  const filtered = PATIENT_MATERIALS.filter(
    (m) => filterCat === 'Todos' || m.category === filterCat
  );

  const selectedPatient = patients.find((p) => p.id === selectedPatientId);

  const handleCopy = async (material: (typeof PATIENT_MATERIALS)[number]) => {
    const note = customNotes[material.id] || '';
    const text = [
      material.title.toUpperCase(),
      selectedPatient ? `Paciente: ${selectedPatient.name}` : '',
      '',
      ...material.points.map((pt) => `• ${pt}`),
      note ? `\nOrientações personalizadas: ${note}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(text);
      onNotify('Orientações copiadas! Prontas para enviar no WhatsApp.');
    } catch {
      onNotify('Não foi possível copiar automaticamente.');
    }
  };

  const handlePrint = (material: (typeof PATIENT_MATERIALS)[number]) => {
    const note = customNotes[material.id] || '';
    onPrintDocument({
      title: material.title,
      subtitle: `${material.category} · Região: ${material.region}`,
      patientName: selectedPatient?.name,
      patientCpf: selectedPatient?.cpf,
      date: new Date().toLocaleDateString('pt-BR'),
      sections: [
        { heading: 'Recomendações ao Paciente', items: material.points },
        ...(note.trim()
          ? [{ heading: 'Orientações Personalizadas do Profissional', text: note.trim() }]
          : []),
      ],
    });
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Materiais para Pacientes</h1>
          <p className="text-sm text-slate-600 mt-1">
            Orientações domiciliares e guias educativos prontos para personalizar, copiar para WhatsApp ou gerar em PDF.
          </p>
        </div>
        <div className="sm:w-72">
          {patientAccessUnlocked ? (
            <>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Vincular paciente (opcional)
              </label>
              <select
                value={selectedPatientId}
                onChange={(e) => setSelectedPatientId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
              >
                <option value="">Envio avulso</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </>
          ) : (
            <LockedPatientField
              label="Vincular paciente (opcional)"
              helperText="Protegido por senha"
              onRequestUnlock={onRequestUnlockPatients}
            />
          )}
        </div>
      </div>

      {/* Category tabs */}
      <div className="flex flex-wrap gap-2">
        {(['Todos', 'Orientação', 'Exercícios', 'Pós-Operatório'] as const).map((cat) => {
          const active = filterCat === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCat(cat)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-emerald-700 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((mat) => (
          <div
            key={mat.id}
            className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="pb-3 border-b border-slate-100">
                <p className="text-xs font-medium text-emerald-700">
                  {mat.category} · {mat.region}
                </p>
                <h2 className="text-base font-bold text-slate-900 mt-0.5">{mat.title}</h2>
              </div>

              <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4 leading-relaxed">
                {mat.points.map((pt, i) => (
                  <li key={i}>{pt}</li>
                ))}
              </ul>

              <div className="pt-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Orientações personalizadas do profissional
                </label>
                <textarea
                  rows={2}
                  value={customNotes[mat.id] ?? ''}
                  onChange={(e) =>
                    setCustomNotes((prev) => ({ ...prev, [mat.id]: e.target.value }))
                  }
                  placeholder="Escreva aqui orientações específicas para este paciente..."
                  className="w-full p-2.5 rounded-lg border border-slate-200 bg-slate-50/60 text-xs text-slate-800 focus:outline-none focus:border-emerald-600 focus:bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => handleCopy(mat)}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors whitespace-nowrap"
              >
                <Copy className="w-3.5 h-3.5" />
                Copiar
              </button>
              <button
                type="button"
                onClick={() => handlePrint(mat)}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <FileDown className="w-3.5 h-3.5" />
                Gerar PDF
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
