import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FileDown,
  Pencil,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Search,
  Trash2,
} from 'lucide-react';
import { SignaturePad } from '../components/SignaturePad';
import { ANATOMICAL_REGIONS, PATHOLOGY_PROTOCOLS } from '../data/clinicalData';
import {
  AnamnesisRecord,
  AnatomicalRegion,
  Patient,
  PatientProtocolRecord,
  PrintableDocument,
} from '../types';

export type AnamnesisTabKey = 'dados' | 'historia' | 'fisica' | 'protocolo';

interface AnamnesisViewProps {
  patients: Patient[];
  anamneses: AnamnesisRecord[];
  patientProtocols: PatientProtocolRecord[];
  preselectedPatientId?: string | null;
  initialTab?: AnamnesisTabKey | null;
  onSaveAnamnesis: (record: AnamnesisRecord) => void;
  onDeleteAnamnesis?: (id: string) => void;
  onSavePatient: (patient: Patient) => void;
  onSavePatientProtocol: (record: PatientProtocolRecord) => void;
  onDeletePatientProtocol: (id: string) => void;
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

const SPECIALIZED_PROCEDURE_REGIONS: AnatomicalRegion[] = [
  'Auriculoterapia',
  'Ventosaterapia',
  'Cone Hindu',
  'Fisioterapia Respiratória',
  'Reabilitação Vestibular',
];

const ANATOMICAL_BODY_REGIONS: AnatomicalRegion[] = ANATOMICAL_REGIONS.filter(
  (reg) => !SPECIALIZED_PROCEDURE_REGIONS.includes(reg)
);

export const AnamnesisView: React.FC<AnamnesisViewProps> = ({
  patients,
  anamneses,
  patientProtocols,
  preselectedPatientId,
  initialTab,
  onSaveAnamnesis,
  onDeleteAnamnesis,
  onSavePatient,
  onSavePatientProtocol,
  onDeletePatientProtocol,
  onPrintDocument,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<AnamnesisTabKey>(initialTab || 'dados');
  const [patientSearch, setPatientSearch] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState<string>(
    preselectedPatientId || patients[0]?.id || ''
  );
  const [editingAnamnesisId, setEditingAnamnesisId] = useState<string | null>(null);
  const [expandedAnamnesisId, setExpandedAnamnesisId] = useState<string | null>(null);

  // Personal fields (synced with selected patient or editable for new patient)
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [cpf, setCpf] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [profession, setProfession] = useState('');
  const [gender, setGender] = useState('Feminino');
  const [address, setAddress] = useState('');
  const [insurance, setInsurance] = useState('Particular');

  // Clinical history
  const [chiefComplaint, setChiefComplaint] = useState('');
  const [hma, setHma] = useState('');
  const [pastHistory, setPastHistory] = useState('');
  const [medications, setMedications] = useState('');
  const [painEva, setPainEva] = useState<number>(5);

  // Physical evaluation
  const [inspection, setInspection] = useState('');
  const [palpation, setPalpation] = useState('');
  const [rom, setRom] = useState('');
  const [muscleStrength, setMuscleStrength] = useState('');
  const [specialTests, setSpecialTests] = useState('');
  const [functionalAssessment, setFunctionalAssessment] = useState('');
  const [treatmentGoals, setTreatmentGoals] = useState('');
  const [physioDiagnosis, setPhysioDiagnosis] = useState('');
  const [signatureDataUrl, setSignatureDataUrl] = useState('');

  // Protocolo Clínico (por atendimento)
  const [templateRegion, setTemplateRegion] = useState<AnatomicalRegion>('Coluna');
  const [templateProtocolId, setTemplateProtocolId] = useState<string>(
    PATHOLOGY_PROTOCOLS.find((p) => p.region === 'Coluna')?.id || PATHOLOGY_PROTOCOLS[0]?.id || ''
  );
  const [templatePhaseKey, setTemplatePhaseKey] = useState<string>('Fase Aguda');

  const [editingProtocolId, setEditingProtocolId] = useState<string | null>(null);
  const [protocolDate, setProtocolDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [protocolSessionNumber, setProtocolSessionNumber] = useState<number>(1);
  const [protocolSourceId, setProtocolSourceId] = useState<string | undefined>(undefined);
  const [protocolName, setProtocolName] = useState('');
  const [protocolRegion, setProtocolRegion] = useState<string>('Coluna');
  const [protocolPhaseLabel, setProtocolPhaseLabel] = useState('');
  const [protocolObjectives, setProtocolObjectives] = useState('');
  const [protocolResources, setProtocolResources] = useState('');
  const [protocolKinesiotherapy, setProtocolKinesiotherapy] = useState('');
  const [protocolPrecautions, setProtocolPrecautions] = useState('');
  const [protocolProgression, setProtocolProgression] = useState('');
  const [protocolSessionNotes, setProtocolSessionNotes] = useState('');
  const [expandedReportId, setExpandedReportId] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedPatientId) {
      setSelectedPatientId(preselectedPatientId);
    }
  }, [preselectedPatientId]);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  const currentPatientProtocols = useMemo(
    () =>
      selectedPatientId
        ? patientProtocols
            .filter((r) => r.patientId === selectedPatientId)
            .sort((a, b) => b.sessionNumber - a.sessionNumber || b.date.localeCompare(a.date))
        : [],
    [patientProtocols, selectedPatientId]
  );

  const nextSessionNumber = useMemo(
    () =>
      currentPatientProtocols.length > 0
        ? Math.max(...currentPatientProtocols.map((r) => r.sessionNumber)) + 1
        : 1,
    [currentPatientProtocols]
  );

  // Sync template selects when region or protocol changes
  const protocolsForTemplateRegion = useMemo(
    () => PATHOLOGY_PROTOCOLS.filter((p) => p.region === templateRegion),
    [templateRegion]
  );

  const specializedProcedureGroups = useMemo(
    () =>
      SPECIALIZED_PROCEDURE_REGIONS.map((procedure) => ({
        procedure,
        protocols: PATHOLOGY_PROTOCOLS.filter((p) => p.region === procedure),
      })).filter((group) => group.protocols.length > 0),
    []
  );

  const availableTemplateProtocols = useMemo(
    () => [
      ...protocolsForTemplateRegion,
      ...specializedProcedureGroups.flatMap((g) => g.protocols),
    ],
    [protocolsForTemplateRegion, specializedProcedureGroups]
  );

  const selectedTemplateProtocol = useMemo(
    () =>
      availableTemplateProtocols.find((p) => p.id === templateProtocolId) ||
      availableTemplateProtocols[0] ||
      null,
    [availableTemplateProtocols, templateProtocolId]
  );

