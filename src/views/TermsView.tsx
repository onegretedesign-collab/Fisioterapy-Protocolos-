import React, { useEffect, useMemo, useState } from 'react';
import { FileDown, Save, Search } from 'lucide-react';
import { SignaturePad } from '../components/SignaturePad';
import {
  Patient,
  PrintableDocument,
  ProfessionalProfile,
  SignedTermRecord,
} from '../types';

interface TermsViewProps {
  patients: Patient[];
  professional: ProfessionalProfile;
  onUpdateProfessional: (profile: ProfessionalProfile) => void;
  terms: SignedTermRecord[];
  preselectedPatientId?: string | null;
  onSaveTerm: (record: SignedTermRecord) => void;
  onPrintDocument: (doc: PrintableDocument) => void;
  onNotify: (msg: string) => void;
}

type TermTemplateId = 'tcle' | 'alta' | 'faltas' | 'imagem';

const TERM_TEMPLATES: {
  id: TermTemplateId;
  title: string;
  buildText: (patient: Patient, prof: ProfessionalProfile, dateStr: string) => string;
}[] = [
  {
    id: 'tcle',
    title: 'Termo de Consentimento Livre e Esclarecido (TCLE)',
    buildText: (p, prof, dateStr) =>
      `Eu, ${p.name}, portador(a) do CPF ${p.cpf || '_______________'}, declaro ter sido devidamente informado(a) pelo(a) fisioterapeuta ${prof.name} (${prof.crefito}) sobre os objetivos, métodos, recursos terapêuticos (terapia manual, cinesioterapia, eletrotermofototerapia e orientações domiciliares), benefícios esperados e eventuais desconfortos transitórios relacionados ao meu tratamento fisioterapêutico.\n\nComprometo-me a informar qualquer alteração no meu estado de saúde, sintomas incomuns, uso de medicações ou restrições médicas durante o acompanhamento, bem como seguir as orientações domiciliares acordadas.\n\nDeclaro que todas as minhas dúvidas foram esclarecidas e autorizo a realização da avaliação e do tratamento fisioterapêutico.\n\nData: ${dateStr}`,
  },
  {
    id: 'alta',
    title: 'Termo de Alta Fisioterapêutica',
    buildText: (p, prof, dateStr) =>
      `Declaro para os devidos fins que o(a) paciente ${p.name} (CPF ${p.cpf || '_______________'}) concluiu o ciclo de reabilitação fisioterapêutica conduzido por ${prof.name} (${prof.crefito}) para o quadro de ${p.diagnosis || 'acompanhamento ortopédico'}, atingindo os objetivos funcionais propostos.\n\nO(A) paciente recebeu orientações de manutenção domiciliar, prevenção de recidivas e critérios de retorno caso haja reaparecimento de sintomas.\n\nData da Alta: ${dateStr}`,
  },
  {
    id: 'faltas',
    title: 'Termo de Ciência — Faltas e Remarcações',
    buildText: (p, prof, dateStr) =>
      `Eu, ${p.name}, declaro estar ciente da política de agendamentos da clínica ${prof.clinicName} (${prof.name} · ${prof.crefito}):\n\n1. Remarcações ou cancelamentos devem ser comunicados com antecedência mínima de 24 horas.\n2. Faltas sem aviso prévio poderão ser contabilizadas como sessão realizada, visando manter a pontualidade e disponibilidade de horários aos demais pacientes.\n3. Atrasos superiores a 15 minutos poderão reduzir o tempo efetivo do atendimento para não comprometer o horário subsequente.\n\nData: ${dateStr}`,
  },
  {
    id: 'imagem',
    title: 'Autorização de Uso de Imagem para Fins Educativos',
    buildText: (p, prof, dateStr) =>
      `Eu, ${p.name}, CPF ${p.cpf || '_______________'}, autorizo de forma livre e gratuita o(a) fisioterapeuta ${prof.name} (${prof.crefito}) a registrar fotos e/ou vídeos de minha avaliação postural, testes funcionais ou execução de exercícios exclusivamente para acompanhamento da minha evolução clínica e/ou fins educativos e científicos, preservando minha dignidade e privacidade.\n\nEsta autorização pode ser revogada a qualquer momento mediante comunicação formal.\n\nData: ${dateStr}`,
  },
];

