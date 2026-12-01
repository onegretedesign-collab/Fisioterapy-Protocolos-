import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, FileDown, ShieldAlert } from 'lucide-react';
import { ANATOMICAL_REGIONS, PATHOLOGY_PROTOCOLS } from '../data/clinicalData';
import { AnatomicalRegion, PathologyProtocol, PrintableDocument } from '../types';

interface ProtocolsViewProps {
  initialRegion?: AnatomicalRegion;
  highlightedProtocolId?: string | null;
  onPrintDocument: (doc: PrintableDocument) => void;
}

export const ProtocolsView: React.FC<ProtocolsViewProps> = ({
  initialRegion = 'Coluna',
  highlightedProtocolId,
  onPrintDocument,
}) => {
  const [selectedRegion, setSelectedRegion] = useState<AnatomicalRegion>(initialRegion);
  const [activeProtocol, setActiveProtocol] = useState<PathologyProtocol | null>(null);
  const [activePhaseKey, setActivePhaseKey] = useState<string>('Fase Aguda');

  useEffect(() => {
    setSelectedRegion(initialRegion);
  }, [initialRegion]);

  useEffect(() => {
    if (highlightedProtocolId) {
      const found = PATHOLOGY_PROTOCOLS.find((p) => p.id === highlightedProtocolId);
      if (found) {
        setSelectedRegion(found.region);
        setActiveProtocol(found);
        setActivePhaseKey(Object.keys(found.phases)[0]);
      }
    }
  }, [highlightedProtocolId]);

  const filteredProtocols = useMemo(
    () => PATHOLOGY_PROTOCOLS.filter((p) => p.region === selectedRegion),
    [selectedRegion]
  );

  const openProtocol = (protocol: PathologyProtocol, phaseKey?: string) => {
    setActiveProtocol(protocol);
    const keys = Object.keys(protocol.phases);
    setActivePhaseKey(phaseKey && protocol.phases[phaseKey] ? phaseKey : keys[0]);
  };

  const handlePrintProtocol = () => {
    if (!activeProtocol) return;
    const phase = activeProtocol.phases[activePhaseKey];
    if (!phase) return;
    onPrintDocument({
      title: `Protocolo Clínico — ${activeProtocol.title}`,
      subtitle: `${activeProtocol.region} · CID-10: ${activeProtocol.cid10} · ${phase.label} (${phase.timeframe})`,
      date: new Date().toLocaleDateString('pt-BR'),
      sections: [
        { heading: 'Objetivos Clínicos', items: phase.objectives },
        { heading: 'Analgesia e Recursos Terapêuticos', items: phase.analgesiaAndResources },
        { heading: 'Cinesioterapia e Exercícios', items: phase.kinesiotherapy },
        { heading: 'Precauções e Contraindicações', items: phase.precautions },
        { heading: 'Critérios de Progressão de Fase', items: phase.progressionCriteria },
      ],
    });
  };

  if (activeProtocol) {
    const phaseKeys = Object.keys(activeProtocol.phases);
    const currentPhase = activeProtocol.phases[activePhaseKey] ?? activeProtocol.phases[phaseKeys[0]];

    return (
      <div className="space-y-6 max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setActiveProtocol(null)}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar para Protocolos ({activeProtocol.region})
          </button>
          <button
            type="button"
            onClick={handlePrintProtocol}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <FileDown className="w-4 h-4" />
            Exportar Fase em PDF
          </button>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6">
          <div className="pb-5 border-b border-slate-200">
            <p className="text-xs font-medium text-emerald-700">
              {activeProtocol.region} · CID-10 {activeProtocol.cid10}
            </p>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">{activeProtocol.title}</h1>
            <p className="text-sm text-slate-600 mt-1">{activeProtocol.subtitle}</p>
          </div>

          {/* Phase segmented buttons */}
          <div className="flex flex-wrap gap-2">
            {phaseKeys.map((key) => {
              const isSelected = key === activePhaseKey;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActivePhaseKey(key)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-emerald-700 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {activeProtocol.phases[key].label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between py-3 px-4 rounded-lg bg-slate-50 border border-slate-200 text-sm">
            <span className="font-semibold text-slate-900">{currentPhase.label}</span>
            <span className="text-xs text-slate-600 tabular-nums">
              Janela estimada: {currentPhase.timeframe}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-slate-900 pb-2 border-b border-slate-200">
                Objetivos Clínicos
              </h2>
              <ul className="space-y-2 text-sm text-slate-700">
                {currentPhase.objectives.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-slate-900 pb-2 border-b border-slate-200">
                Analgesia e Recursos Terapêuticos
              </h2>
              <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
                {currentPhase.analgesiaAndResources.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h2 className="text-sm font-semibold text-slate-900 pb-2 border-b border-slate-200">
                Cinesioterapia e Exercícios Recomendados
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-slate-700">
                {currentPhase.kinesiotherapy.map((item, i) => (
                  <li
                    key={i}
                    className="p-3 rounded-lg bg-slate-50 border border-slate-200/80"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-amber-900 pb-2 border-b border-amber-200 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-700" />
                Precauções e Contraindicações
              </h2>
              <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
                {currentPhase.precautions.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-emerald-900 pb-2 border-b border-emerald-200">
                Critérios para Progressão de Fase
              </h2>
              <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
                {currentPhase.progressionCriteria.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Protocolos por Patologia e Procedimento</h1>
        <p className="text-sm text-slate-600 mt-1">
          Selecione a região anatômica ou procedimento e clique diretamente na fase de tratamento desejada.
        </p>
      </div>

      {/* Region segmented filter bar */}
      <div className="flex flex-wrap gap-2">
        {ANATOMICAL_REGIONS.map((region) => {
          const active = region === selectedRegion;
          return (
            <button
              key={region}
              type="button"
              onClick={() => setSelectedRegion(region)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-emerald-700 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {region}
            </button>
          );
        })}
      </div>

      {/* Pathology cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredProtocols.map((protocol) => {
          const phaseKeys = Object.keys(protocol.phases);
          return (
            <div
              key={protocol.id}
              className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between gap-4 hover:border-emerald-600/40 transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => openProtocol(protocol)}
                    className="text-left group"
                  >
                    <h2 className="text-base font-semibold text-slate-900 group-hover:text-emerald-800 transition-colors">
                      {protocol.title}
                    </h2>
                  </button>
                  <span className="text-xs text-slate-400 font-mono tabular-nums shrink-0">
                    {protocol.cid10}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{protocol.subtitle}</p>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100">
                {phaseKeys.map((phaseKey) => (
                  <button
                    key={phaseKey}
                    type="button"
                    onClick={() => openProtocol(protocol, phaseKey)}
                    className="px-2.5 py-2 rounded-lg bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-600/40 text-xs font-medium text-slate-700 hover:text-emerald-900 transition-colors truncate"
                    title={protocol.phases[phaseKey].label}
                  >
                    {phaseKey}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
