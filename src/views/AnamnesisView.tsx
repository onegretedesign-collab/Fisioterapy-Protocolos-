import React, { useEffect, useState } from 'react';
import { FileDown, Save, Search } from 'lucide-react';
import { SignaturePad } from '../components/SignaturePad';
import { AnamnesisRecord, Patient, PrintableDocument } from '../types';

interface AnamnesisViewProps {
  patients: Patient[];
  anamneses: AnamnesisRecord[];
  preselectedPatientId?: string | null;
  onSaveAnamnesis: (record: AnamnesisRecord) => void;
  onSavePatient: (patient: Patient) => void;
  onPrintDocument: (doc: PrintableDocument) => void;
  onNotify: (msg: string) => void;
}

type TabKey = 'dados' | 'historia' | 'fisica';

export const AnamnesisView: React.FC<AnamnesisViewProps> = ({
  patients,
  anamneses,
  preselectedPatientId,
  onSaveAnamnesis,
  onSavePatient,
  onPrintDocument,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<TabKey>('dados');
  const [patientSearch, setPatientSearch] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState<string>(
    preselectedPatientId || patients[0]?.id || ''
  );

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

  useEffect(() => {
    if (preselectedPatientId) {
      setSelectedPatientId(preselectedPatientId);
    }
  }, [preselectedPatientId]);

  useEffect(() => {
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

      const latest = anamneses.find((a) => a.patientId === pat.id);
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

    onSaveAnamnesis({
      id: `ana-${Date.now()}`,
      patientId: targetId,
      date: new Date().toISOString().slice(0, 10),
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

    onNotify('Ficha de Anamnese salva com sucesso.');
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

      {/* Form Card with 3 Tabs */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="grid grid-cols-3 border-b border-slate-200 bg-slate-50">
          {(
            [
              { key: 'dados', label: 'Dados Pessoais' },
              { key: 'historia', label: 'Queixa e História' },
              { key: 'fisica', label: 'Avaliação Física' },
            ] as { key: TabKey; label: string }[]
          ).map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`py-3.5 px-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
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

          {/* Action Footer */}
          <div className="pt-5 border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {activeTab !== 'dados' && (
                <button
                  type="button"
                  onClick={() => setActiveTab(activeTab === 'fisica' ? 'historia' : 'dados')}
                  className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Etapa Anterior
                </button>
              )}
              {activeTab !== 'fisica' && (
                <button
                  type="button"
                  onClick={() => setActiveTab(activeTab === 'dados' ? 'historia' : 'fisica')}
                  className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Próxima Etapa
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleSave}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <Save className="w-4 h-4" />
                Salvar Ficha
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
    </div>
  );
};
