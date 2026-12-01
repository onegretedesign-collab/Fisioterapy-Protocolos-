import React, { useEffect, useMemo, useState } from 'react';
import { FileDown, Plus, Trash2 } from 'lucide-react';
import { EvolutionRecord, Patient, PrintableDocument } from '../types';

interface EvolutionViewProps {
  patients: Patient[];
  evolutions: EvolutionRecord[];
  preselectedPatientId?: string | null;
  onAddEvolution: (record: EvolutionRecord) => void;
  onDeleteEvolution: (id: string) => void;
  onPrintDocument: (doc: PrintableDocument) => void;
  onNotify: (msg: string) => void;
}

export const EvolutionView: React.FC<EvolutionViewProps> = ({
  patients,
  evolutions,
  preselectedPatientId,
  onAddEvolution,
  onDeleteEvolution,
  onPrintDocument,
  onNotify,
}) => {
  const [patientId, setPatientId] = useState<string>(
    preselectedPatientId || patients[0]?.id || ''
  );
  const [date, setDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [evaBefore, setEvaBefore] = useState<number>(6);
  const [evaAfter, setEvaAfter] = useState<number>(3);
  const [subjective, setSubjective] = useState('');
  const [procedures, setProcedures] = useState('');
  const [response, setResponse] = useState('');
  const [nextPlan, setNextPlan] = useState('');

  useEffect(() => {
    if (preselectedPatientId) setPatientId(preselectedPatientId);
  }, [preselectedPatientId]);

  const selectedPatient = patients.find((p) => p.id === patientId) ?? null;

  const patientEvolutions = useMemo(
    () =>
      evolutions
        .filter((e) => e.patientId === patientId)
        .sort((a, b) => a.sessionNumber - b.sessionNumber),
    [evolutions, patientId]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId) {
      onNotify('Selecione um paciente para registrar a evolução.');
      return;
    }
    if (!procedures.trim()) {
      onNotify('Descreva os procedimentos realizados na sessão.');
      return;
    }

    const nextSessionNumber =
      patientEvolutions.length > 0
        ? Math.max(...patientEvolutions.map((ev) => ev.sessionNumber)) + 1
        : 1;

    onAddEvolution({
      id: `evo-${Date.now()}`,
      patientId,
      date,
      sessionNumber: nextSessionNumber,
      evaBefore,
      evaAfter,
      subjective: subjective.trim(),
      procedures: procedures.trim(),
      response: response.trim(),
      nextPlan: nextPlan.trim(),
    });

    setSubjective('');
    setProcedures('');
    setResponse('');
    setNextPlan('');
    onNotify(`Evolução da sessão #${nextSessionNumber} registrada.`);
  };

  const handleExportPdf = () => {
    if (!selectedPatient) return;
    onPrintDocument({
      title: 'Relatório de Evolução Clínica Fisioterapêutica',
      subtitle: `${selectedPatient.diagnosis || 'Acompanhamento Fisioterapêutico'} · ${patientEvolutions.length} sessões registradas`,
      patientName: selectedPatient.name,
      patientCpf: selectedPatient.cpf,
      date: new Date().toLocaleDateString('pt-BR'),
      sections:
        patientEvolutions.length === 0
          ? [{ heading: 'Histórico', text: 'Nenhuma evolução registrada até o momento.' }]
          : patientEvolutions.map((ev) => ({
              heading: `Sessão #${ev.sessionNumber} — ${ev.date} (EVA: ${ev.evaBefore}/10 → ${ev.evaAfter}/10)`,
              items: [
                ev.subjective ? `Relato inicial: ${ev.subjective}` : '',
                `Conduta / Procedimentos: ${ev.procedures}`,
                ev.response ? `Resposta imediata: ${ev.response}` : '',
                ev.nextPlan ? `Plano próxima sessão: ${ev.nextPlan}` : '',
              ].filter(Boolean),
            })),
    });
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Evolução Clínica</h1>
          <p className="text-sm text-slate-600 mt-1">
            Registre condutas por sessão, acompanhe a redução da dor (EVA) e exporte relatórios clínicos.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportPdf}
          disabled={!selectedPatient}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0"
        >
          <FileDown className="w-4 h-4 text-emerald-700" />
          Exportar Histórico PDF
        </button>
      </div>

      {/* Patient Selector */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex-1 max-w-md">
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Paciente Selecionado
          </label>
          <select
            value={patientId}
            onChange={(e) => setPatientId(e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
          >
            <option value="">Selecione um paciente...</option>
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} — {p.diagnosis || 'Sem diagnóstico'}
              </option>
            ))}
          </select>
        </div>
        {selectedPatient && (
          <div className="text-xs text-slate-600 sm:text-right tabular-nums">
            <p className="font-semibold text-slate-900">{selectedPatient.diagnosis || 'Avaliação inicial'}</p>
            <p className="mt-0.5">{patientEvolutions.length} sessões registradas</p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* New Evolution Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6 space-y-4"
        >
          <h2 className="text-base font-bold text-slate-900">Nova Evolução de Sessão</h2>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-3 sm:col-span-1">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Data</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-10 px-2.5 rounded-lg border border-slate-300 text-xs tabular-nums focus:outline-none focus:border-emerald-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                EVA Início (0–10)
              </label>
              <input
                type="number"
                min={0}
                max={10}
                value={evaBefore}
                onChange={(e) => setEvaBefore(Math.min(10, Math.max(0, Number(e.target.value))))}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono tabular-nums focus:outline-none focus:border-emerald-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                EVA Fim (0–10)
              </label>
              <input
                type="number"
                min={0}
                max={10}
                value={evaAfter}
                onChange={(e) => setEvaAfter(Math.min(10, Math.max(0, Number(e.target.value))))}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono tabular-nums focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Relato Subjetivo / Como chegou
            </label>
            <textarea
              rows={2}
              value={subjective}
              onChange={(e) => setSubjective(e.target.value)}
              placeholder="Ex: Relata melhora da rigidez matinal após exercícios domiciliares..."
              className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Procedimentos e Exercícios Realizados *
            </label>
            <textarea
              required
              rows={3}
              value={procedures}
              onChange={(e) => setProcedures(e.target.value)}
              placeholder="Ex: Mobilização articular grau III, Bird-Dog 3x10, Ponte glútea 3x12..."
              className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Resposta ao Atendimento
            </label>
            <input
              type="text"
              value={response}
              onChange={(e) => setResponse(e.target.value)}
              placeholder="Ex: Boa tolerância, aumento da flexão sem dor..."
              className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Plano para Próxima Sessão
            </label>
            <input
              type="text"
              value={nextPlan}
              onChange={(e) => setNextPlan(e.target.value)}
              placeholder="Ex: Progredir carga em ponte unilateral e avaliar step-down"
              className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
            />
          </div>

          <button
            type="submit"
            className="w-full h-11 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Registrar Evolução
          </button>
        </form>

        {/* Chart + Timeline */}
        <div className="lg:col-span-7 space-y-5">
          {/* Inline SVG EVA Trend Chart */}
          {patientEvolutions.length >= 2 && (
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold text-slate-900">Curva de Dor (EVA Pós-Sessão)</h2>
                <span className="text-xs text-slate-500 tabular-nums">Escala 0 a 10</span>
              </div>
              <svg viewBox="0 0 500 140" className="w-full h-36 overflow-visible">
                {[0, 5, 10].map((val) => {
                  const y = 120 - val * 10;
                  return (
                    <g key={val}>
                      <line x1="28" y1={y} x2="485" y2={y} stroke="#e2e8f0" strokeDasharray="3 3" />
                      <text x="18" y={y + 4} textAnchor="end" className="fill-slate-400 text-[10px]">
                        {val}
                      </text>
                    </g>
                  );
                })}
                <polyline
                  fill="none"
                  stroke="#547209"
                  strokeWidth="2.5"
                  points={patientEvolutions
                    .map((ev, idx) => {
                      const x =
                        36 +
                        (idx / Math.max(patientEvolutions.length - 1, 1)) * 440;
                      const y = 120 - ev.evaAfter * 10;
                      return `${x},${y}`;
                    })
                    .join(' ')}
                />
                {patientEvolutions.map((ev, idx) => {
                  const x =
                    36 +
                    (idx / Math.max(patientEvolutions.length - 1, 1)) * 440;
                  const y = 120 - ev.evaAfter * 10;
                  return (
                    <g key={ev.id}>
                      <circle cx={x} cy={y} r="4.5" fill="#547209" stroke="#ffffff" strokeWidth="2" />
                      <text
                        x={x}
                        y={136}
                        textAnchor="middle"
                        className="fill-slate-500 text-[10px]"
                      >
                        S{ev.sessionNumber}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          )}

          {/* Chronological Timeline */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900">Histórico de Sessões</h2>
            {patientEvolutions.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center">
                Nenhuma evolução registrada para este paciente ainda. Preencha o formulário ao lado para iniciar o histórico.
              </p>
            ) : (
              <div className="divide-y divide-slate-200">
                {[...patientEvolutions].reverse().map((ev) => (
                  <div key={ev.id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 text-sm">
                        <span className="font-bold text-slate-900 tabular-nums">
                          Sessão #{ev.sessionNumber}
                        </span>
                        <span className="text-slate-300">·</span>
                        <span className="text-xs text-slate-500 tabular-nums">{ev.date}</span>
                        <span className="text-slate-300">·</span>
                        <span className="text-xs font-mono font-semibold text-emerald-800 tabular-nums">
                          EVA {ev.evaBefore} → {ev.evaAfter}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteEvolution(ev.id)}
                        aria-label="Excluir evolução"
                        className="p-1 text-slate-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    {ev.subjective && (
                      <p className="text-xs text-slate-600">
                        <strong className="font-semibold text-slate-800">Relato:</strong>{' '}
                        {ev.subjective}
                      </p>
                    )}
                    <p className="text-sm text-slate-700 leading-relaxed">
                      <strong className="font-semibold text-slate-900">Conduta:</strong>{' '}
                      {ev.procedures}
                    </p>
                    {ev.response && (
                      <p className="text-xs text-slate-600">
                        <strong className="font-semibold text-slate-800">Resposta:</strong>{' '}
                        {ev.response}
                      </p>
                    )}
                    {ev.nextPlan && (
                      <p className="text-xs text-emerald-800">
                        <strong className="font-semibold">Próxima sessão:</strong> {ev.nextPlan}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
