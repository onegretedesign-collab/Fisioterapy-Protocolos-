import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  ClipboardList,
  FileCheck,
  FileDown,
  FileText,
  Pencil,
  Plus,
  Printer,
  Search,
  Trash2,
  TrendingUp,
  UserPlus,
  X,
} from 'lucide-react';
import {
  AnamnesisRecord,
  EvolutionRecord,
  NavSection,
  NdiResultRecord,
  Patient,
  PatientProtocolRecord,
  PrintableDocument,
  SignedTermRecord,
} from '../types';
import { AnamnesisTabKey } from './AnamnesisView';

interface PatientsViewProps {
  patients: Patient[];
  anamneses: AnamnesisRecord[];
  patientProtocols: PatientProtocolRecord[];
  evolutions: EvolutionRecord[];
  terms: SignedTermRecord[];
  ndiResults: NdiResultRecord[];
  onSavePatient: (patient: Patient) => void;
  onDeletePatient: (id: string) => void;
  onDeleteAnamnesis?: (id: string) => void;
  onDeletePatientProtocol: (id: string) => void;
  onOpenModuleWithPatient: (
    section: NavSection,
    patientId: string,
    anamnesisTab?: AnamnesisTabKey
  ) => void;
  onPrintDocument: (doc: PrintableDocument) => void;
  onNotify: (msg: string) => void;
}

function formatDateBr(value?: string): string {
  if (!value) return '—';
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) return `${match[3]}/${match[2]}/${match[1]}`;
  return value;
}

function splitLines(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.replace(/^[-•*]\s*/, '').trim())
    .filter(Boolean);
}

const EMPTY_FORM: Omit<Patient, 'id' | 'createdAt'> = {
  name: '',
  birthDate: '',
  cpf: '',
  phone: '',
  email: '',
  profession: '',
  gender: 'Feminino',
  address: '',
  insurance: 'Particular',
  diagnosis: '',
};

