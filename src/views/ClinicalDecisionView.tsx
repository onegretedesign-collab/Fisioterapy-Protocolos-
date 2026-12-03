import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Compass, FileDown, ShieldAlert } from 'lucide-react';
import { LockedPatientField } from '../components/PatientAccessGate';
import { Patient, PrintableDocument } from '../types';

interface ClinicalDecisionViewProps {
  patients: Patient[];
  patientAccessUnlocked: boolean;
  onRequestUnlockPatients: () => void;
  onPrintDocument: (doc: PrintableDocument) => void;
}

type EvolutionStatus =
  | 'melhora'
  | 'estavel'
  | 'piora'
  | 'recidiva';

type FunctionalityLevel = 'baixa' | 'moderada' | 'alta';

interface DecisionOutput {
  headline: string;
  severity: 'positive' | 'caution' | 'alert';
  summary: string;
  actions: string[];
}

const RED_FLAG_OPTIONS = [
  'Déficit neurológico progressivo (perda de força ou sensibilidade)',
  'Dor noturna constante que não alivia com repouso',
  'Sinais sistêmicos (febre, perda de peso inexplicada, edema súbito)',
  'Suspeita de fratura ou trauma de alta energia sem exame de imagem',
];

export const ClinicalDecisionView: React.FC<ClinicalDecisionViewProps> = ({
  patients,
  patientAccessUnlocked,
  onRequestUnlockPatients,
  onPrintDocument,
}) => {
  const [selectedPatientId, setSelectedPatientId] = useState<string>('');
  const [eva, setEva] = useState<number>(5);
  const [evolution, setEvolution] = useState<EvolutionStatus | ''>('');
  const [functionality, setFunctionality] = useState<FunctionalityLevel | ''>('');
  const [checkedRedFlags, setCheckedRedFlags] = useState<string[]>([]);
  const [result, setResult] = useState<DecisionOutput | null>(null);

  const toggleRedFlag = (flag: string) => {
    setCheckedRedFlags((prev) =>
      prev.includes(flag) ? prev.filter((f) => f !== flag) : [...prev, flag]
    );
  };

  const handleAnalyze = () => {
    if (!evolution || !functionality) return;

    if (checkedRedFlags.length > 0) {
      setResult({
        headline: 'Encaminhamento Médico Prioritário',
        severity: 'alert',
        summary:
          'Foram sinalizados critérios de bandeira vermelha. Suspender progressões de carga e priorizar avaliação médica antes de manter o protocolo convencional.',
        actions: [
          'Encaminhar para avaliação médica / ortopédica com relatório fisioterapêutico detalhado',
          'Documentar achados neurológicos e sinais vitais no prontuário',
          'Suspender terapia manual vigorosa e exercícios sob alta carga',
          'Orientar o paciente sobre sinais de emergência imediata',
        ],
      });
      return;
    }

    if (evolution === 'piora' || (eva >= 7 && evolution !== 'melhora')) {
      setResult({
        headline: 'Reavaliar Diagnóstico e Reduzir Carga',
        severity: 'alert',
        summary:
          'Quadro de dor elevada ou piora sintomática indica alta irritabilidade tecidual ou necessidade de revisar a hipótese diagnóstica inicial.',
        actions: [
          'Reavaliar hipótese diagnóstica e testes ortopédicos especiais',
          'Revisar volume, intensidade e execução dos exercícios domiciliares',
          'Solicitar exames complementares ou parecer médico se persistir sem resposta',
          'Priorizar modulação da dor, isometrias suaves e gestão de carga por 48–72h',
          'Avaliar presença de fatores psicossociais (cinesiofobia, sono, estresse)',
        ],
      });
      return;
    }

    if (evolution === 'estavel' || evolution === 'recidiva') {
      setResult({
        headline: 'Reavaliar Diagnóstico e Ajustar Estratégia',
        severity: 'caution',
        summary:
          'Estagnação clínica ou recidiva sugere necessidade de ajustar dosagem de carga, explorar segmentos adjacentes ou revisar aderência fora da clínica.',
        actions: [
          'Reavaliar diagnóstico funcional e articulações adjacentes (ex: quadril/torácica)',
          'Verificar adesão às orientações ergonômicas e exercícios domiciliares',
          'Modificar estímulo terapêutico (ex: migrar de passivo para carga progressiva lenta)',
          'Reaplicar escala funcional objetiva para confirmar evolução real',
          'Considerar discussão interdisciplinar caso complete 4 semanas sem ganho mensurável',
        ],
      });
      return;
    }

    if (evolution === 'melhora' && eva <= 3 && functionality === 'alta') {
      setResult({
        headline: 'Progredir para Fase Funcional / Critérios de Alta',
        severity: 'positive',
        summary:
          'Dor controlada e alta funcionalidade indicam excelente adaptação tecidual. Avançar para retorno esportivo/ocupacional e plano preventivo.',
        actions: [
          'Aplicar testes funcionais objetivos (simetria ≥ 90% de força e controle dinâmico)',
          'Introduzir exercícios de potência, agilidade ou gestos laborais específicos',
          'Espaçar frequência semanal presencial visando autonomia do paciente',
          'Entregar programa domiciliar de manutenção preventiva em PDF',
        ],
      });
      return;
    }

    setResult({
      headline: 'Manter Conduta e Progredir Carga Gradualmente',
      severity: 'positive',
      summary:
        'Evolução clínica favorável com irritabilidade controlada. Progredir volume ou resistência respeitando a regra de resposta em 24 horas.',
      actions: [
        'Progredir intensidade ou complexidade dos exercícios em 10–15%',
        'Reduzir gradativamente recursos passivos e ampliar tempo de cinesioterapia ativa',
        'Monitorar dor durante e até 24h após a sessão (manter EVA ≤ 3/10)',
        'Reavaliar funcionalidade e amplitude de movimento na próxima semana',
      ],
    });
  };

  const handlePrint = () => {
    if (!result) return;
    const patient = patients.find((p) => p.id === selectedPatientId);
    const evolutionMap: Record<EvolutionStatus, string> = {
      melhora: 'Melhora progressiva',
      estavel: 'Estável / Sem evolução',
      piora: 'Piora dos sintomas',
      recidiva: 'Recidiva após melhora',
    };
    const funcMap: Record<FunctionalityLevel, string> = {
      baixa: 'Baixa (<40%)',
      moderada: 'Moderada (40–69%)',
      alta: 'Alta (≥70%)',
    };

    onPrintDocument({
      title: 'Relatório de Tomada de Decisão Clínica',
      subtitle: result.headline,
      patientName: patient?.name,
      patientCpf: patient?.cpf,
      date: new Date().toLocaleDateString('pt-BR'),
      sections: [
        {
          heading: 'Parâmetros Clínicos Avaliados',
          items: [
            `Nível de Dor (EVA): ${eva}/10`,
            `Evolução Clínica: ${evolution ? evolutionMap[evolution] : '—'}`,
            `Funcionalidade Atual: ${functionality ? funcMap[functionality] : '—'}`,
            `Sinais de Alerta Sinalizados: ${
              checkedRedFlags.length > 0 ? checkedRedFlags.join('; ') : 'Nenhum'
            }`,
          ],
        },
        { heading: 'Síntese da Análise', text: result.summary },
        { heading: 'Ações Recomendadas', items: result.actions },
      ],
    });
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Tomada de Decisão Clínica</h1>
        <p className="text-sm text-slate-600 mt-1">
          Informe os dados atuais do paciente para receber sugestões objetivas de progressão, ajuste ou reavaliação de conduta.
        </p>
      </div>

      {/* Clinical disclaimer notice (clean hairline, no thick left bar) */}
      <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 flex items-start gap-3 text-xs text-amber-950">
        <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          Esta ferramenta oferece apoio estruturado ao raciocínio clínico. A decisão final deve sempre integrar o exame físico presencial, exames complementares e o julgamento profissional do fisioterapeuta.
        </p>
      </div>

      {/* Input Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6">
        {patientAccessUnlocked ? (
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Vincular a um paciente (opcional para PDF)
            </label>
            <select
              value={selectedPatientId}
              onChange={(e) => setSelectedPatientId(e.target.value)}
              className="w-full h-10 px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
            >
              <option value="">Sem vínculo de paciente</option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {p.diagnosis || 'Sem diagnóstico'}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <LockedPatientField
            label="Vincular a um paciente (opcional para PDF)"
            onRequestUnlock={onRequestUnlockPatients}
          />
        )}

        {/* EVA Pain Slider */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label htmlFor="eva-slider" className="text-sm font-semibold text-slate-800">
              Nível de Dor (EVA)
            </label>
            <span className="text-base font-bold font-mono tabular-nums text-emerald-800">
              {eva}/10
            </span>
          </div>
          <input
            id="eva-slider"
            type="range"
            min={0}
            max={10}
            step={1}
            value={eva}
            onChange={(e) => setEva(Number(e.target.value))}
            className="w-full accent-emerald-700 cursor-pointer h-2 bg-slate-200 rounded-lg"
          />
          <div className="flex justify-between text-xs text-slate-500 tabular-nums">
            <span>0 · Sem dor</span>
            <span>5 · Moderada</span>
            <span>10 · Máxima</span>
          </div>
        </div>

        {/* Evolution & Functionality */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Evolução Clínica *
            </label>
            <select
              value={evolution}
              onChange={(e) => setEvolution(e.target.value as EvolutionStatus | '')}
              className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
            >
              <option value="">Selecione...</option>
              <option value="melhora">Melhora progressiva</option>
              <option value="estavel">Estável / Sem evolução</option>
              <option value="piora">Piora dos sintomas</option>
              <option value="recidiva">Recidiva após melhora</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Funcionalidade *
            </label>
            <select
              value={functionality}
              onChange={(e) => setFunctionality(e.target.value as FunctionalityLevel | '')}
              className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
            >
              <option value="">Selecione...</option>
              <option value="baixa">Baixa (&lt;40%)</option>
              <option value="moderada">Moderada (40–69%)</option>
              <option value="alta">Alta (≥70%)</option>
            </select>
          </div>
        </div>

        {/* Red flags checklist */}
        <div className="space-y-2.5 pt-2 border-t border-slate-100">
          <p className="text-xs font-semibold text-slate-700">
            Triagem de Sinais de Alerta (marque se presente)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {RED_FLAG_OPTIONS.map((flag) => {
              const checked = checkedRedFlags.includes(flag);
              return (
                <label
                  key={flag}
                  className={`flex items-start gap-2.5 p-3 rounded-lg border text-xs cursor-pointer transition-colors ${
                    checked
                      ? 'bg-red-50/70 border-red-300 text-red-950'
                      : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:bg-slate-100/70'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleRedFlag(flag)}
                    className="mt-0.5 accent-red-600 rounded"
                  />
                  <span>{flag}</span>
                </label>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          disabled={!evolution || !functionality}
          onClick={handleAnalyze}
          className="w-full h-11 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
        >
          <Compass className="w-4 h-4" />
          Analisar Conduta
        </button>
      </div>

      {/* Analysis Result */}
      {result && (
        <div
          className={`bg-white rounded-xl border p-6 space-y-5 ${
            result.severity === 'alert'
              ? 'border-red-300'
              : result.severity === 'caution'
              ? 'border-amber-300'
              : 'border-emerald-300'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-200">
            <div className="flex items-start gap-3">
              {result.severity === 'positive' ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle
                  className={`w-6 h-6 shrink-0 mt-0.5 ${
                    result.severity === 'alert' ? 'text-red-600' : 'text-amber-600'
                  }`}
                />
              )}
              <div>
                <h2
                  className={`text-lg font-bold ${
                    result.severity === 'alert'
                      ? 'text-red-800'
                      : result.severity === 'caution'
                      ? 'text-amber-900'
                      : 'text-emerald-900'
                  }`}
                >
                  {result.headline}
                </h2>
                <p className="text-sm text-slate-600 mt-1">{result.summary}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <FileDown className="w-4 h-4 text-emerald-700" />
              Gerar PDF
            </button>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold text-slate-900">Ações Recomendadas</h3>
            <ul className="space-y-2">
              {result.actions.map((act, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
                  <span>{act}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