export const TermsView: React.FC<TermsViewProps> = ({
  patients,
  professional,
  onUpdateProfessional,
  terms,
  preselectedPatientId,
  onSaveTerm,
  onPrintDocument,
  onNotify,
}) => {
  const [profName, setProfName] = useState(professional.name);
  const [profCrefito, setProfCrefito] = useState(professional.crefito);
  const [patientSearch, setPatientSearch] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState<string>(
    preselectedPatientId || patients[0]?.id || ''
  );
  const [templateId, setTemplateId] = useState<TermTemplateId>('tcle');
  const [signatureDataUrl, setSignatureDataUrl] = useState('');

  useEffect(() => {
    setProfName(professional.name);
    setProfCrefito(professional.crefito);
  }, [professional]);

  useEffect(() => {
    if (preselectedPatientId) setSelectedPatientId(preselectedPatientId);
  }, [preselectedPatientId]);

  const matchingPatients = useMemo(() => {
    const q = patientSearch.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter((p) => p.name.toLowerCase().includes(q));
  }, [patients, patientSearch]);

  const selectedPatient = patients.find((p) => p.id === selectedPatientId) ?? null;
  const activeTemplate = TERM_TEMPLATES.find((t) => t.id === templateId)!;
  const todayStr = new Date().toLocaleDateString('pt-BR');

  const generatedContent = selectedPatient
    ? activeTemplate.buildText(selectedPatient, professional, todayStr)
    : '';

  const handleSaveProfessional = () => {
    onUpdateProfessional({
      ...professional,
      name: profName.trim() || professional.name,
      crefito: profCrefito.trim() || professional.crefito,
    });
    onNotify('Dados do profissional atualizados.');
  };

  const handleSaveSignedTerm = () => {
    if (!selectedPatient) return;
    onSaveTerm({
      id: `term-${Date.now()}`,
      patientId: selectedPatient.id,
      termType: activeTemplate.title,
      date: new Date().toISOString().slice(0, 10),
      content: generatedContent,
      signatureDataUrl,
    });
    onNotify('Termo salvo no prontuário do paciente.');
  };

  const handlePrintTerm = () => {
    if (!selectedPatient) return;
    onPrintDocument({
      title: activeTemplate.title,
      patientName: selectedPatient.name,
      patientCpf: selectedPatient.cpf,
      date: todayStr,
      sections: [{ heading: 'Declaração', text: generatedContent }],
      signatureDataUrl,
      signatureLabel: selectedPatient.name,
    });
  };

  const patientTerms = selectedPatient
    ? terms.filter((t) => t.patientId === selectedPatient.id)
    : [];

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Termos</h1>
        <p className="text-sm text-slate-600 mt-1">
          Gere e assine termos clínicos para seus pacientes com os seus dados profissionais e CREFITO.
        </p>
      </div>

      {/* Professional data card (matches video) */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
        <h2 className="text-sm font-bold text-slate-900">Dados do Profissional</h2>
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-5">
            <label className="block text-xs font-medium text-slate-600 mb-1">Nome</label>
            <input
              type="text"
              value={profName}
              onChange={(e) => setProfName(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
            />
          </div>
          <div className="sm:col-span-5">
            <label className="block text-xs font-medium text-slate-600 mb-1">CREFITO</label>
            <input
              type="text"
              value={profCrefito}
              onChange={(e) => setProfCrefito(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono focus:outline-none focus:border-emerald-600"
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="button"
              onClick={handleSaveProfessional}
              className="w-full h-10 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors"
            >
              Salvar
            </button>
          </div>
        </div>
      </div>

      {/* Patient Selector */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
        <h2 className="text-sm font-bold text-slate-900">Buscar Paciente</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={patientSearch}
              onChange={(e) => setPatientSearch(e.target.value)}
              placeholder="Digite o nome do paciente para buscar..."
              className="w-full h-10 pl-10 pr-4 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
            />
          </div>
          <select
            value={selectedPatientId}
            onChange={(e) => {
              setSelectedPatientId(e.target.value);
              setSignatureDataUrl('');
            }}
            className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
          >
            <option value="">Selecione um paciente...</option>
            {matchingPatients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Term Generator & Signature */}
      {!selectedPatient ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          Selecione um paciente acima para gerar e assinar os termos clínicos.
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
          {/* Template segmented tabs */}
          <div className="flex flex-wrap gap-2">
            {TERM_TEMPLATES.map((tpl) => {
              const active = tpl.id === templateId;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setTemplateId(tpl.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-emerald-700 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {tpl.title}
                </button>
              );
            })}
          </div>

          <div className="p-5 rounded-lg bg-slate-50 border border-slate-200 space-y-3">
            <h3 className="text-base font-bold text-slate-900">{activeTemplate.title}</h3>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {generatedContent}
            </p>
          </div>

          <SignaturePad
            value={signatureDataUrl}
            onChange={setSignatureDataUrl}
            label={`Assinatura Digital — ${selectedPatient.name}`}
          />

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={handleSaveSignedTerm}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <Save className="w-4 h-4" />
              Salvar Termo no Prontuário
            </button>
            <button
              type="button"
              onClick={handlePrintTerm}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <FileDown className="w-4 h-4 text-emerald-700" />
              Gerar PDF
            </button>
          </div>

          {patientTerms.length > 0 && (
            <div className="pt-4 border-t border-slate-200 space-y-2">
              <p className="text-xs font-semibold text-slate-700">
                Termos salvos de {selectedPatient.name}
              </p>
              <ul className="divide-y divide-slate-100 text-xs">
                {patientTerms.map((t) => (
                  <li key={t.id} className="py-2 flex items-center justify-between gap-2">
                    <span className="font-medium text-slate-800">{t.termType}</span>
                    <span className="text-slate-500 tabular-nums">
                      {t.date} · {t.signatureDataUrl ? 'Assinado digitalmente' : 'Sem assinatura'}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