  const templatePhaseKeys = useMemo(
    () => (selectedTemplateProtocol ? Object.keys(selectedTemplateProtocol.phases) : []),
    [selectedTemplateProtocol]
  );

  useEffect(() => {
    if (availableTemplateProtocols.length > 0) {
      const stillValid = availableTemplateProtocols.some((p) => p.id === templateProtocolId);
      if (!stillValid) {
        setTemplateProtocolId(availableTemplateProtocols[0].id);
      }
    }
  }, [availableTemplateProtocols, templateProtocolId]);

  useEffect(() => {
    if (templatePhaseKeys.length > 0 && !templatePhaseKeys.includes(templatePhaseKey)) {
      setTemplatePhaseKey(templatePhaseKeys[0]);
    }
  }, [templatePhaseKeys, templatePhaseKey]);

  // Reset protocol editor when changing patient
  useEffect(() => {
    setEditingProtocolId(null);
    setProtocolDate(new Date().toISOString().slice(0, 10));
    const patientRecords = selectedPatientId
      ? patientProtocols
          .filter((r) => r.patientId === selectedPatientId)
          .sort((a, b) => b.sessionNumber - a.sessionNumber || b.date.localeCompare(a.date))
      : [];
    const nextNum =
      patientRecords.length > 0
        ? Math.max(...patientRecords.map((r) => r.sessionNumber)) + 1
        : 1;
    setProtocolSessionNumber(nextNum);
    setExpandedReportId(patientRecords[0]?.id ?? null);
    setProtocolSourceId(undefined);
    setProtocolName('');
    setProtocolRegion('Coluna');
    setProtocolPhaseLabel('');
    setProtocolObjectives('');
    setProtocolResources('');
    setProtocolKinesiotherapy('');
    setProtocolPrecautions('');
    setProtocolProgression('');
    setProtocolSessionNotes('');
  }, [selectedPatientId]);

  const currentPatientAnamneses = useMemo(
    () =>
      selectedPatientId
        ? anamneses
            .filter((a) => a.patientId === selectedPatientId)
            .sort((a, b) => b.date.localeCompare(a.date))
        : [],
    [anamneses, selectedPatientId]
  );

  useEffect(() => {
    setEditingAnamnesisId(null);
    const pat = patients.find((p) => p.id === selectedPatientId);
    if (pat) {
      setName(pat.name);
      setBirthDate(pat.birthDate);
      setCpf(pat.cpf);
      setPhone(pat.phone);
      setEmail(pat.email);
      setProfession(pat.profession);
      setGender(pat.gender);
      setAddress(pat.address);
      setInsurance(pat.insurance);

      const latest = anamneses
        .filter((a) => a.patientId === pat.id)
        .sort((a, b) => b.date.localeCompare(a.date))[0];
      if (latest) {
        setChiefComplaint(latest.chiefComplaint);
        setHma(latest.hma);
        setPastHistory(latest.pastHistory);
        setMedications(latest.medications);
        setPainEva(latest.painEva);
        setInspection(latest.inspection);
        setPalpation(latest.palpation);
        setRom(latest.rom);
        setMuscleStrength(latest.muscleStrength);
        setSpecialTests(latest.specialTests);
        setFunctionalAssessment(latest.functionalAssessment);
        setTreatmentGoals(latest.treatmentGoals);
        setPhysioDiagnosis(latest.physioDiagnosis);
        setSignatureDataUrl(latest.signatureDataUrl);
      } else {
        setChiefComplaint('');
        setHma('');
        setPastHistory('');
        setMedications('');
        setPainEva(5);
        setInspection('');
        setPalpation('');
        setRom('');
        setMuscleStrength('');
        setSpecialTests('');
        setFunctionalAssessment('');
        setTreatmentGoals('');
        setPhysioDiagnosis(pat.diagnosis || '');
        setSignatureDataUrl('');
      }
    } else if (!selectedPatientId) {
      setName('');
      setBirthDate('');
      setCpf('');
      setPhone('');
      setEmail('');
      setProfession('');
      setGender('Feminino');
      setAddress('');
      setInsurance('Particular');
      setChiefComplaint('');
      setHma('');
      setPastHistory('');
      setMedications('');
      setPainEva(5);
      setInspection('');
      setPalpation('');
      setRom('');
      setMuscleStrength('');
      setSpecialTests('');
      setFunctionalAssessment('');
      setTreatmentGoals('');
      setPhysioDiagnosis('');
      setSignatureDataUrl('');
    }
  }, [selectedPatientId, patients, anamneses]);

  const matchingPatients = patientSearch.trim()
    ? patients.filter((p) =>
        p.name.toLowerCase().includes(patientSearch.trim().toLowerCase())
      )
    : patients;

  const handleSave = () => {
    if (!name.trim()) {
      onNotify('Preencha o nome do paciente em Dados Pessoais antes de salvar.');
      setActiveTab('dados');
      return;
    }

    let targetId = selectedPatientId;
    if (!targetId) {
      targetId = `pac-${Date.now()}`;
      setSelectedPatientId(targetId);
    }

    const existing = patients.find((p) => p.id === targetId);
    onSavePatient({
      id: targetId,
      name: name.trim(),
      birthDate,
      cpf,
      phone,
      email,
      profession,
      gender,
      address,
      insurance,
      diagnosis: physioDiagnosis || existing?.diagnosis || chiefComplaint,
      createdAt: existing?.createdAt || new Date().toISOString().slice(0, 10),
    });

    const savedAnamnesisId = editingAnamnesisId || `ana-${Date.now()}`;
    const existingRecord = editingAnamnesisId
      ? anamneses.find((a) => a.id === editingAnamnesisId)
      : undefined;

    onSaveAnamnesis({
      id: savedAnamnesisId,
      patientId: targetId,
      date: existingRecord?.date || new Date().toISOString().slice(0, 10),
      chiefComplaint,
      hma,
      pastHistory,
      medications,
      painEva,
      inspection,
      palpation,
      rom,
      muscleStrength,
      specialTests,
      functionalAssessment,
      treatmentGoals,
      physioDiagnosis,
      signatureDataUrl,
    });

    setEditingAnamnesisId(null);
    setExpandedAnamnesisId(savedAnamnesisId);
    onNotify(
      editingAnamnesisId
        ? 'Ficha de Anamnese atualizada e armazenada no sistema.'
        : 'Ficha de Anamnese salva e armazenada no sistema para futuras utilizações.'
    );
  };

