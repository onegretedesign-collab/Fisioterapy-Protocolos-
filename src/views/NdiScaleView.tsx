import React, { useMemo, useState } from 'react';
import { FileDown, RotateCcw, Save } from 'lucide-react';
import { LockedPatientField } from '../components/PatientAccessGate';
import { NDI_SECTIONS } from '../data/clinicalData';
import { NdiResultRecord, Patient, PrintableDocument } from '../types';

interface NdiScaleViewProps {
  patients: Patient[];
  ndiResults: NdiResultRecord[];
  patientAccessUnlocked: boolean;
  onRequestUnlockPatients: () => void;
  onSaveNdiResult: (record: NdiResultRecord) => void;
  onPrintDocument: (doc: PrintableDocument) => void;
  onNotify: (msg: string) => void;
}

function classifyNdi(percentage: number): { label: string; colorClass: string } {
  if (percentage <= 8) return { label: 'Sem incapacidade (0–8%)', colorClass: 'text-emerald-700' };
  if (percentage <= 28) return { label: 'Incapacidade leve (10–28%)', colorClass: 'text-emerald-800' };
  if (percentage <= 48) return { label: 'Incapacidade moderada (30–48%)', colorClass: 'text-amber-700' };
  if (percentage <= 68) return { label: 'Incapacidade severa (50–68%)', colorClass: 'text-orange-700' };
  return { label: 'Incapacidade completa (≥70%)', colorClass: 'text-red-700' };
}