export const PatientsView: React.FC<PatientsViewProps> = ({
  patients,
  anamneses,
  patientProtocols,
  evolutions,
  terms,
  ndiResults,
  onSavePatient,
  onDeletePatient,
  onDeleteAnamnesis,
  onDeletePatientProtocol,
  onOpenModuleWithPatient,
  onPrintDocument,
  onNotify,
}) => {
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(patients[0]?.id ?? null);
  const [expandedAnamnesisId, setExpandedAnamnesisId] = useState<string | null>(null);
  const [expandedProtocolId, setExpandedProtocolId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Patient, 'id' | 'createdAt'>>(EMPTY_FORM);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.cpf.toLowerCase().includes(q) ||
        p.diagnosis.toLowerCase().includes(q) ||
        p.phone.toLowerCase().includes(q)
    );
  }, [patients, search]);

  const selectedPatient = useMemo(
    () => patients.find((p) => p.id === selectedId) ?? filtered[0] ?? null,
    [patients, selectedId, filtered]
  );

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (patient: Patient) => {
    setEditingId(patient.id);
    setForm({
      name: patient.name,
      birthDate: patient.birthDate,
      cpf: patient.cpf,
      phone: patient.phone,
      email: patient.email,
      profession: patient.profession,
      gender: patient.gender,
      address: patient.address,
      insurance: patient.insurance,
      diagnosis: patient.diagnosis,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const now = new Date().toISOString().slice(0, 10);
    const id = editingId || `pac-${Date.now()}`;
    onSavePatient({
      ...form,
      id,
      createdAt: editingId
        ? patients.find((p) => p.id === editingId)?.createdAt || now
        : now,
    });
    setSelectedId(id);
    setModalOpen(false);
    onNotify(editingId ? 'Cadastro do paciente atualizado.' : 'Paciente cadastrado com sucesso.');
  };

  const handleDelete = (id: string) => {
    onDeletePatient(id);
    if (selectedId === id) {
      setSelectedId(patients.find((p) => p.id !== id)?.id ?? null);
    }
    onNotify('Paciente removido da lista.');
  };

  const handlePrintSummary = (patient: Patient) => {
    const pAnamneses = anamneses
      .filter((a) => a.patientId === patient.id)
      .sort((a, b) => b.date.localeCompare(a.date));
    const pProtocols = patientProtocols
      .filter((pr) => pr.patientId === patient.id)
      .sort((a, b) => a.sessionNumber - b.sessionNumber || a.date.localeCompare(b.date));
    const pEvolutions = evolutions
      .filter((ev) => ev.patientId === patient.id)
      .sort((a, b) => a.sessionNumber - b.sessionNumber || a.date.localeCompare(b.date));
    const pNdis = ndiResults.filter((n) => n.patientId === patient.id);
    const pTermsCount = terms.filter((t) => t.patientId === patient.id).length;
    const latestSignature = pAnamneses.find((a) => a.signatureDataUrl)?.signatureDataUrl;

    onPrintDocument({
      title: 'Resumo Clínico Consolidado do Paciente',
      subtitle: `${patient.diagnosis || 'Acompanhamento Fisioterapêutico'} · ${pAnamneses.length} anamnese(s) · ${pProtocols.length} protocolo(s) · ${pEvolutions.length} evolução(ões)`,
      patientName: patient.name,
      patientCpf: patient.cpf,
      date: new Date().toLocaleDateString('pt-BR'),
      sections: [],
      signatureDataUrl: latestSignature,
      signatureLabel: patient.name,
      patientSummary: {
        patient,
        anamneses: pAnamneses,
        protocols: pProtocols,
        evolutions: pEvolutions,
        ndiResults: pNdis,
        termsCount: pTermsCount,
      },
    });
  };

  const handlePrintProtocolReport = (patient: Patient, rec: PatientProtocolRecord) => {
    const sections: { heading: string; items?: string[]; text?: string }[] = [];
    const objLines = splitLines(rec.objectives);
    const resLines = splitLines(rec.resources);
    const kinLines = splitLines(rec.kinesiotherapy);
    const preLines = splitLines(rec.precautions);
    const progLines = splitLines(rec.progressionCriteria);

    if (objLines.length > 0) sections.push({ heading: 'Objetivos do Atendimento', items: objLines });
    if (resLines.length > 0)
      sections.push({ heading: 'Analgesia e Recursos Terapêuticos', items: resLines });
    if (kinLines.length > 0)
      sections.push({ heading: 'Cinesioterapia, Exercícios e Técnicas', items: kinLines });
    if (preLines.length > 0)
      sections.push({ heading: 'Precauções e Contraindicações', items: preLines });
    if (progLines.length > 0)
      sections.push({ heading: 'Critérios de Progressão', items: progLines });
    if (rec.sessionNotes.trim())
      sections.push({
        heading: 'Adaptações e Observações do Atendimento',
        text: rec.sessionNotes.trim(),
      });

    onPrintDocument({
      title: `Relatório de Protocolo — ${rec.protocolName}`,
      subtitle: `Atendimento #${rec.sessionNumber} · ${formatDateBr(rec.date)} · ${rec.region} · ${rec.phaseLabel}`,
      patientName: patient.name,
      patientCpf: patient.cpf,
      date: new Date().toLocaleDateString('pt-BR'),
      sections:
        sections.length > 0
          ? sections
          : [{ heading: 'Conduta', text: 'Nenhum detalhe clínico registrado.' }],
    });
  };

  const handlePrintAllPatientProtocols = (patient: Patient, records: PatientProtocolRecord[]) => {
    const ordered = [...records].sort(
      (a, b) => a.sessionNumber - b.sessionNumber || a.date.localeCompare(b.date)
    );
    onPrintDocument({
      title: 'Relatório Consolidado de Protocolos por Atendimento',
      subtitle: `${ordered.length} atendimento(s) registrado(s) · ${patient.diagnosis || 'Acompanhamento Fisioterapêutico'}`,
      patientName: patient.name,
      patientCpf: patient.cpf,
      date: new Date().toLocaleDateString('pt-BR'),
      sections: ordered.map((rec) => {
        const items: string[] = [];
        if (rec.objectives) items.push(`Objetivos: ${splitLines(rec.objectives).join('; ')}`);
        if (rec.resources) items.push(`Recursos/Analgesia: ${splitLines(rec.resources).join('; ')}`);
        if (rec.kinesiotherapy)
          items.push(`Cinesioterapia/Técnicas: ${splitLines(rec.kinesiotherapy).join('; ')}`);
        if (rec.precautions) items.push(`Precauções: ${splitLines(rec.precautions).join('; ')}`);
        if (rec.progressionCriteria)
          items.push(`Progressão: ${splitLines(rec.progressionCriteria).join('; ')}`);
        if (rec.sessionNotes) items.push(`Observações: ${rec.sessionNotes}`);
        return {
          heading: `Sessão #${rec.sessionNumber} (${formatDateBr(rec.date)}) — ${rec.protocolName} · ${rec.region} · ${rec.phaseLabel}`,
          items: items.length > 0 ? items : ['Sem detalhes registrados.'],
        };
      }),
    });
  };

  const handlePrintAnamnesisFicha = (patient: Patient, rec: AnamnesisRecord) => {
    onPrintDocument({
      title: 'Ficha de Anamnese Fisioterapêutica',
      subtitle: `${rec.physioDiagnosis || patient.diagnosis || 'Avaliação Fisioterapêutica'} · Registro de ${formatDateBr(rec.date)}`,
      patientName: patient.name,
      patientCpf: patient.cpf,
      date: formatDateBr(rec.date),
      sections: [
        {
          heading: 'Dados Pessoais',
          items: [
            `Nascimento: ${patient.birthDate || '—'} · Sexo: ${patient.gender || '—'} · Profissão: ${patient.profession || '—'}`,
            `Telefone: ${patient.phone || '—'} · E-mail: ${patient.email || '—'} · Convênio: ${patient.insurance || '—'}`,
            `Endereço: ${patient.address || '—'}`,
          ],
        },
        {
          heading: 'Queixa Principal e História Clínica',
          items: [
            `Queixa Principal: ${rec.chiefComplaint || '—'}`,
            `História da Moléstia Atual (HMA): ${rec.hma || '—'}`,
            `Antecedentes / Cirurgias: ${rec.pastHistory || '—'}`,
            `Medicações em uso: ${rec.medications || '—'}`,
            `Dor Atual (EVA): ${rec.painEva}/10`,
          ],
        },
        {
          heading: 'Avaliação Física e Funcional',
          items: [
            `Inspeção: ${rec.inspection || '—'}`,
            `Palpação: ${rec.palpation || '—'}`,
            `Amplitude de Movimento (ADM): ${rec.rom || '—'}`,
            `Força Muscular (0–5): ${rec.muscleStrength || '—'}`,
            `Testes Especiais: ${rec.specialTests || '—'}`,
            `Avaliação Funcional: ${rec.functionalAssessment || '—'}`,
          ],
        },
        {
          heading: 'Diagnóstico Fisioterapêutico e Objetivos',
          items: [
            `Diagnóstico Cinético-Funcional: ${rec.physioDiagnosis || '—'}`,
            `Objetivos de Tratamento: ${rec.treatmentGoals || '—'}`,
          ],
        },
      ],
      signatureDataUrl: rec.signatureDataUrl,
      signatureLabel: patient.name,
    });
  };

  const patientAnamneses = selectedPatient
    ? anamneses
        .filter((a) => a.patientId === selectedPatient.id)
        .sort((a, b) => b.date.localeCompare(a.date))
    : [];
  const patientProtocolRecords = selectedPatient
    ? patientProtocols
        .filter((pr) => pr.patientId === selectedPatient.id)
        .sort((a, b) => b.sessionNumber - a.sessionNumber || b.date.localeCompare(a.date))
    : [];
  const patientEvolutions = selectedPatient
    ? evolutions.filter((ev) => ev.patientId === selectedPatient.id)
    : [];
  const patientTerms = selectedPatient
    ? terms.filter((t) => t.patientId === selectedPatient.id)
    : [];
  const patientNdis = selectedPatient
    ? ndiResults.filter((n) => n.patientId === selectedPatient.id)
    : [];

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Pacientes Cadastrados</h1>
          <p className="text-sm text-slate-600 mt-1">
            Gerencie fichas clínicas, histórico de evoluções, termos assinados e avaliações.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          Novo Paciente
        </button>
      </div>

      {/* Search bar */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filtrar por nome, CPF, telefone ou diagnóstico..."
          className="w-full h-10 pl-10 pr-4 rounded-lg bg-white border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Patient list */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <span>Lista de Pacientes</span>
            <span className="tabular-nums font-medium">{filtered.length} registros</span>
          </div>
          {filtered.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm text-slate-500">Nenhum paciente encontrado.</p>
              <button
                type="button"
                onClick={openCreateModal}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
              >
                <Plus className="w-3.5 h-3.5" />
                Cadastrar primeiro paciente
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 max-h-[580px] overflow-y-auto">
              {filtered.map((p) => {
                const isSelected = selectedPatient?.id === p.id;
                const countAnamneses = anamneses.filter((a) => a.patientId === p.id).length;
                const countProtocols = patientProtocols.filter((pr) => pr.patientId === p.id).length;
                const countEvolutions = evolutions.filter((ev) => ev.patientId === p.id).length;

                return (
                  <li key={p.id}>
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedId(p.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedId(p.id);
                        }
                      }}
                      className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-600 ${
                        isSelected ? 'bg-emerald-50/80' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p
                          className={`text-sm font-semibold truncate ${
                            isSelected ? 'text-emerald-900' : 'text-slate-900'
                          }`}
                        >
                          {p.name}
                        </p>
                        <span className="text-xs text-slate-500 shrink-0">{p.insurance}</span>
                      </div>
                      <p className="text-xs text-slate-600 truncate mt-1">
                        {p.diagnosis || 'Sem diagnóstico registrado'}
                      </p>
                      <p className="text-xs text-slate-400 mt-1 tabular-nums">
                        {p.phone || 'Sem telefone'} · Cadastro {p.createdAt}
                      </p>
                      <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                        <span className="text-xs text-slate-500 tabular-nums truncate">
                          {countAnamneses} anam. · {countProtocols} prot. · {countEvolutions} evol.
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedId(p.id);
                            handlePrintSummary(p);
                          }}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white hover:border-emerald-300 hover:bg-emerald-50 text-xs font-medium text-slate-700 hover:text-emerald-900 transition-colors whitespace-nowrap shrink-0"
                        >
                          <Printer className="w-3.5 h-3.5 text-emerald-700" />
                          Imprimir Resumo
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Selected Patient Dossier */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6">
          {!selectedPatient ? (
            <div className="py-12 text-center text-sm text-slate-500">
              Selecione um paciente à esquerda para visualizar o prontuário completo.
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">{selectedPatient.name}</h2>
                  <p className="text-sm text-emerald-800 font-medium mt-0.5">
                    {selectedPatient.diagnosis || 'Avaliação fisioterapêutica inicial'}
                  </p>
                  <p className="text-xs text-slate-500 mt-1.5 tabular-nums">
                    CPF: {selectedPatient.cpf || '—'} · Nasc.: {selectedPatient.birthDate || '—'} ·{' '}
                    {selectedPatient.insurance}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handlePrintSummary(selectedPatient)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/70 text-xs font-semibold text-emerald-900 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Printer className="w-3.5 h-3.5 text-emerald-700" />
                    Imprimir Resumo
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(selectedPatient)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(selectedPatient.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Excluir
                  </button>
                </div>
              </div>

              {/* Contact & profile details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="block text-xs text-slate-500">Telefone</span>
                  <span className="text-slate-900 tabular-nums">{selectedPatient.phone || '—'}</span>
                </div>
                <div>
                  <span className="block text-xs text-slate-500">E-mail</span>
                  <span className="text-slate-900">{selectedPatient.email || '—'}</span>
                </div>
                <div>
                  <span className="block text-xs text-slate-500">Profissão</span>
                  <span className="text-slate-900">{selectedPatient.profession || '—'}</span>
                </div>
                <div>
                  <span className="block text-xs text-slate-500">Sexo</span>
                  <span className="text-slate-900">{selectedPatient.gender || '—'}</span>
                </div>
                <div className="sm:col-span-2">
                  <span className="block text-xs text-slate-500">Endereço</span>
                  <span className="text-slate-900">{selectedPatient.address || '—'}</span>
                </div>
              </div>

              {/* Quick clinical actions for this patient */}
              <div className="pt-4 border-t border-slate-200">
                <p className="text-xs font-medium text-slate-500 mb-3">Ações Clínicas Rápidas</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  <button
                    type="button"
                    onClick={() => onOpenModuleWithPatient('anamnese', selectedPatient.id, 'dados')}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    <FileText className="w-4 h-4 shrink-0" />
                    Anamnese
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenModuleWithPatient('anamnese', selectedPatient.id, 'protocolo')}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/70 text-emerald-900 text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    <ClipboardList className="w-4 h-4 text-emerald-700 shrink-0" />
                    Protocolo Clínico
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenModuleWithPatient('evolucao', selectedPatient.id)}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    <TrendingUp className="w-4 h-4 text-emerald-700 shrink-0" />
                    Evolução
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenModuleWithPatient('termos', selectedPatient.id)}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    <FileCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                    Assinar Termo
                  </button>
                </div>
              </div>

              {/* History counters */}
              <div className="pt-4 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-5 gap-4 tabular-nums">
                <div>
                  <span className="block text-lg font-bold text-slate-900">{patientAnamneses.length}</span>
                  <span className="text-xs text-slate-500">Anamneses</span>
                </div>
                <div>
                  <span className="block text-lg font-bold text-slate-900">
                    {patientProtocolRecords.length}
                  </span>
                  <span className="text-xs text-slate-500">Protocolos</span>
                </div>
                <div>
                  <span className="block text-lg font-bold text-slate-900">{patientEvolutions.length}</span>
                  <span className="text-xs text-slate-500">Evoluções</span>
                </div>
                <div>
                  <span className="block text-lg font-bold text-slate-900">{patientTerms.length}</span>
                  <span className="text-xs text-slate-500">Termos</span>
                </div>
                <div>
                  <span className="block text-lg font-bold text-slate-900">{patientNdis.length}</span>
                  <span className="text-xs text-slate-500">Escala NDI</span>
                </div>
              </div>

              {/* Per-patient Saved Anamnesis Fichas Archive */}
              <div className="pt-5 border-t border-slate-200 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      Fichas de Anamnese Armazenadas
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Fichas salvas no sistema para consulta permanente, reutilização e impressão.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenModuleWithPatient('anamnese', selectedPatient.id, 'dados')
                    }
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/70 text-xs font-semibold text-emerald-900 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5 text-emerald-700" />
                    Abrir / Nova Ficha
                  </button>
                </div>

                {patientAnamneses.length === 0 ? (
                  <div className="p-4 rounded-lg border border-dashed border-slate-200 text-center">
                    <p className="text-xs text-slate-500">
                      Nenhuma ficha de anamnese armazenada para este paciente ainda.
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenModuleWithPatient('anamnese', selectedPatient.id, 'dados')
                      }
                      className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Preencher e salvar ficha de anamnese
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 overflow-hidden">
                    {patientAnamneses.map((rec, idx) => {
                      const isExpanded = expandedAnamnesisId === rec.id;
                      const fichaNum = patientAnamneses.length - idx;
                      return (
                        <div key={rec.id} className="bg-white">
                          <div className="px-3.5 py-3 flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedAnamnesisId(isExpanded ? null : rec.id)
                              }
                              className="flex-1 text-left flex items-start gap-2 min-w-0"
                            >
                              {isExpanded ? (
                                <ChevronUp className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                              ) : (
                                <ChevronDown className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                              )}
                              <div className="min-w-0">
                                <p className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
                                  Ficha #{fichaNum} ({formatDateBr(rec.date)}) — EVA {rec.painEva}/10
                                </p>
                                <p className="text-xs text-slate-500 mt-0.5 truncate">
                                  {rec.physioDiagnosis ||
                                    rec.chiefComplaint ||
                                    'Avaliação fisioterapêutica registrada'}
                                </p>
                              </div>
                            </button>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  onOpenModuleWithPatient('anamnese', selectedPatient.id, 'historia')
                                }
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                              >
                                <FileText className="w-3.5 h-3.5 text-emerald-700" />
                                Abrir
                              </button>
                              <button
                                type="button"
                                onClick={() => handlePrintAnamnesisFicha(selectedPatient, rec)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                              >
                                <Printer className="w-3.5 h-3.5 text-emerald-700" />
                                PDF
                              </button>
                              {onDeleteAnamnesis && (
                                <button
                                  type="button"
                                  onClick={() => onDeleteAnamnesis(rec.id)}
                                  aria-label={`Excluir ficha ${fichaNum}`}
                                  className="p-1.5 rounded-md border border-slate-200 text-red-600 hover:bg-red-50 transition-colors"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>

                          {isExpanded && (
                            <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-100 bg-slate-50/50 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                              <div>
                                <span className="block font-semibold text-slate-600 mb-0.5">
                                  Queixa Principal
                                </span>
                                <p className="text-slate-800 whitespace-pre-line">
                                  {rec.chiefComplaint || '—'}
                                </p>
                              </div>
                              <div>
                                <span className="block font-semibold text-slate-600 mb-0.5">
                                  Diagnóstico Fisioterapêutico
                                </span>
                                <p className="text-slate-800 whitespace-pre-line">
                                  {rec.physioDiagnosis || '—'}
                                </p>
                              </div>
                              <div>
                                <span className="block font-semibold text-slate-600 mb-0.5">
                                  História da Moléstia Atual (HMA)
                                </span>
                                <p className="text-slate-800 whitespace-pre-line">
                                  {rec.hma || '—'}
                                </p>
                              </div>
                              <div>
                                <span className="block font-semibold text-slate-600 mb-0.5">
                                  Objetivos de Tratamento
                                </span>
                                <p className="text-slate-800 whitespace-pre-line">
                                  {rec.treatmentGoals || '—'}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Per-patient Protocol Reports */}
              <div className="pt-5 border-t border-slate-200 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      Relatórios de Protocolos por Atendimento
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Histórico completo dos protocolos aplicados e adaptados a cada sessão deste paciente.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {patientProtocolRecords.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          handlePrintAllPatientProtocols(selectedPatient, patientProtocolRecords)
                        }
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                      >
                        <FileDown className="w-3.5 h-3.5 text-emerald-700" />
                        PDF Geral
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        onOpenModuleWithPatient('anamnese', selectedPatient.id, 'protocolo')
                      }
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/70 text-xs font-semibold text-emerald-900 transition-colors whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5 text-emerald-700" />
                      Novo Protocolo
                    </button>
                  </div>
                </div>

                {patientProtocolRecords.length === 0 ? (
                  <div className="p-5 rounded-lg border border-dashed border-slate-200 text-center">
                    <p className="text-xs text-slate-500">
                      Nenhum protocolo de atendimento registrado para este paciente ainda.
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenModuleWithPatient('anamnese', selectedPatient.id, 'protocolo')
                      }
                      className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Adicionar protocolo na aba Protocolo Clínico
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 overflow-hidden">
                    {patientProtocolRecords.map((rec) => {
                      const isExpanded = expandedProtocolId === rec.id;
                      const detailFields: [string, string][] = [
                        ['Objetivos', rec.objectives],
                        ['Analgesia e Recursos', rec.resources],
                        ['Cinesioterapia e Técnicas', rec.kinesiotherapy],
                        ['Precauções', rec.precautions],
                        ['Critérios de Progressão', rec.progressionCriteria],
                        ['Observações do Atendimento', rec.sessionNotes],
                      ].filter(([, val]) => Boolean(val && val.trim())) as [string, string][];

                      return (
                        <div key={rec.id} className="bg-white">
                          <div className="px-3.5 py-3 flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedProtocolId(isExpanded ? null : rec.id)
                              }
                              className="flex-1 text-left flex items-start gap-2 min-w-0"
                            >
                              {isExpanded ? (
                                <ChevronUp className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                              ) : (
                                <ChevronDown className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                              )}
                              <div className="min-w-0">
                                <p className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
                                  Sessão #{rec.sessionNumber} — {rec.protocolName}
                                </p>
                                <p className="text-xs text-slate-500 mt-0.5 tabular-nums truncate">
                                  {formatDateBr(rec.date)} · {rec.region} · {rec.phaseLabel}
                                </p>
                              </div>
                            </button>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => handlePrintProtocolReport(selectedPatient, rec)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                              >
                                <Printer className="w-3.5 h-3.5 text-emerald-700" />
                                PDF
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeletePatientProtocol(rec.id)}
                                aria-label={`Excluir relatório da sessão ${rec.sessionNumber}`}
                                className="p-1.5 rounded-md border border-slate-200 text-red-600 hover:bg-red-50 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {isExpanded && (
                            <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-100 bg-slate-50/50 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                              {detailFields.length === 0 ? (
                                <p className="text-slate-500 italic sm:col-span-2">
                                  Sem detalhes adicionais preenchidos.
                                </p>
                              ) : (
                                detailFields.map(([label, val]) => (
                                  <div key={label}>
                                    <span className="block font-semibold text-slate-600 mb-0.5">
                                      {label}
                                    </span>
                                    <p className="text-slate-800 whitespace-pre-line leading-relaxed">
                                      {val}
                                    </p>
                                  </div>
                                ))
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Patient Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 overflow-y-auto">
          <div className="w-full max-w-xl bg-white rounded-xl border border-slate-200 shadow-2xl overflow-hidden my-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
              <h2 className="text-base font-semibold text-slate-900">
                {editingId ? 'Editar Dados do Paciente' : 'Cadastrar Novo Paciente'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Nome Completo *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Ex: Maria Clara Oliveira"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Data de Nascimento
                  </label>
                  <input
                    type="date"
                    value={form.birthDate}
                    onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">CPF</label>
                  <input
                    type="text"
                    value={form.cpf}
                    onChange={(e) => setForm({ ...form, cpf: e.target.value })}
                    placeholder="000.000.000-00"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Telefone</label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="(11) 99999-9999"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">E-mail</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="paciente@email.com"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Sexo</label>
                  <select
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:border-emerald-600"
                  >
                    <option value="Feminino">Feminino</option>
                    <option value="Masculino">Masculino</option>
                    <option value="Outro">Outro</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Convênio / Particular
                  </label>
                  <input
                    type="text"
                    value={form.insurance}
                    onChange={(e) => setForm({ ...form, insurance: e.target.value })}
                    placeholder="Particular ou nome do convênio"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Profissão</label>
                  <input
                    type="text"
                    value={form.profession}
                    onChange={(e) => setForm({ ...form, profession: e.target.value })}
                    placeholder="Ex: Engenheiro"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Hipótese / Diagnóstico
                  </label>
                  <input
                    type="text"
                    value={form.diagnosis}
                    onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
                    placeholder="Ex: Lombalgia mecânica"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">Endereço</label>
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    placeholder="Rua, número, bairro, cidade"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold"
                >
                  Salvar Paciente
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
