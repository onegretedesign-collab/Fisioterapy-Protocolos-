/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { PrintDocumentModal } from './components/PrintDocumentModal';
import { Sidebar } from './components/Sidebar';
import { SearchJumpResult, TopBar } from './components/TopBar';
import { INITIAL_PATIENTS } from './data/clinicalData';
import {
  AnamnesisRecord,
  AnatomicalRegion,
  EvolutionRecord,
  NavSection,
  NdiResultRecord,
  Patient,
  PatientProtocolRecord,
  PrintableDocument,
  ProfessionalProfile,
  SignedTermRecord,
} from './types';
import { AnamnesisTabKey, AnamnesisView } from './views/AnamnesisView';
import { ClinicalConductView } from './views/ClinicalConductView';
import { ClinicalDecisionView } from './views/ClinicalDecisionView';
import { EvolutionView } from './views/EvolutionView';
import { ExercisesView } from './views/ExercisesView';
import { HomeView } from './views/HomeView';
import { NdiScaleView } from './views/NdiScaleView';
import { PatientMaterialView } from './views/PatientMaterialView';
import { PatientsView } from './views/PatientsView';
import { ProtocolsView } from './views/ProtocolsView';
import { QuickGuidesView } from './views/QuickGuidesView';
import { SocialMediaView } from './views/SocialMediaView';
import { SpecialTestsView } from './views/SpecialTestsView';
import { TermsView } from './views/TermsView';

const DEFAULT_PROFILE: ProfessionalProfile = {
  name: 'Nathalia Guimarães Nolêto',
  crefito: 'Fisioterapeuta',
  specialty: 'Fisioterapia Ortopédica e Traumatológica',
  clinicName: 'Fisioterapy — Prevenção e Tratamento da Dor',
  phone: '(11) 98800-4420',
};

const INITIAL_EVOLUTIONS: EvolutionRecord[] = [
  {
    id: 'evo-seed-1',
    patientId: 'pac-1',
    date: '2026-11-15',
    sessionNumber: 1,
    evaBefore: 7,
    evaAfter: 5,
    subjective: 'Dor lombar intensa ao permanecer sentada por mais de 20 minutos.',
    procedures: 'Termoterapia superficial (15 min), liberação miofascial paravertebral, basculação pélvica 2x10 e mobilidade Cat-Cow.',
    response: 'Redução do espasmo lombar e melhora do conforto ao levantar da maca.',
    nextPlan: 'Iniciar ativação de transverso abdominal e Dead Bug modificado.',
  },
  {
    id: 'evo-seed-2',
    patientId: 'pac-1',
    date: '2026-11-20',
    sessionNumber: 2,
    evaBefore: 5,
    evaAfter: 3,
    subjective: 'Conseguiu trabalhar 40 min com apoio lombar e fez caminhadas de 15 min.',
    procedures: 'Mobilização PA graus II–III em L4–L5, Dead Bug 3x8, Ponte glútea bipodal 3x12 e mobilidade torácica.',
    response: 'Ótima tolerância aos exercícios ativos, sem dor irradiada.',
    nextPlan: 'Progredir para Bird-Dog e ponte unilateral.',
  },
  {
    id: 'evo-seed-3',
    patientId: 'pac-1',
    date: '2026-11-26',
    sessionNumber: 3,
    evaBefore: 3,
    evaAfter: 1,
    subjective: 'Rigidez matinal mínima, dormindo sem despertares por dor.',
    procedures: 'Bird-Dog 3x10, Ponte glútea com mini-band 3x12, Hip hinge com bastão 3x10 e prancha lateral 3x25s.',
    response: 'Excelente controle lombopélvico e melhora funcional expressiva.',
    nextPlan: 'Introduzir carga leve no RDL e orientar plano domiciliar funcional.',
  },
];