export const NdiScaleView: React.FC<NdiScaleViewProps> = ({
  patients,
  ndiResults,
  patientAccessUnlocked,
  onRequestUnlockPatients,
  onSaveNdiResult,
  onPrintDocument,
  onNotify,
}) => {
  const [patientId, setPatientId] = useState<string>(patientAccessUnlocked ? patients[0]?.id ?? '' : '');
  const [answers, setAnswers] = useState<Record<number, number>>({});

  const answeredCount = Object.keys(answers).length;
  const totalScore = useMemo(
    () => Object.values(answers).reduce((acc, v) => acc + v, 0),
    [answers]
  );
  const maxPossible = answeredCount * 5;
  const percentage = maxPossible > 0 ? Math.round((totalScore / maxPossible) * 100) : 0;
  const classification = classifyNdi(percentage);

  const handleSelect = (sectionId: number, score: number) => {
    setAnswers((prev) => ({ ...prev, [sectionId]: score }));
  };

  const handleReset = () => {
    setAnswers({});
  };

  const handleSave = () => {
    if (!patientAccessUnlocked) {
      onRequestUnlockPatients();
      return;
    }
    if (answeredCount === 0) {
      onNotify('Responda ao menos uma seção da Escala NDI antes de salvar.');
      return;
    }
    if (!patientId) {
      onNotify('Selecione um paciente para salvar o resultado no prontuário.');
      return;
    }
    const record: NdiResultRecord = {
      id: `ndi-${Date.now()}`,
      patientId,
      date: new Date().toISOString().slice(0, 10),
      score: totalScore,
      maxScore: maxPossible,
      percentage,
      classification: classification.label,
    };
    onSaveNdiResult(record);
    onNotify('Resultado da Escala NDI salvo no histórico.');
  };

  const handleExportPdf = () => {
    const patient = patients.find((p) => p.id === patientId);
    onPrintDocument({
      title: 'Escala NDI — Índice de Incapacidade Cervical',
      subtitle: `Resultado: ${totalScore}/${maxPossible} pontos (${percentage}%) · ${classification.label}`,
      patientName: patient?.name,
      patientCpf: patient?.cpf,
      date: new Date().toLocaleDateString('pt-BR'),
      sections: [
        {
          heading: 'Resumo Quantitativo',
          items: [
            `Seções respondidas: ${answeredCount} de 10`,
            `Pontuação bruta: ${totalScore} de ${maxPossible} pontos`,
            `Percentual de incapacidade cervical: ${percentage}%`,
            `Classificação clínica: ${classification.label}`,
          ],
        },
        {
          heading: 'Respostas Selecionadas',
          items: NDI_SECTIONS.filter((sec) => answers[sec.id] !== undefined).map((sec) => {
            const chosen = sec.options.find((o) => o.score === answers[sec.id]);
            return `${sec.title}: [${answers[sec.id]} pts] ${chosen?.text ?? ''}`;
          }),
        },
      ],
    });
  };

  const patientHistory = ndiResults.filter((r) => !patientId || r.patientId === patientId);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Escala NDI (Neck Disability Index)</h1>
          <p className="text-sm text-slate-600 mt-1">
            Questionário validado de 10 seções para quantificar incapacidade funcional relacionada à dor cervical.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Limpar
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
          >
            <Save className="w-3.5 h-3.5" />
            Salvar
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            disabled={answeredCount === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 text-xs font-semibold text-slate-800"
          >
            <FileDown className="w-3.5 h-3.5 text-emerald-700" />
            Gerar PDF
          </button>
        </div>
      </div>

      {/* Live Score Summary Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        <div className="md:col-span-4">
          {patientAccessUnlocked ? (
            <>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Paciente</label>
              <select
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
              >
                <option value="">Avaliação avulsa</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </>
          ) : (
            <LockedPatientField
              label="Paciente"
              helperText="Desbloqueie para vincular paciente"
              onRequestUnlock={onRequestUnlockPatients}
            />
          )}
        </div>

        <div className="md:col-span-8 space-y-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className={`text-sm font-bold ${classification.colorClass}`}>
              {answeredCount === 0 ? 'Selecione as respostas abaixo' : classification.label}
            </span>
            <span className="text-sm font-mono font-semibold text-slate-900 tabular-nums">
              {totalScore}/{maxPossible || 50} pts · {percentage}% ({answeredCount}/10 seções)
            </span>
          </div>
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-700 transition-all duration-200"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* 10 Questions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {NDI_SECTIONS.map((sec) => (
          <div key={sec.id} className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900">{sec.title}</h2>
              {answers[sec.id] !== undefined && (
                <span className="text-xs font-mono font-semibold text-emerald-700 tabular-nums shrink-0">
                  {answers[sec.id]} pts
                </span>
              )}
            </div>
            <div className="space-y-1.5">
              {sec.options.map((opt) => {
                const selected = answers[sec.id] === opt.score;
                return (
                  <button
                    key={opt.score}
                    type="button"
                    onClick={() => handleSelect(sec.id, opt.score)}
                    className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors flex items-start gap-2.5 ${
                      selected
                        ? 'bg-emerald-50 border-emerald-600 text-emerald-950 font-medium'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="font-mono text-[11px] text-slate-500 mt-0.5 tabular-nums shrink-0">
                      {opt.score}
                    </span>
                    <span className="leading-snug">{opt.text}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* History */}
      {!patientAccessUnlocked ? (
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <LockedPatientField
            label="Histórico de Avaliações NDI"
            helperText="Desbloqueie com a senha de acesso para visualizar o histórico de pacientes."
            onRequestUnlock={onRequestUnlockPatients}
          />
        </div>
      ) : (
        patientHistory.length > 0 && (
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">Histórico de Avaliações NDI</h2>
            <div className="divide-y divide-slate-100 text-sm">
              {patientHistory.map((item) => {
                const pName =
                  patients.find((p) => p.id === item.patientId)?.name ?? 'Avaliação avulsa';
                return (
                  <div
                    key={item.id}
                    className="py-2.5 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div>
                      <span className="font-medium text-slate-900">{pName}</span>
                      <span className="text-slate-400 mx-2">·</span>
                      <span className="text-xs text-slate-500 tabular-nums">{item.date}</span>
                    </div>
                    <div className="text-xs font-medium text-slate-700 tabular-nums">
                      <strong className="font-mono text-emerald-800">{item.percentage}%</strong> ({item.score}/{item.maxScore}) · {item.classification}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )
      )}
    </div>
  );
};