  const handleLoadSavedAnamnesis = (record: AnamnesisRecord, mode: 'edit' | 'new_copy') => {
    setSelectedPatientId(record.patientId);
    setEditingAnamnesisId(mode === 'edit' ? record.id : null);
    setChiefComplaint(record.chiefComplaint);
    setHma(record.hma);
    setPastHistory(record.pastHistory);
    setMedications(record.medications);
    setPainEva(record.painEva);
    setInspection(record.inspection);
    setPalpation(record.palpation);
    setRom(record.rom);
    setMuscleStrength(record.muscleStrength);
    setSpecialTests(record.specialTests);
    setFunctionalAssessment(record.functionalAssessment);
    setTreatmentGoals(record.treatmentGoals);
    setPhysioDiagnosis(record.physioDiagnosis);
    setSignatureDataUrl(record.signatureDataUrl);
    setActiveTab('historia');
    onNotify(
      mode === 'edit'
        ? `Ficha de ${formatDateBr(record.date)} carregada para edição.`
        : `Ficha de ${formatDateBr(record.date)} carregada como base para nova avaliação.`
    );
  };

  const handleStartBlankAnamnesisForCurrentPatient = () => {
    setEditingAnamnesisId(null);
    setChiefComplaint('');
    setHma('');
    setPastHistory('');
    setMedications('');
    setPainEva(5);
    setInspection('');
    setPalpation('');
    setRom('');
    setMuscleStrength('');
    setSpecialTests('');
    setFunctionalAssessment('');
    setTreatmentGoals('');
    setSignatureDataUrl('');
    setActiveTab('historia');
    onNotify('Formulário limpo para registrar uma nova ficha deste paciente.');
  };

  const handlePrintSavedAnamnesisRecord = (record: AnamnesisRecord) => {
    const pat = patients.find((p) => p.id === record.patientId);
    onPrintDocument({
      title: 'Ficha de Anamnese Fisioterapêutica',
      subtitle: `${record.physioDiagnosis || pat?.diagnosis || 'Avaliação Fisioterapêutica'} · Registro de ${formatDateBr(record.date)}`,
      patientName: pat?.name || name || 'Paciente não informado',
      patientCpf: pat?.cpf || cpf,
      date: formatDateBr(record.date),
      sections: [
        {
          heading: 'Dados Pessoais',
          items: [
            `Nascimento: ${pat?.birthDate || birthDate || '—'} · Sexo: ${pat?.gender || gender || '—'} · Profissão: ${pat?.profession || profession || '—'}`,
            `Telefone: ${pat?.phone || phone || '—'} · E-mail: ${pat?.email || email || '—'} · Convênio: ${pat?.insurance || insurance || '—'}`,
            `Endereço: ${pat?.address || address || '—'}`,
          ],
        },
        {
          heading: 'Queixa Principal e História Clínica',
          items: [
            `Queixa Principal: ${record.chiefComplaint || '—'}`,
            `História da Moléstia Atual (HMA): ${record.hma || '—'}`,
            `Antecedentes / Cirurgias: ${record.pastHistory || '—'}`,
            `Medicações em uso: ${record.medications || '—'}`,
            `Dor Atual (EVA): ${record.painEva}/10`,
          ],
        },
        {
          heading: 'Avaliação Física e Funcional',
          items: [
            `Inspeção: ${record.inspection || '—'}`,
            `Palpação: ${record.palpation || '—'}`,
            `Amplitude de Movimento (ADM): ${record.rom || '—'}`,
            `Força Muscular (0–5): ${record.muscleStrength || '—'}`,
            `Testes Especiais: ${record.specialTests || '—'}`,
            `Avaliação Funcional: ${record.functionalAssessment || '—'}`,
          ],
        },
        {
          heading: 'Diagnóstico Fisioterapêutico e Objetivos',
          items: [
            `Diagnóstico Cinético-Funcional: ${record.physioDiagnosis || '—'}`,
            `Objetivos de Tratamento: ${record.treatmentGoals || '—'}`,
          ],
        },
      ],
      signatureDataUrl: record.signatureDataUrl,
      signatureLabel: pat?.name || name || 'Assinatura do Paciente',
    });
  };

  const resetProtocolEditor = (overrideSessionNum?: number) => {
    setEditingProtocolId(null);
    setProtocolDate(new Date().toISOString().slice(0, 10));
    setProtocolSessionNumber(overrideSessionNum ?? nextSessionNumber);
    setProtocolSourceId(undefined);
    setProtocolName('');
    setProtocolRegion(templateRegion);
    setProtocolPhaseLabel('');
    setProtocolObjectives('');
    setProtocolResources('');
    setProtocolKinesiotherapy('');
    setProtocolPrecautions('');
    setProtocolProgression('');
    setProtocolSessionNotes('');
  };

  const handleImportSiteProtocol = () => {
    if (!selectedTemplateProtocol) return;
    const phase =
      selectedTemplateProtocol.phases[templatePhaseKey] ||
      selectedTemplateProtocol.phases[templatePhaseKeys[0]];
    if (!phase) return;

    setProtocolSourceId(selectedTemplateProtocol.id);
    setProtocolName(selectedTemplateProtocol.title);
    setProtocolRegion(selectedTemplateProtocol.region);
    setProtocolPhaseLabel(`${phase.label} (${phase.timeframe})`);
    setProtocolObjectives(phase.objectives.join('\n'));
    setProtocolResources(phase.analgesiaAndResources.join('\n'));
    setProtocolKinesiotherapy(phase.kinesiotherapy.join('\n'));
    setProtocolPrecautions(phase.precautions.join('\n'));
    setProtocolProgression(phase.progressionCriteria.join('\n'));
    onNotify(`Protocolo "${selectedTemplateProtocol.title}" carregado para edição.`);
  };

  const handleDuplicateFromRecord = (record: PatientProtocolRecord) => {
    setEditingProtocolId(null);
    setProtocolDate(new Date().toISOString().slice(0, 10));
    setProtocolSessionNumber(nextSessionNumber);
    setProtocolSourceId(record.sourceProtocolId);
    setProtocolName(record.protocolName);
    setProtocolRegion(record.region);
    setProtocolPhaseLabel(record.phaseLabel);
    setProtocolObjectives(record.objectives);
    setProtocolResources(record.resources);
    setProtocolKinesiotherapy(record.kinesiotherapy);
    setProtocolPrecautions(record.precautions);
    setProtocolProgression(record.progressionCriteria);
    setProtocolSessionNotes('');
    onNotify(`Base da Sessão #${record.sessionNumber} copiada para o novo atendimento #${nextSessionNumber}.`);
  };