function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('inicio');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Persistent clinical data
  const [professional, setProfessional] = useState<ProfessionalProfile>(() => {
    const saved = loadStorage<ProfessionalProfile>(
      'fisioterapy_profile',
      loadStorage('fisionexo_profile', DEFAULT_PROFILE)
    );
    const updated = { ...saved };
    if (updated.clinicName.includes('FisioNexo')) {
      updated.clinicName = DEFAULT_PROFILE.clinicName;
    }
    if (updated.name === 'Dra. Camila Leite') {
      updated.name = DEFAULT_PROFILE.name;
    }
    if (updated.crefito === 'CREFITO 123456-F') {
      updated.crefito = DEFAULT_PROFILE.crefito;
    }
    return updated;
  });
  const [patients, setPatients] = useState<Patient[]>(() =>
    loadStorage('fisioterapy_patients', loadStorage('fisionexo_patients', INITIAL_PATIENTS))
  );
  const [anamneses, setAnamneses] = useState<AnamnesisRecord[]>(() =>
    loadStorage('fisioterapy_anamneses', loadStorage('fisionexo_anamneses', []))
  );
  const [patientProtocols, setPatientProtocols] = useState<PatientProtocolRecord[]>(() =>
    loadStorage('fisioterapy_patient_protocols', [])
  );
  const [evolutions, setEvolutions] = useState<EvolutionRecord[]>(() =>
    loadStorage('fisioterapy_evolutions', loadStorage('fisionexo_evolutions', INITIAL_EVOLUTIONS))
  );
  const [terms, setTerms] = useState<SignedTermRecord[]>(() =>
    loadStorage('fisioterapy_terms', loadStorage('fisionexo_terms', []))
  );
  const [ndiResults, setNdiResults] = useState<NdiResultRecord[]>(() =>
    loadStorage('fisioterapy_ndi', loadStorage('fisionexo_ndi', []))
  );

  // Cross-module navigation state
  const [protocolRegion, setProtocolRegion] = useState<AnatomicalRegion>('Coluna');
  const [highlightedProtocolId, setHighlightedProtocolId] = useState<string | null>(null);
  const [highlightedGuideId, setHighlightedGuideId] = useState<string | null>(null);
  const [highlightedExerciseId, setHighlightedExerciseId] = useState<string | null>(null);
  const [highlightedTestId, setHighlightedTestId] = useState<string | null>(null);
  const [preselectedPatientId, setPreselectedPatientId] = useState<string | null>(null);
  const [preselectedAnamnesisTab, setPreselectedAnamnesisTab] = useState<AnamnesisTabKey | null>(
    null
  );

  // Modals & Toast
  const [printDocument, setPrintDocument] = useState<PrintableDocument | null>(null);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [profileDraft, setProfileDraft] = useState<ProfessionalProfile>(professional);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('fisioterapy_profile', JSON.stringify(professional));
  }, [professional]);

  useEffect(() => {
    localStorage.setItem('fisioterapy_patients', JSON.stringify(patients));
  }, [patients]);

  useEffect(() => {
    localStorage.setItem('fisioterapy_anamneses', JSON.stringify(anamneses));
  }, [anamneses]);

  useEffect(() => {
    localStorage.setItem('fisioterapy_patient_protocols', JSON.stringify(patientProtocols));
  }, [patientProtocols]);

  useEffect(() => {
    localStorage.setItem('fisioterapy_evolutions', JSON.stringify(evolutions));
  }, [evolutions]);

  useEffect(() => {
    localStorage.setItem('fisioterapy_terms', JSON.stringify(terms));
  }, [terms]);

  useEffect(() => {
    localStorage.setItem('fisioterapy_ndi', JSON.stringify(ndiResults));
  }, [ndiResults]);

  const notify = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleSavePatient = (patient: Patient) => {
    setPatients((prev) => {
      const exists = prev.some((p) => p.id === patient.id);
      if (exists) return prev.map((p) => (p.id === patient.id ? patient : p));
      return [patient, ...prev];
    });
  };

  const handleDeletePatient = (id: string) => {
    setPatients((prev) => prev.filter((p) => p.id !== id));
  };

  const handleSaveAnamnesis = (record: AnamnesisRecord) => {
    setAnamneses((prev) => [record, ...prev]);
  };

  const handleSavePatientProtocol = (record: PatientProtocolRecord) => {
    setPatientProtocols((prev) => {
      const exists = prev.some((r) => r.id === record.id);
      if (exists) return prev.map((r) => (r.id === record.id ? record : r));
      return [record, ...prev];
    });
  };

  const handleDeletePatientProtocol = (id: string) => {
    setPatientProtocols((prev) => prev.filter((r) => r.id !== id));
    notify('Relatório de protocolo removido.');
  };

  const handleAddEvolution = (record: EvolutionRecord) => {
    setEvolutions((prev) => [...prev, record]);
  };

  const handleDeleteEvolution = (id: string) => {
    setEvolutions((prev) => prev.filter((e) => e.id !== id));
    notify('Registro de evolução removido.');
  };

  const handleSaveTerm = (record: SignedTermRecord) => {
    setTerms((prev) => [record, ...prev]);
  };

  const handleSaveNdiResult = (record: NdiResultRecord) => {
    setNdiResults((prev) => [record, ...prev]);
  };

  const handleJumpToRegion = (region: AnatomicalRegion) => {
    setProtocolRegion(region);
    setHighlightedProtocolId(null);
    setActiveSection('protocolos');
  };

  const handleOpenModuleWithPatient = (
    section: NavSection,
    patientId: string,
    anamnesisTab?: AnamnesisTabKey
  ) => {
    setPreselectedPatientId(patientId);
    setPreselectedAnamnesisTab(anamnesisTab ?? null);
    setActiveSection(section);
  };

  const handleJumpToSearchResult = (result: SearchJumpResult) => {
    setHighlightedProtocolId(null);
    setHighlightedGuideId(null);
    setHighlightedExerciseId(null);
    setHighlightedTestId(null);

    if (result.section === 'protocolos') {
      if (result.region) setProtocolRegion(result.region as AnatomicalRegion);
      setHighlightedProtocolId(result.id);
    } else if (result.section === 'guias') {
      setHighlightedGuideId(result.id);
    } else if (result.section === 'exercicios') {
      if (result.region) setProtocolRegion(result.region as AnatomicalRegion);
      setHighlightedExerciseId(result.id);
    } else if (result.section === 'testes') {
      setHighlightedTestId(result.id);
    }
    setActiveSection(result.section);
  };

  const openProfileEditor = () => {
    setProfileDraft(professional);
    setProfileModalOpen(true);
  };

  const saveProfileModal = (e: React.FormEvent) => {
    e.preventDefault();
    setProfessional(profileDraft);
    setProfileModalOpen(false);
    notify('Perfil profissional atualizado.');
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <div className="no-print flex flex-1 min-w-0">
        <Sidebar
          activeSection={activeSection}
          onSelect={(sec) => {
            setPreselectedAnamnesisTab(null);
            setActiveSection(sec);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          professional={professional}
          onEditProfile={openProfileEditor}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          patientCount={patients.length}
        />

        <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          activeSection={activeSection}
          patients={patients}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onJumpToResult={handleJumpToSearchResult}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {activeSection === 'inicio' && (
            <HomeView
              patients={patients}
              evolutionCount={evolutions.length}
              anamnesisCount={anamneses.length}
              onNavigate={setActiveSection}
              onJumpToRegion={handleJumpToRegion}
            />
          )}

          {activeSection === 'pacientes' && (
            <PatientsView
              patients={patients}
              anamneses={anamneses}
              patientProtocols={patientProtocols}
              evolutions={evolutions}
              terms={terms}
              ndiResults={ndiResults}
              onSavePatient={handleSavePatient}
              onDeletePatient={handleDeletePatient}
              onDeletePatientProtocol={handleDeletePatientProtocol}
              onOpenModuleWithPatient={handleOpenModuleWithPatient}
              onPrintDocument={setPrintDocument}
              onNotify={notify}
            />
          )}

          {activeSection === 'protocolos' && (
            <ProtocolsView
              initialRegion={protocolRegion}
              highlightedProtocolId={highlightedProtocolId}
              onPrintDocument={setPrintDocument}
            />
          )}

          {activeSection === 'conduta' && (
            <ClinicalConductView onPrintDocument={setPrintDocument} />
          )}

          {activeSection === 'guias' && (
            <QuickGuidesView
              highlightedGuideId={highlightedGuideId}
              onPrintDocument={setPrintDocument}
            />
          )}

          {activeSection === 'decisao' && (
            <ClinicalDecisionView
              patients={patients}
              onPrintDocument={setPrintDocument}
            />
          )}

          {activeSection === 'exercicios' && (
            <ExercisesView
              patients={patients}
              initialRegion={protocolRegion}
              highlightedExerciseId={highlightedExerciseId}
              onPrintDocument={setPrintDocument}
              onNotify={notify}
            />
          )}

          {activeSection === 'testes' && (
            <SpecialTestsView highlightedTestId={highlightedTestId} />
          )}

          {activeSection === 'ndi' && (
            <NdiScaleView
              patients={patients}
              ndiResults={ndiResults}
              onSaveNdiResult={handleSaveNdiResult}
              onPrintDocument={setPrintDocument}
              onNotify={notify}
            />
          )}

          {activeSection === 'anamnese' && (
            <AnamnesisView
              patients={patients}
              anamneses={anamneses}
              patientProtocols={patientProtocols}
              preselectedPatientId={preselectedPatientId}
              initialTab={preselectedAnamnesisTab}
              onSaveAnamnesis={handleSaveAnamnesis}
              onSavePatient={handleSavePatient}
              onSavePatientProtocol={handleSavePatientProtocol}
              onDeletePatientProtocol={handleDeletePatientProtocol}
              onPrintDocument={setPrintDocument}
              onNotify={notify}
            />
          )}

          {activeSection === 'evolucao' && (
            <EvolutionView
              patients={patients}
              evolutions={evolutions}
              preselectedPatientId={preselectedPatientId}
              onAddEvolution={handleAddEvolution}
              onDeleteEvolution={handleDeleteEvolution}
              onPrintDocument={setPrintDocument}
              onNotify={notify}
            />
          )}

          {activeSection === 'termos' && (
            <TermsView
              patients={patients}
              professional={professional}
              onUpdateProfessional={setProfessional}
              terms={terms}
              preselectedPatientId={preselectedPatientId}
              onSaveTerm={handleSaveTerm}
              onPrintDocument={setPrintDocument}
              onNotify={notify}
            />
          )}

          {activeSection === 'materiais' && (
            <PatientMaterialView
              patients={patients}
              onPrintDocument={setPrintDocument}
              onNotify={notify}
            />
          )}

          {activeSection === 'redes' && <SocialMediaView onNotify={notify} />}
        </main>
        </div>
      </div>

      {/* Printable PDF Preview Modal */}
      <PrintDocumentModal
        documentData={printDocument}
        professional={professional}
        onClose={() => setPrintDocument(null)}
        onNotify={notify}
      />

      {/* Professional Profile Modal */}
      {profileModalOpen && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 bg-slate-50 border-b border-slate-200">
              <h2 className="text-base font-semibold text-slate-900">Dados do Fisioterapeuta</h2>
              <button
                type="button"
                onClick={() => setProfileModalOpen(false)}
                className="p-1 text-slate-500 hover:text-slate-900 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={saveProfileModal} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nome Completo
                </label>
                <input
                  required
                  type="text"
                  value={profileDraft.name}
                  onChange={(e) => setProfileDraft({ ...profileDraft, name: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">CREFITO</label>
                <input
                  required
                  type="text"
                  value={profileDraft.crefito}
                  onChange={(e) => setProfileDraft({ ...profileDraft, crefito: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono focus:outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Especialidade
                </label>
                <input
                  type="text"
                  value={profileDraft.specialty}
                  onChange={(e) =>
                    setProfileDraft({ ...profileDraft, specialty: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nome da Clínica / Cabeçalho PDF
                </label>
                <input
                  type="text"
                  value={profileDraft.clinicName}
                  onChange={(e) =>
                    setProfileDraft({ ...profileDraft, clinicName: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Telefone / Contato
                </label>
                <input
                  type="text"
                  value={profileDraft.phone}
                  onChange={(e) => setProfileDraft({ ...profileDraft, phone: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setProfileModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
                >
                  Salvar Perfil
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          className="no-print fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-slate-900 text-white text-sm shadow-xl border border-slate-700"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
