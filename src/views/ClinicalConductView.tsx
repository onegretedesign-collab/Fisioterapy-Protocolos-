import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, FileDown, Stethoscope } from 'lucide-react';
import {
  ANATOMICAL_REGIONS,
  CONDUCT_PHASES,
  CONDUCT_SYMPTOMS_BY_REGION,
  generateClinicalConduct,
} from '../data/clinicalData';
import { AnatomicalRegion, PrintableDocument } from '../types';

interface ClinicalConductViewProps {
  onPrintDocument: (doc: PrintableDocument) => void;
}

export const ClinicalConductView: React.FC<ClinicalConductViewProps> = ({ onPrintDocument }) => {
  const [region, setRegion] = useState<AnatomicalRegion | ''>('');
  const [symptom, setSymptom] = useState<string>('');
  const [phase, setPhase] = useState<string>('');

  const availableSymptoms = useMemo(
    () => (region ? CONDUCT_SYMPTOMS_BY_REGION[region] : []),
    [region]
  );

  const conduct = useMemo(() => {
    if (!region || !symptom || !phase) return null;
    return generateClinicalConduct(region, symptom, phase);
  }, [region, symptom, phase]);

  const handleRegionChange = (nextRegion: AnatomicalRegion | '') => {
    setRegion(nextRegion);
    setSymptom('');
  };

  const handleExportPdf = () => {
    if (!conduct || !region) return;
    onPrintDocument({
      title: `Conduta Clínica Recomendada — ${region}`,
      subtitle: `${symptom} · ${phase}`,
      date: new Date().toLocaleDateString('pt-BR'),
      sections: [
        { heading: 'Objetivos Terapêuticos', items: conduct.objectives },
        { heading: 'Recursos e Estratégias Clínicas', items: conduct.resources },
        {
          heading: 'Exercícios Sugeridos',
          items: conduct.exercises.map(
            (ex) => `${ex.name} (${ex.dosage}): ${ex.objective}`
          ),
        },
        { heading: 'Janela de Reavaliação', text: conduct.reassessmentWindow },
        { heading: 'Sinais de Alerta (Bandeiras Vermelhas)', items: conduct.redFlags },
      ],
    });
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Conduta Clínica</h1>
        <p className="text-sm text-slate-600 mt-1">
          Selecione região, sintoma predominante e fase da lesão para gerar a conduta fisioterapêutica recomendada.
        </p>
      </div>

      {/* 3-step selector card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Região</label>
            <select
              value={region}
              onChange={(e) => handleRegionChange(e.target.value as AnatomicalRegion | '')}
              className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
            >
              <option value="">Selecione a região...</option>
              {ANATOMICAL_REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Sintoma</label>
            <select
              value={symptom}
              disabled={!region}
              onChange={(e) => setSymptom(e.target.value)}
              className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 focus:outline-none focus:border-emerald-600"
            >
              <option value="">Selecione o sintoma...</option>
              {availableSymptoms.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Fase da Lesão
            </label>
            <select
              value={phase}
              onChange={(e) => setPhase(e.target.value)}
              className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
            >
              <option value="">Selecione a fase...</option>
              {CONDUCT_PHASES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Generated conduct output */}
      {!conduct ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto mb-3">
            <Stethoscope className="w-6 h-6" />
          </div>
          <p className="text-sm font-medium text-slate-800">
            Selecione os três campos acima para gerar a conduta recomendada
          </p>
          <p className="text-xs text-slate-500 mt-1">
            A plataforma cruza segmento anatômico, irritabilidade e sintomatologia para estruturar o plano de sessão.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
            <div>
              <p className="text-xs font-medium text-emerald-700">
                {region} · {phase}
              </p>
              <h2 className="text-xl font-bold text-slate-900 mt-0.5">{symptom}</h2>
            </div>
            <button
              type="button"
              onClick={handleExportPdf}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <FileDown className="w-4 h-4" />
              Gerar PDF da Conduta
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-900 pb-2 border-b border-slate-200">
                Objetivos Prioritários
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-700">
                {conduct.objectives.map((obj, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-900 pb-2 border-b border-slate-200">
                Recursos Terapêuticos e Conduta
              </h3>
              <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
                {conduct.resources.map((res, idx) => (
                  <li key={idx}>{res}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <h3 className="text-sm font-semibold text-slate-900 pb-2 border-b border-slate-200">
              Exercícios Indicados para esta Fase
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {conduct.exercises.map((ex) => (
                <div
                  key={ex.id}
                  className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5"
                >
                  <p className="text-sm font-semibold text-slate-900">{ex.name}</p>
                  <p className="text-xs text-emerald-700 font-medium">{ex.category}</p>
                  <p className="text-xs text-slate-600 leading-relaxed">{ex.objective}</p>
                  <p className="text-xs text-slate-500 pt-1 tabular-nums">{ex.dosage}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
              <p className="text-xs font-semibold text-slate-900 mb-1">Reavaliação Sugerida</p>
              <p className="text-sm text-slate-700">{conduct.reassessmentWindow}</p>
            </div>
            <div className="p-4 rounded-lg bg-amber-50/70 border border-amber-200">
              <p className="text-xs font-semibold text-amber-900 mb-1.5 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-700" />
                Triagem de Sinais de Alerta
              </p>
              <ul className="text-xs text-amber-950/90 space-y-1 list-disc pl-4">
                {conduct.redFlags.map((flag, i) => (
                  <li key={i}>{flag}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