  const handleEditProtocolRecord = (record: PatientProtocolRecord) => {
    setEditingProtocolId(record.id);
    setProtocolDate(record.date);
    setProtocolSessionNumber(record.sessionNumber);
    setProtocolSourceId(record.sourceProtocolId);
    setProtocolName(record.protocolName);
    setProtocolRegion(record.region);
    setProtocolPhaseLabel(record.phaseLabel);
    setProtocolObjectives(record.objectives);
    setProtocolResources(record.resources);
    setProtocolKinesiotherapy(record.kinesiotherapy);
    setProtocolPrecautions(record.precautions);
    setProtocolProgression(record.progressionCriteria);
    setProtocolSessionNotes(record.sessionNotes);
    onNotify(`Editando protocolo da Sessão #${record.sessionNumber}.`);
  };

  const handleSaveProtocolSession = () => {
    if (!name.trim()) {
      onNotify('Selecione um paciente ou informe o nome em Dados Pessoais antes de registrar o protocolo.');
      setActiveTab('dados');
      return;
    }
    if (!protocolName.trim()) {
      onNotify('Informe o nome do protocolo ou puxe um protocolo cadastrado para editar.');
      return;
    }

    let targetId = selectedPatientId;
    if (!targetId) {
      targetId = `pac-${Date.now()}`;
      setSelectedPatientId(targetId);
      onSavePatient({
        id: targetId,
        name: name.trim(),
        birthDate,
        cpf,
        phone,
        email,
        profession,
        gender,
        address,
        insurance,
        diagnosis: physioDiagnosis || chiefComplaint || protocolName.trim(),
        createdAt: new Date().toISOString().slice(0, 10),
      });
    }

    const savedId = editingProtocolId || `pproto-${Date.now()}`;
    const record: PatientProtocolRecord = {
      id: savedId,
      patientId: targetId,
      date: protocolDate || new Date().toISOString().slice(0, 10),
      sessionNumber: Math.max(1, Number(protocolSessionNumber) || nextSessionNumber),
      sourceProtocolId: protocolSourceId,
      protocolName: protocolName.trim(),
      region: protocolRegion.trim() || 'Geral',
      phaseLabel: protocolPhaseLabel.trim() || 'Atendimento Personalizado',
      objectives: protocolObjectives.trim(),
      resources: protocolResources.trim(),
      kinesiotherapy: protocolKinesiotherapy.trim(),
      precautions: protocolPrecautions.trim(),
      progressionCriteria: protocolProgression.trim(),
      sessionNotes: protocolSessionNotes.trim(),
    };

    onSavePatientProtocol(record);
    setExpandedReportId(savedId);

    if (editingProtocolId) {
      onNotify(`Protocolo da Sessão #${record.sessionNumber} atualizado.`);
      resetProtocolEditor(nextSessionNumber);
    } else {
      onNotify(`Protocolo do atendimento #${record.sessionNumber} registrado no histórico do paciente.`);
      resetProtocolEditor(Math.max(nextSessionNumber, record.sessionNumber) + 1);
    }
  };

  const handlePrintSingleProtocol = (record: {
    protocolName: string;
    region: string;
    phaseLabel: string;
    date: string;
    sessionNumber: number;
    objectives: string;
    resources: string;
    kinesiotherapy: string;
    precautions: string;
    progressionCriteria: string;
    sessionNotes: string;
  }) => {
    const sections: { heading: string; items?: string[]; text?: string }[] = [];
    const objLines = splitLines(record.objectives);
    const resLines = splitLines(record.resources);
    const kinLines = splitLines(record.kinesiotherapy);
    const preLines = splitLines(record.precautions);
    const progLines = splitLines(record.progressionCriteria);

    if (objLines.length > 0) sections.push({ heading: 'Objetivos do Atendimento', items: objLines });
    if (resLines.length > 0)
      sections.push({ heading: 'Analgesia e Recursos Terapêuticos', items: resLines });
    if (kinLines.length > 0)
      sections.push({ heading: 'Cinesioterapia, Exercícios e Técnicas', items: kinLines });
    if (preLines.length > 0)
      sections.push({ heading: 'Precauções e Contraindicações', items: preLines });
    if (progLines.length > 0)
      sections.push({ heading: 'Critérios de Progressão', items: progLines });
    if (record.sessionNotes.trim())
      sections.push({
        heading: 'Adaptações e Observações do Atendimento',
        text: record.sessionNotes.trim(),
      });

    onPrintDocument({
      title: `Relatório de Protocolo — ${record.protocolName || 'Protocolo Personalizado'}`,
      subtitle: `Atendimento #${record.sessionNumber} · ${formatDateBr(record.date)} · ${record.region || 'Geral'} · ${record.phaseLabel || 'Fase Personalizada'}`,
      patientName: name || 'Paciente não informado',
      patientCpf: cpf,
      date: new Date().toLocaleDateString('pt-BR'),
      sections:
        sections.length > 0
          ? sections
          : [{ heading: 'Conduta', text: 'Nenhum detalhe clínico preenchido neste protocolo.' }],
    });
  };

  const handlePrintAllProtocolsReport = () => {
    const ordered = [...currentPatientProtocols].sort(
      (a, b) => a.sessionNumber - b.sessionNumber || a.date.localeCompare(b.date)
    );
    onPrintDocument({
      title: 'Relatório Consolidado de Protocolos por Atendimento',
      subtitle: `${ordered.length} atendimento(s) registrado(s) · ${physioDiagnosis || 'Acompanhamento Fisioterapêutico'}`,
      patientName: name || 'Paciente não informado',
      patientCpf: cpf,
      date: new Date().toLocaleDateString('pt-BR'),
      sections:
        ordered.length === 0
          ? [{ heading: 'Histórico', text: 'Nenhum protocolo registrado até o momento.' }]
          : ordered.map((rec) => {
              const items: string[] = [];
              if (rec.objectives) items.push(`Objetivos: ${splitLines(rec.objectives).join('; ')}`);
              if (rec.resources) items.push(`Recursos/Analgesia: ${splitLines(rec.resources).join('; ')}`);
              if (rec.kinesiotherapy)
                items.push(`Cinesioterapia/Técnicas: ${splitLines(rec.kinesiotherapy).join('; ')}`);
              if (rec.precautions)
                items.push(`Precauções: ${splitLines(rec.precautions).join('; ')}`);
              if (rec.progressionCriteria)
                items.push(`Progressão: ${splitLines(rec.progressionCriteria).join('; ')}`);
              if (rec.sessionNotes) items.push(`Observações do atendimento: ${rec.sessionNotes}`);
              return {
                heading: `Sessão #${rec.sessionNumber} (${formatDateBr(rec.date)}) — ${rec.protocolName} · ${rec.region} · ${rec.phaseLabel}`,
                items: items.length > 0 ? items : ['Sem detalhes registrados.'],
              };
            }),
    });
  };

  const handleExportPdf = () => {
    onPrintDocument({
      title: 'Ficha de Anamnese Fisioterapêutica',
      subtitle: physioDiagnosis || 'Avaliação Ortopédica Inicial',
      patientName: name || 'Paciente não informado',
      patientCpf: cpf,
      date: new Date().toLocaleDateString('pt-BR'),
      sections: [
        {
          heading: 'Dados Pessoais',
          items: [
            `Nascimento: ${birthDate || '—'} · Sexo: ${gender || '—'} · Profissão: ${profession || '—'}`,
            `Telefone: ${phone || '—'} · E-mail: ${email || '—'} · Convênio: ${insurance || '—'}`,
            `Endereço: ${address || '—'}`,
          ],
        },
        {
          heading: 'Queixa Principal e História Clínica',
          items: [
            `Queixa Principal: ${chiefComplaint || '—'}`,
            `História da Moléstia Atual (HMA): ${hma || '—'}`,
            `Antecedentes / Cirurgias: ${pastHistory || '—'}`,
            `Medicações em uso: ${medications || '—'}`,
            `Dor Atual (EVA): ${painEva}/10`,
          ],
        },
        {
          heading: 'Avaliação Física e Funcional',
          items: [
            `Inspeção: ${inspection || '—'}`,
            `Palpação: ${palpation || '—'}`,
            `Amplitude de Movimento (ADM): ${rom || '—'}`,
            `Força Muscular (0–5): ${muscleStrength || '—'}`,
            `Testes Especiais: ${specialTests || '—'}`,
            `Avaliação Funcional: ${functionalAssessment || '—'}`,
          ],
        },
        {
          heading: 'Diagnóstico Fisioterapêutico e Objetivos',
          items: [
            `Diagnóstico Cinético-Funcional: ${physioDiagnosis || '—'}`,
            `Objetivos de Tratamento: ${treatmentGoals || '—'}`,
          ],
        },
      ],
      signatureDataUrl,
      signatureLabel: name || 'Assinatura do Paciente',
    });
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Ficha de Anamnese</h1>
        <p className="text-sm text-slate-600 mt-1">
          Busque um paciente existente ou preencha uma nova ficha completa com assinatura digital.
        </p>
      </div>

      {/* Patient selector bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={patientSearch}
              onChange={(e) => setPatientSearch(e.target.value)}
              placeholder="Digite o nome do paciente para filtrar..."
              className="w-full h-10 pl-10 pr-4 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
            />
          </div>
          <select
            value={selectedPatientId}
            onChange={(e) => setSelectedPatientId(e.target.value)}
            className="sm:w-72 h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
          >
            <option value="">+ Novo paciente nesta ficha</option>
            {matchingPatients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Form Card with 4 Tabs */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="grid grid-cols-2 sm:grid-cols-4 border-b border-slate-200 bg-slate-50">
          {(
            [
              { key: 'dados', label: 'Dados Pessoais' },
              { key: 'historia', label: 'Queixa e História' },
              { key: 'fisica', label: 'Avaliação Física' },
              {
                key: 'protocolo',
                label:
                  currentPatientProtocols.length > 0
                    ? `Protocolo Clínico (${currentPatientProtocols.length})`
                    : 'Protocolo Clínico',
              },
            ] as { key: AnamnesisTabKey; label: string }[]
          ).map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`py-3.5 px-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap truncate ${
                  active
                    ? 'border-emerald-700 text-emerald-900 bg-white'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="p-6 space-y-5">
          {activeTab === 'dados' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nome Completo *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nome do paciente"
                  className="w-full h-10 px-3.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Data de Nascimento
                </label>
                <input
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">CPF</label>
                <input
                  type="text"
                  value={cpf}
                  onChange={(e) => setCpf(e.target.value)}
                  placeholder="000.000.000-00"
                  className="w-full h-10 px-3.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Telefone</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(00) 00000-0000"
                  className="w-full h-10 px-3.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">E-mail</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@exemplo.com"
                  className="w-full h-10 px-3.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Profissão</label>
                <input
                  type="text"
                  value={profession}
                  onChange={(e) => setProfession(e.target.value)}
                  placeholder="Ocupação atual"
                  className="w-full h-10 px-3.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Sexo</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:border-emerald-600"
                >
                  <option value="Feminino">Feminino</option>
                  <option value="Masculino">Masculino</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Convênio / Particular
                </label>
                <input
                  type="text"
                  value={insurance}
                  onChange={(e) => setInsurance(e.target.value)}
                  placeholder="Particular ou convênio"
                  className="w-full h-10 px-3.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Endereço</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Endereço completo"
                  className="w-full h-10 px-3.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                />
              </div>
            </div>
          )}

          {activeTab === 'historia' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Queixa Principal
                </label>
                <textarea
                  rows={2}
                  value={chiefComplaint}
                  onChange={(e) => setChiefComplaint(e.target.value)}
                  placeholder="Motivo da consulta nas palavras do paciente..."
                  className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  História da Moléstia Atual (HMA)
                </label>
                <textarea
                  rows={3}
                  value={hma}
                  onChange={(e) => setHma(e.target.value)}
                  placeholder="Início dos sintomas, mecanismo de lesão, fatores de melhora e piora..."
                  className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Antecedentes Pessoais e Cirurgias
                  </label>
                  <textarea
                    rows={3}
                    value={pastHistory}
                    onChange={(e) => setPastHistory(e.target.value)}
                    placeholder="Lesões prévias, cirurgias, comorbidades..."
                    className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Medicações em Uso / Exames Trazidos
                  </label>
                  <textarea
                    rows={3}
                    value={medications}
                    onChange={(e) => setMedications(e.target.value)}
                    placeholder="Analgésicos, anti-inflamatórios, RM, RX..."
                    className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">
                    Escala Visual Analógica de Dor (EVA)
                  </label>
                  <span className="text-sm font-bold font-mono tabular-nums text-emerald-800">
                    {painEva}/10
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={10}
                  value={painEva}
                  onChange={(e) => setPainEva(Number(e.target.value))}
                  className="w-full accent-emerald-700 cursor-pointer"
                />
              </div>
            </div>
          )}

          {activeTab === 'fisica' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Inspeção</label>
                  <textarea
                    rows={2}
                    value={inspection}
                    onChange={(e) => setInspection(e.target.value)}
                    placeholder="Postura, edema, deformidades, alinhamento..."
                    className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Palpação</label>
                  <textarea
                    rows={2}
                    value={palpation}
                    onChange={(e) => setPalpation(e.target.value)}
                    placeholder="Pontos dolorosos, espasmo, temperatura..."
                    className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    ADM (Amplitude de Movimento)
                  </label>
                  <textarea
                    rows={2}
                    value={rom}
                    onChange={(e) => setRom(e.target.value)}
                    placeholder="Flexão, extensão, rotações, goniometria..."
                    className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Força Muscular (0–5)
                  </label>
                  <textarea
                    rows={2}
                    value={muscleStrength}
                    onChange={(e) => setMuscleStrength(e.target.value)}
                    placeholder="Grupos musculares avaliados e graus 0–5..."
                    className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Testes Especiais
                  </label>
                  <textarea
                    rows={2}
                    value={specialTests}
                    onChange={(e) => setSpecialTests(e.target.value)}
                    placeholder="Testes ortopédicos realizados e resultados..."
                    className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Avaliação Funcional
                  </label>
                  <textarea
                    rows={2}
                    value={functionalAssessment}
                    onChange={(e) => setFunctionalAssessment(e.target.value)}
                    placeholder="Marcha, AVDs, escadas, atividades específicas..."
                    className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Objetivos de Tratamento
                  </label>
                  <textarea
                    rows={2}
                    value={treatmentGoals}
                    onChange={(e) => setTreatmentGoals(e.target.value)}
                    placeholder="Objetivos de curto, médio e longo prazo..."
                    className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Diagnóstico Fisioterapêutico
                  </label>
                  <textarea
                    rows={2}
                    value={physioDiagnosis}
                    onChange={(e) => setPhysioDiagnosis(e.target.value)}
                    placeholder="Diagnóstico cinético-funcional..."
                    className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="pt-2">
                <SignaturePad
                  value={signatureDataUrl}
                  onChange={setSignatureDataUrl}
                  label="Assinatura Digital do Paciente"
                />
              </div>
            </div>
          )}

          {activeTab === 'protocolo' && (
            <div className="space-y-6">
              {/* Template importer from site protocols */}
              <div className="p-4 sm:p-5 rounded-lg bg-slate-50 border border-slate-200 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900">
                      Puxar dos Protocolos Cadastrados no Site
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Escolha um protocolo e uma fase como base editável, ou preencha livremente abaixo conforme a necessidade do atendimento.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {currentPatientProtocols.length > 0 && (
                      <button
                        type="button"
                        onClick={() => handleDuplicateFromRecord(currentPatientProtocols[0])}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-medium text-slate-700 transition-colors whitespace-nowrap"
                      >
                        <Copy className="w-3.5 h-3.5 text-emerald-700" />
                        Copiar Última Sessão
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => resetProtocolEditor()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-medium text-slate-700 transition-colors whitespace-nowrap"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Novo em Branco
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Região
                    </label>
                    <select
                      value={templateRegion}
                      onChange={(e) => {
                        const nextRegion = e.target.value as AnatomicalRegion;
                        setTemplateRegion(nextRegion);
                        const firstInRegion = PATHOLOGY_PROTOCOLS.find(
                          (p) => p.region === nextRegion
                        );
                        if (firstInRegion) {
                          setTemplateProtocolId(firstInRegion.id);
                        }
                      }}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
                    >
                      {ANATOMICAL_BODY_REGIONS.map((reg) => (
                        <option key={reg} value={reg}>
                          {reg}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-4">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Protocolo Base
                    </label>
                    <select
                      value={selectedTemplateProtocol?.id || ''}
                      onChange={(e) => setTemplateProtocolId(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
                    >
                      <optgroup label={`Região — ${templateRegion}`}>
                        {protocolsForTemplateRegion.map((proto) => (
                          <option key={proto.id} value={proto.id}>
                            {proto.title}
                          </option>
                        ))}
                      </optgroup>
                      {specializedProcedureGroups.map((group) => (
                        <optgroup key={group.procedure} label={group.procedure}>
                          {group.protocols.map((proto) => (
                            <option key={proto.id} value={proto.id}>
                              {proto.title}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Fase
                    </label>
                    <select
                      value={templatePhaseKey}
                      onChange={(e) => setTemplatePhaseKey(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
                    >
                      {templatePhaseKeys.map((phaseKey) => (
                        <option key={phaseKey} value={phaseKey}>
                          {selectedTemplateProtocol?.phases[phaseKey]?.label || phaseKey}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="button"
                      onClick={handleImportSiteProtocol}
                      disabled={!selectedTemplateProtocol}
                      className="w-full h-10 inline-flex items-center justify-center gap-1.5 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Carregar
                    </button>
                  </div>
                </div>
              </div>

              {/* Editable Session Protocol Form */}
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-200">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900 tabular-nums">
                      {editingProtocolId
                        ? `Editando Protocolo — Atendimento #${protocolSessionNumber}`
                        : `Protocolo Editável — Atendimento #${protocolSessionNumber}`}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Todos os campos são editáveis. Ajuste condutas, cargas, técnicas e observações para este atendimento e registre no histórico.
                    </p>
                  </div>
                  {editingProtocolId && (
                    <button
                      type="button"
                      onClick={() => resetProtocolEditor()}
                      className="text-xs font-semibold text-slate-600 hover:text-slate-900 whitespace-nowrap"
                    >
                      Cancelar edição
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Sessão Nº
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={protocolSessionNumber}
                      onChange={(e) => setProtocolSessionNumber(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm tabular-nums focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Data do Atendimento
                    </label>
                    <input
                      type="date"
                      value={protocolDate}
                      onChange={(e) => setProtocolDate(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm tabular-nums focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                  <div className="sm:col-span-7">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nome do Protocolo *
                    </label>
                    <input
                      type="text"
                      value={protocolName}
                      onChange={(e) => setProtocolName(e.target.value)}
                      placeholder="Ex: Lombalgia Mecânica + Liberação Miofascial, ou Ventosaterapia..."
                      className="w-full h-10 px-3.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                    />
                  </div>

                  <div className="sm:col-span-6">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Região / Procedimento
                    </label>
                    <input
                      type="text"
                      list="fisioterapy-regions-list"
                      value={protocolRegion}
                      onChange={(e) => setProtocolRegion(e.target.value)}
                      placeholder="Ex: Coluna, Ombro, Auriculoterapia..."
                      className="w-full h-10 px-3.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                    />
                    <datalist id="fisioterapy-regions-list">
                      {ANATOMICAL_REGIONS.map((reg) => (
                        <option key={reg} value={reg} />
                      ))}
                    </datalist>
                  </div>
                  <div className="sm:col-span-6">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Fase / Etapa de Tratamento
                    </label>
                    <input
                      type="text"
                      value={protocolPhaseLabel}
                      onChange={(e) => setProtocolPhaseLabel(e.target.value)}
                      placeholder="Ex: Fase Aguda (0–2 semanas), Fase Subaguda, Manutenção..."
                      className="w-full h-10 px-3.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Objetivos do Atendimento
                    </label>
                    <textarea
                      rows={3}
                      value={protocolObjectives}
                      onChange={(e) => setProtocolObjectives(e.target.value)}
                      placeholder="Liste um objetivo por linha ou descreva livremente..."
                      className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Analgesia e Recursos Terapêuticos
                    </label>
                    <textarea
                      rows={3}
                      value={protocolResources}
                      onChange={(e) => setProtocolResources(e.target.value)}
                      placeholder="TENS, calor/crioterapia, ventosas, pontos auriculares, terapia manual..."
                      className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Cinesioterapia, Exercícios e Técnicas
                    </label>
                    <textarea
                      rows={4}
                      value={protocolKinesiotherapy}
                      onChange={(e) => setProtocolKinesiotherapy(e.target.value)}
                      placeholder="Exercícios, séries, repetições, cargas, mobilizações..."
                      className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Precauções e Contraindicações
                    </label>
                    <textarea
                      rows={4}
                      value={protocolPrecautions}
                      onChange={(e) => setProtocolPrecautions(e.target.value)}
                      placeholder="Limites de dor, restrições de movimento, sinais de alerta..."
                      className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Critérios de Progressão
                    </label>
                    <textarea
                      rows={3}
                      value={protocolProgression}
                      onChange={(e) => setProtocolProgression(e.target.value)}
                      placeholder="Critérios para avançar carga, amplitude ou fase..."
                      className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Adaptações e Observações deste Atendimento
                    </label>
                    <textarea
                      rows={3}
                      value={protocolSessionNotes}
                      onChange={(e) => setProtocolSessionNotes(e.target.value)}
                      placeholder="Como o paciente respondeu hoje, adaptações feitas e orientações domiciliares..."
                      className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      handlePrintSingleProtocol({
                        protocolName,
                        region: protocolRegion,
                        phaseLabel: protocolPhaseLabel,
                        date: protocolDate,
                        sessionNumber: protocolSessionNumber,
                        objectives: protocolObjectives,
                        resources: protocolResources,
                        kinesiotherapy: protocolKinesiotherapy,
                        precautions: protocolPrecautions,
                        progressionCriteria: protocolProgression,
                        sessionNotes: protocolSessionNotes,
                      })
                    }
                    disabled={!protocolName.trim()}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 disabled:opacity-40 text-xs font-semibold text-slate-800 transition-colors whitespace-nowrap"
                  >
                    <Printer className="w-3.5 h-3.5 text-emerald-700" />
                    Imprimir Protocolo Atual
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveProtocolSession}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    {editingProtocolId
                      ? 'Atualizar Atendimento'
                      : 'Registrar Atendimento no Relatório'}
                  </button>
                </div>
              </div>

              {/* Saved Protocol Reports per Appointment for this Patient */}
              <div className="pt-5 border-t border-slate-200 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900">
                      Relatórios de Protocolos Registrados — {name || 'Paciente'}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      {currentPatientProtocols.length} atendimento
                      {currentPatientProtocols.length === 1 ? '' : 's'} salvo
                      {currentPatientProtocols.length === 1 ? '' : 's'} (também visível no prontuário do paciente)
                    </p>
                  </div>
                  {currentPatientProtocols.length > 0 && (
                    <button
                      type="button"
                      onClick={handlePrintAllProtocolsReport}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 transition-colors whitespace-nowrap shrink-0"
                    >
                      <FileDown className="w-3.5 h-3.5 text-emerald-700" />
                      Exportar Relatório Completo (PDF)
                    </button>
                  )}
                </div>

                {currentPatientProtocols.length === 0 ? (
                  <div className="p-6 rounded-lg border border-dashed border-slate-200 text-center text-xs text-slate-500">
                    Nenhum protocolo registrado para este paciente ainda. Puxe um protocolo acima ou crie um personalizado e clique em &ldquo;Registrar Atendimento no Relatório&rdquo;.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 overflow-hidden">
                    {currentPatientProtocols.map((rec) => {
                      const isExpanded = expandedReportId === rec.id;
                      const detailSections: [string, string][] = [
                        ['Objetivos', rec.objectives],
                        ['Analgesia e Recursos', rec.resources],
                        ['Cinesioterapia e Técnicas', rec.kinesiotherapy],
                        ['Precauções', rec.precautions],
                        ['Critérios de Progressão', rec.progressionCriteria],
                        ['Adaptações e Observações do Atendimento', rec.sessionNotes],
                      ].filter(([, val]) => Boolean(val && val.trim())) as [string, string][];

                      return (
                        <div key={rec.id} className="bg-white">
                          <div className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <button
                              type="button"
                              onClick={() => setExpandedReportId(isExpanded ? null : rec.id)}
                              className="flex-1 text-left flex items-start gap-2.5 min-w-0"
                            >
                              {isExpanded ? (
                                <ChevronUp className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                              ) : (
                                <ChevronDown className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                              )}
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-slate-900 truncate">
                                  Sessão #{rec.sessionNumber} — {rec.protocolName}
                                </p>
                                <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                                  {formatDateBr(rec.date)} · {rec.region} · {rec.phaseLabel}
                                </p>
                              </div>
                            </button>

                            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleDuplicateFromRecord(rec)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                              >
                                <Copy className="w-3.5 h-3.5 text-emerald-700" />
                                Adaptar p/ Nova Sessão
                              </button>
                              <button
                                type="button"
                                onClick={() => handleEditProtocolRecord(rec)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                Editar
                              </button>
                              <button
                                type="button"
                                onClick={() => handlePrintSingleProtocol(rec)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                              >
                                <Printer className="w-3.5 h-3.5 text-emerald-700" />
                                PDF
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeletePatientProtocol(rec.id)}
                                aria-label={`Excluir protocolo da sessão ${rec.sessionNumber}`}
                                className="p-1.5 rounded-md border border-slate-200 text-red-600 hover:bg-red-50 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {isExpanded && (
                            <div className="px-4 pb-4 pt-2 border-t border-slate-100 bg-slate-50/50 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                              {detailSections.map(([label, content]) => (
                                <div key={label}>
                                  <span className="block font-semibold text-slate-600 mb-1">
                                    {label}
                                  </span>
                                  <p className="text-slate-800 whitespace-pre-line leading-relaxed">
                                    {content}
                                  </p>
                                </div>
                              ))}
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

          {/* Action Footer */}
          <div className="pt-5 border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {activeTab !== 'dados' && (
                <button
                  type="button"
                  onClick={() =>
                    setActiveTab(
                      activeTab === 'protocolo'
                        ? 'fisica'
                        : activeTab === 'fisica'
                          ? 'historia'
                          : 'dados'
                    )
                  }
                  className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  Etapa Anterior
                </button>
              )}
              {activeTab !== 'protocolo' && (
                <button
                  type="button"
                  onClick={() =>
                    setActiveTab(
                      activeTab === 'dados'
                        ? 'historia'
                        : activeTab === 'historia'
                          ? 'fisica'
                          : 'protocolo'
                    )
                  }
                  className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  Próxima Etapa
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {editingAnamnesisId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingAnamnesisId(null);
                    onNotify('Modo de edição cancelado. O próximo salvamento criará uma nova ficha.');
                  }}
                  className="px-3.5 py-2.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  Cancelar Edição
                </button>
              )}
              <button
                type="button"
                onClick={handleSave}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <Save className="w-4 h-4" />
                {editingAnamnesisId ? 'Atualizar Ficha Salva' : 'Salvar Ficha no Sistema'}
              </button>
              <button
                type="button"
                onClick={handleExportPdf}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <FileDown className="w-4 h-4 text-emerald-700" />
                Gerar PDF
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Persistent Archive of Saved Anamnesis Fichas for Selected Patient */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Arquivo de Fichas de Anamnese Salvas — {name || 'Paciente Selecionado'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Todas as fichas salvas ficam armazenadas permanentemente no sistema para consulta, edição, reutilização ou impressão futura.
            </p>
          </div>
          {selectedPatientId && (
            <button
              type="button"
              onClick={handleStartBlankAnamnesisForCurrentPatient}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/70 text-xs font-semibold text-emerald-900 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5 text-emerald-700" />
              Nova Ficha em Branco
            </button>
          )}
        </div>

        {currentPatientAnamneses.length === 0 ? (
          <div className="p-6 rounded-lg border border-dashed border-slate-200 text-center text-xs text-slate-500">
            Nenhuma ficha de anamnese armazenada para este paciente ainda. Preencha os dados acima e clique em &ldquo;Salvar Ficha no Sistema&rdquo; para guardar sem risco de perda.
          </div>
        ) : (
          <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 overflow-hidden">
            {currentPatientAnamneses.map((rec, index) => {
              const isExpanded = expandedAnamnesisId === rec.id;
              const isBeingEdited = editingAnamnesisId === rec.id;
              const ficheNumber = currentPatientAnamneses.length - index;

              return (
                <div
                  key={rec.id}
                  className={isBeingEdited ? 'bg-emerald-50/40' : 'bg-white'}
                >
                  <div className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setExpandedAnamnesisId(isExpanded ? null : rec.id)}
                      className="flex-1 text-left flex items-start gap-2.5 min-w-0"
                    >
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-slate-900 truncate">
                            Ficha #{ficheNumber} — {formatDateBr(rec.date)}
                          </p>
                          <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md tabular-nums">
                            EVA {rec.painEva}/10
                          </span>
                          {isBeingEdited && (
                            <span className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
                              Em edição
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5 truncate">
                          {rec.physioDiagnosis ||
                            rec.chiefComplaint ||
                            'Avaliação fisioterapêutica registrada'}
                        </p>
                      </div>
                    </button>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleLoadSavedAnamnesis(rec, 'edit')}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                      >
                        <Pencil className="w-3.5 h-3.5 text-emerald-700" />
                        Abrir / Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleLoadSavedAnamnesis(rec, 'new_copy')}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                      >
                        <Copy className="w-3.5 h-3.5 text-emerald-700" />
                        Reutilizar Base
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePrintSavedAnamnesisRecord(rec)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                      >
                        <Printer className="w-3.5 h-3.5 text-emerald-700" />
                        Imprimir / PDF
                      </button>
                      {onDeleteAnamnesis && (
                        <button
                          type="button"
                          onClick={() => onDeleteAnamnesis(rec.id)}
                          aria-label={`Excluir ficha de ${formatDateBr(rec.date)}`}
                          className="p-1.5 rounded-md border border-slate-200 bg-white text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="px-4 pb-4 pt-2 border-t border-slate-100 bg-slate-50/50 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <span className="block font-semibold text-slate-600">Queixa Principal</span>
                        <p className="text-slate-800 whitespace-pre-line">{rec.chiefComplaint || '—'}</p>
                      </div>
                      <div>
                        <span className="block font-semibold text-slate-600">
                          Diagnóstico Cinético-Funcional
                        </span>
                        <p className="text-slate-800 whitespace-pre-line">{rec.physioDiagnosis || '—'}</p>
                      </div>
                      <div>
                        <span className="block font-semibold text-slate-600">HMA</span>
                        <p className="text-slate-800 whitespace-pre-line">{rec.hma || '—'}</p>
                      </div>
                      <div>
                        <span className="block font-semibold text-slate-600">
                          Antecedentes / Medicações
                        </span>
                        <p className="text-slate-800 whitespace-pre-line">
                          {[rec.pastHistory, rec.medications].filter(Boolean).join(' · ') || '—'}
                        </p>
                      </div>
                      <div>
                        <span className="block font-semibold text-slate-600">
                          Inspeção / Palpação / ADM / Força
                        </span>
                        <p className="text-slate-800 whitespace-pre-line">
                          {[rec.inspection, rec.palpation, rec.rom, rec.muscleStrength]
                            .filter(Boolean)
                            .join(' | ') || '—'}
                        </p>
                      </div>
                      <div>
                        <span className="block font-semibold text-slate-600">
                          Testes Especiais / Objetivos
                        </span>
                        <p className="text-slate-800 whitespace-pre-line">
                          {[rec.specialTests, rec.functionalAssessment, rec.treatmentGoals]
                            .filter(Boolean)
                            .join(' | ') || '—'}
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
    </div>
  );
};
