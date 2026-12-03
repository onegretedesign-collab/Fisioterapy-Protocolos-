/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  CheckCircle2,
  Cloud,
  Database,
  Download,
  LogOut,
  Upload,
  X,
} from 'lucide-react';
import { PatientAccessGate, PatientAccessModal } from './components/PatientAccessGate';
import { PrintDocumentModal } from './components/PrintDocumentModal';
import { Sidebar } from './components/Sidebar';
import { SearchJumpResult, TopBar } from './components/TopBar';
import { INITIAL_PATIENTS } from './data/clinicalData';
import {
  auth,
  ensureAuthPersistence,
  googleProvider,
  reconnectFirestoreNetwork,
} from './firebase';
import {
  deleteAnamnesisDoc,
  deleteEvolutionDoc,
  deletePatientDoc,
  deletePatientProtocolDoc,
  migrateLocalDataToCloudIfEmpty,
  sanitizeDocId,
  saveAnamnesisDoc,
  saveClinicProfile,
  saveEvolutionDoc,
  saveNdiResultDoc,
  savePatientDoc,
  savePatientProtocolDoc,
  saveSignedTermDoc,
  subscribeClinicData,
} from './services/firestoreService';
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
import { sanitizeSignatureDataUrl } from './utils/sanitize';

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

function mergeArrayById<T extends { id: string }>(localItems: T[], incomingItems: T[]): T[] {
  const map = new Map<string, T>();
  for (const item of localItems) {
    if (item && typeof item.id === 'string' && item.id) {
      map.set(item.id, item);
    }
  }
  for (const item of incomingItems) {
    if (item && typeof item.id === 'string' && item.id) {
      map.set(item.id, item);
    }
  }
  return Array.from(map.values());
}

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('inicio');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Server-verified Patient Access Session (held strictly in React memory)
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [accessNeedsSetup, setAccessNeedsSetup] = useState<boolean>(false);
  const [accessStatusLoading, setAccessStatusLoading] = useState<boolean>(true);
  const [unlockModalOpen, setUnlockModalOpen] = useState<boolean>(false);
  const patientAccessUnlocked = Boolean(accessToken);

  // Persistent Server Archive & Firebase Cloud Database state
  const [cloudUser, setCloudUser] = useState<User | null>(null);
  const [cloudAuthReady, setCloudAuthReady] = useState<boolean>(false);
  const [cloudConnecting, setCloudConnecting] = useState<boolean>(false);
  const [serverArchiveSyncedAt, setServerArchiveSyncedAt] = useState<string | null>(null);
  const [serverHydrated, setServerHydrated] = useState<boolean>(false);
  const backupFileInputRef = useRef<HTMLInputElement | null>(null);
  const pendingPatientSavesRef = useRef<Map<string, Promise<void>>>(new Map());

  // Persistent clinical data (synced with Firestore when cloudUser is connected, localStorage fallback)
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

  // Latest local state snapshot ref for one-time cloud migration
  const latestLocalRef = useRef({
    profile: professional,
    patients,
    anamneses,
    patientProtocols,
    evolutions,
    terms,
    ndiResults,
  });
  useEffect(() => {
    latestLocalRef.current = {
      profile: professional,
      patients,
      anamneses,
      patientProtocols,
      evolutions,
      terms,
      ndiResults,
    };
  }, [professional, patients, anamneses, patientProtocols, evolutions, terms, ndiResults]);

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

  const notify = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(timer);
  }, [toast]);

  // Local cache sync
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

  // Check server-side patient access configuration status on mount
  const fetchAccessStatus = useCallback(async () => {
    setAccessStatusLoading(true);
    try {
      const res = await fetch('/api/patient-access/status');
      if (res.ok) {
        const data = (await res.json()) as { needsSetup?: boolean };
        setAccessNeedsSetup(Boolean(data.needsSetup));
      }
    } catch {
      // Keep default login screen if status request fails temporarily
    } finally {
      setAccessStatusLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchAccessStatus();
  }, [fetchAccessStatus]);

  const handlePatientAccessLogin = async (
    login: string,
    password: string
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/patient-access/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login, password }),
      });
      const data = (await res.json()) as {
        token?: string;
        error?: string;
        needsSetup?: boolean;
      };
      if (!res.ok || !data.token) {
        if (data.needsSetup) {
          setAccessNeedsSetup(true);
        }
        return { ok: false, error: data.error || 'Login ou senha incorretos.' };
      }
      setAccessToken(data.token);
      setAccessNeedsSetup(false);
      notify('Acesso aos dados dos pacientes liberado.');
      return { ok: true };
    } catch {
      return { ok: false, error: 'Erro ao conectar com o servidor de autenticação.' };
    }
  };

  const handlePatientAccessSetup = async (
    login: string,
    password: string
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/patient-access/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login, password }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        if (res.status === 409) {
          setAccessNeedsSetup(false);
        }
        return { ok: false, error: data.error || 'Não foi possível salvar a senha de acesso.' };
      }
      setAccessToken(data.token);
      setAccessNeedsSetup(false);
      notify('Login e senha salvos. Acesso aos dados dos pacientes liberado.');
      return { ok: true };
    } catch {
      return { ok: false, error: 'Erro ao conectar com o servidor de autenticação.' };
    }
  };

  const handleLockPatients = async () => {
    const tokenToRevoke = accessToken;
    setAccessToken(null);
    setPrintDocument(null);
    if (tokenToRevoke) {
      try {
        await fetch('/api/patient-access/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${tokenToRevoke}` },
        });
      } catch {
        // Ignore network errors on logout
      }
    }
    notify('Acesso aos dados dos pacientes bloqueado.');
  };

  // Hydrate & merge from persistent server archive once patient access is unlocked
  useEffect(() => {
    if (!accessToken) {
      setServerHydrated(false);
      return;
    }

    let cancelled = false;
    const loadServerArchive = async () => {
      try {
        const res = await fetch('/api/patient-records', {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (!res.ok || cancelled) {
          setServerHydrated(true);
          return;
        }
        const data = (await res.json()) as {
          hasArchive?: boolean;
          archive?: {
            updatedAt?: string;
            profile?: ProfessionalProfile | null;
            patients?: Patient[];
            anamneses?: AnamnesisRecord[];
            patientProtocols?: PatientProtocolRecord[];
            evolutions?: EvolutionRecord[];
            terms?: SignedTermRecord[];
            ndiResults?: NdiResultRecord[];
          } | null;
        };

        if (cancelled) return;

        if (data.hasArchive && data.archive) {
          const arc = data.archive;
          if (Array.isArray(arc.patients) && arc.patients.length > 0) {
            setPatients((prev) => mergeArrayById(prev, arc.patients!));
          }
          if (Array.isArray(arc.anamneses) && arc.anamneses.length > 0) {
            setAnamneses((prev) => mergeArrayById(prev, arc.anamneses!));
          }
          if (Array.isArray(arc.patientProtocols) && arc.patientProtocols.length > 0) {
            setPatientProtocols((prev) => mergeArrayById(prev, arc.patientProtocols!));
          }
          if (Array.isArray(arc.evolutions) && arc.evolutions.length > 0) {
            setEvolutions((prev) => mergeArrayById(prev, arc.evolutions!));
          }
          if (Array.isArray(arc.terms) && arc.terms.length > 0) {
            setTerms((prev) => mergeArrayById(prev, arc.terms!));
          }
          if (Array.isArray(arc.ndiResults) && arc.ndiResults.length > 0) {
            setNdiResults((prev) => mergeArrayById(prev, arc.ndiResults!));
          }
          if (arc.updatedAt) {
            setServerArchiveSyncedAt(arc.updatedAt);
          }
        }
      } catch {
        // Keep local data if server archive check fails
      } finally {
        if (!cancelled) {
          setServerHydrated(true);
        }
      }
    };

    void loadServerArchive();

    return () => {
      cancelled = true;
    };
  }, [accessToken]);

  // Auto-save every clinical change to the persistent server archive when unlocked
  useEffect(() => {
    if (!accessToken || !serverHydrated) return;

    const timer = setTimeout(async () => {
      try {
        const res = await fetch('/api/patient-records', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            mode: 'replace',
            profile: professional,
            patients,
            anamneses,
            patientProtocols,
            evolutions,
            terms,
            ndiResults,
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as { updatedAt?: string };
          if (data.updatedAt) {
            setServerArchiveSyncedAt(data.updatedAt);
          }
        }
      } catch {
        // LocalStorage & Firebase remain active even if offline
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [
    accessToken,
    serverHydrated,
    professional,
    patients,
    anamneses,
    patientProtocols,
    evolutions,
    terms,
    ndiResults,
  ]);

  // Firebase Auth persistent session listener (restores Google connection automatically on every visit)
  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | null = null;

    const initAuth = async () => {
      await ensureAuthPersistence();
      if (!active) return;
      unsubscribe = onAuthStateChanged(auth, (user) => {
        let alreadyReset = false;
        try {
          alreadyReset = localStorage.getItem('fisioterapy_cloud_reset_v1') === '1';
        } catch {
          alreadyReset = true;
        }

        if (!alreadyReset) {
          try {
            localStorage.setItem('fisioterapy_cloud_reset_v1', '1');
            localStorage.removeItem('fisioterapy_linked_google_email');
          } catch {
            // Ignore storage quota errors
          }
          if (user) {
            void signOut(auth).catch(() => {
              // Ignore sign-out errors
            });
            setCloudUser(null);
            setCloudAuthReady(true);
            notify('Conta Google anterior desconectada. Conecte o novo e-mail quando desejar.');
            return;
          }
        }

        setCloudUser(user);
        setCloudAuthReady(true);
        if (user?.email) {
          try {
            localStorage.setItem('fisioterapy_linked_google_email', user.email);
          } catch {
            // Ignore storage quota errors
          }
        }
      });
    };

    void initAuth();

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [notify]);

  // Keep Google Firebase session and Firestore network alive continuously (even after idle/sleep/offline)
  useEffect(() => {
    if (!cloudUser) return;

    const keepConnectionAlive = () => {
      void reconnectFirestoreNetwork();
      void cloudUser.getIdToken(true).catch(() => {
        // SDK automatically retries token refresh on next network event
      });
    };

    const intervalId = window.setInterval(keepConnectionAlive, 40 * 60 * 1000);
    const handleOnline = () => keepConnectionAlive();
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        keepConnectionAlive();
      }
    };

    window.addEventListener('online', handleOnline);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('online', handleOnline);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [cloudUser]);

  // Firestore real-time synchronization when authenticated with verified Google account
  useEffect(() => {
    if (!cloudAuthReady || !cloudUser || !cloudUser.emailVerified) return;

    let cancelled = false;
    let unsubCloud: (() => void) | null = null;

    const initCloud = async () => {
      try {
        await cloudUser.getIdToken();
        await reconnectFirestoreNetwork();
        if (cancelled) return;

        try {
          const migrated = await migrateLocalDataToCloudIfEmpty(
            cloudUser.uid,
            latestLocalRef.current
          );
          if (!cancelled && migrated) {
            notify('Fichas e dados dos pacientes sincronizados com o banco de dados na nuvem.');
          }
        } catch (migErr) {
          console.error('Firestore initial merge warning:', migErr);
        }

        if (cancelled) return;

        unsubCloud = subscribeClinicData(cloudUser.uid, {
          onProfile: (prof) => setProfessional(prof),
          onPatients: (items) =>
            setPatients((prev) => (items.length > 0 ? mergeArrayById(prev, items) : prev)),
          onAnamneses: (items) =>
            setAnamneses((prev) => (items.length > 0 ? mergeArrayById(prev, items) : prev)),
          onPatientProtocols: (items) =>
            setPatientProtocols((prev) => (items.length > 0 ? mergeArrayById(prev, items) : prev)),
          onEvolutions: (items) =>
            setEvolutions((prev) => (items.length > 0 ? mergeArrayById(prev, items) : prev)),
          onTerms: (items) =>
            setTerms((prev) => (items.length > 0 ? mergeArrayById(prev, items) : prev)),
          onNdiResults: (items) =>
            setNdiResults((prev) => (items.length > 0 ? mergeArrayById(prev, items) : prev)),
          onError: (err) => {
            console.error('Firestore listener error:', err);
          },
        });
      } catch (err) {
        console.error('Firestore cloud initialization error:', err);
        if (!cancelled) {
          notify('Reconectando ao banco na nuvem... Seus dados locais continuam salvos.');
        }
      }
    };

    void initCloud();

    return () => {
      cancelled = true;
      unsubCloud?.();
    };
  }, [cloudAuthReady, cloudUser, notify]);

  const handleConnectCloud = async () => {
    setCloudConnecting(true);
    try {
      await ensureAuthPersistence();
      const result = await signInWithPopup(auth, googleProvider);
      await reconnectFirestoreNetwork();
      if (result.user?.email) {
        try {
          localStorage.setItem('fisioterapy_linked_google_email', result.user.email);
        } catch {
          // Ignore storage errors
        }
      }
      notify('Conta Google conectada permanentemente ao banco de dados.');
    } catch {
      notify('Login na nuvem cancelado ou bloqueado pelo navegador.');
    } finally {
      setCloudConnecting(false);
    }
  };

  const handleDisconnectCloud = async () => {
    try {
      await signOut(auth);
      try {
        localStorage.removeItem('fisioterapy_linked_google_email');
      } catch {
        // Ignore storage errors
      }
      setCloudUser(null);
      notify('E-mail desconectado do banco de dados. Agora você pode conectar uma nova conta Google.');
    } catch {
      notify('Erro ao desconectar conta Google.');
    }
  };

  const activeCloudUid = cloudUser && cloudUser.emailVerified ? cloudUser.uid : null;

  // Clinical CRUD handlers (persist to Firestore when connected + local state)
  const handleSavePatient = (patient: Patient) => {
    const safeId = sanitizeDocId(patient.id, 'pac');
    const normalized: Patient = { ...patient, id: safeId };
    const exists = patients.some((p) => p.id === safeId);

    setPatients((prev) => {
      const has = prev.some((p) => p.id === safeId);
      if (has) return prev.map((p) => (p.id === safeId ? normalized : p));
      return [normalized, ...prev];
    });

    if (activeCloudUid) {
      const writePromise = savePatientDoc(activeCloudUid, normalized, exists)
        .catch(() => {
          notify('Erro ao salvar paciente no banco de dados na nuvem.');
        })
        .finally(() => {
          if (pendingPatientSavesRef.current.get(safeId) === writePromise) {
            pendingPatientSavesRef.current.delete(safeId);
          }
        });
      pendingPatientSavesRef.current.set(safeId, writePromise);
    }
  };

  const handleDeletePatient = (id: string) => {
    setPatients((prev) => prev.filter((p) => p.id !== id));
    if (activeCloudUid) {
      void deletePatientDoc(activeCloudUid, id).catch(() => {
        notify('Erro ao remover paciente no banco de dados na nuvem.');
      });
    }
  };

  const handleSaveAnamnesis = (record: AnamnesisRecord) => {
    const safeId = sanitizeDocId(record.id, 'ana');
    const safePatientId = sanitizeDocId(record.patientId, 'pac');
    const normalized: AnamnesisRecord = {
      ...record,
      id: safeId,
      patientId: safePatientId,
    };
    const exists = anamneses.some((a) => a.id === safeId);

    setAnamneses((prev) => {
      const has = prev.some((a) => a.id === safeId);
      if (has) return prev.map((a) => (a.id === safeId ? normalized : a));
      return [normalized, ...prev];
    });

    if (activeCloudUid) {
      const pendingParent = pendingPatientSavesRef.current.get(safePatientId);
      const runSave = async () => {
        if (pendingParent) await pendingParent;
        await saveAnamnesisDoc(activeCloudUid, normalized, exists);
      };
      void runSave().catch(() => {
        notify('Erro ao salvar anamnese no banco de dados na nuvem.');
      });
    }
  };

  const handleDeleteAnamnesis = (id: string) => {
    setAnamneses((prev) => prev.filter((a) => a.id !== id));
    notify('Ficha de anamnese removida.');
    if (activeCloudUid) {
      void deleteAnamnesisDoc(activeCloudUid, id).catch(() => {
        notify('Erro ao remover ficha no banco na nuvem.');
      });
    }
  };

  const handleExportFullBackup = () => {
    const payload = {
      app: 'Fisioterapy — Prevenção e Tratamento da Dor',
      version: 1,
      exportedAt: new Date().toISOString(),
      profile: professional,
      patients,
      anamneses,
      patientProtocols,
      evolutions,
      terms,
      ndiResults,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `backup-fichas-pacientes-fisioterapy-${dateStamp}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    notify('Cópia de segurança de todas as fichas exportada com sucesso.');
  };

  const handleImportFullBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}')) as {
          profile?: ProfessionalProfile;
          patients?: Patient[];
          anamneses?: AnamnesisRecord[];
          patientProtocols?: PatientProtocolRecord[];
          evolutions?: EvolutionRecord[];
          terms?: SignedTermRecord[];
          ndiResults?: NdiResultRecord[];
        };

        const importedPatients = Array.isArray(parsed.patients) ? parsed.patients : [];
        const importedAnamneses = Array.isArray(parsed.anamneses)
          ? parsed.anamneses.map((a) => ({
              ...a,
              signatureDataUrl: sanitizeSignatureDataUrl(a?.signatureDataUrl),
            }))
          : [];
        const importedProtocols = Array.isArray(parsed.patientProtocols)
          ? parsed.patientProtocols
          : [];
        const importedEvolutions = Array.isArray(parsed.evolutions) ? parsed.evolutions : [];
        const importedTerms = Array.isArray(parsed.terms)
          ? parsed.terms.map((t) => ({
              ...t,
              signatureDataUrl: sanitizeSignatureDataUrl(t?.signatureDataUrl),
            }))
          : [];
        const importedNdi = Array.isArray(parsed.ndiResults) ? parsed.ndiResults : [];

        if (
          importedPatients.length === 0 &&
          importedAnamneses.length === 0 &&
          importedProtocols.length === 0 &&
          importedEvolutions.length === 0
        ) {
          notify('O arquivo selecionado não contém fichas de pacientes válidas.');
          return;
        }

        const nextPatients = mergeArrayById(patients, importedPatients);
        const nextAnamneses = mergeArrayById(anamneses, importedAnamneses);
        const nextProtocols = mergeArrayById(patientProtocols, importedProtocols);
        const nextEvolutions = mergeArrayById(evolutions, importedEvolutions);
        const nextTerms = mergeArrayById(terms, importedTerms);
        const nextNdi = mergeArrayById(ndiResults, importedNdi);

        setPatients(nextPatients);
        setAnamneses(nextAnamneses);
        setPatientProtocols(nextProtocols);
        setEvolutions(nextEvolutions);
        setTerms(nextTerms);
        setNdiResults(nextNdi);

        if (activeCloudUid) {
          void migrateLocalDataToCloudIfEmpty(activeCloudUid, {
            profile: professional,
            patients: nextPatients,
            anamneses: nextAnamneses,
            patientProtocols: nextProtocols,
            evolutions: nextEvolutions,
            terms: nextTerms,
            ndiResults: nextNdi,
          });
        }

        notify(
          `Backup restaurado: ${nextPatients.length} pacientes e ${nextAnamneses.length} fichas de anamnese armazenadas.`
        );
      } catch {
        notify('Não foi possível ler o arquivo de backup JSON.');
      }
    };
    reader.readAsText(file);
  };

  const handleSavePatientProtocol = (record: PatientProtocolRecord) => {
    const safeId = sanitizeDocId(record.id, 'pproto');
    const safePatientId = sanitizeDocId(record.patientId, 'pac');
    const normalized: PatientProtocolRecord = {
      ...record,
      id: safeId,
      patientId: safePatientId,
    };
    const exists = patientProtocols.some((r) => r.id === safeId);

    setPatientProtocols((prev) => {
      const has = prev.some((r) => r.id === safeId);
      if (has) return prev.map((r) => (r.id === safeId ? normalized : r));
      return [normalized, ...prev];
    });

    if (activeCloudUid) {
      const pendingParent = pendingPatientSavesRef.current.get(safePatientId);
      const runSave = async () => {
        if (pendingParent) await pendingParent;
        await savePatientProtocolDoc(activeCloudUid, normalized, exists);
      };
      void runSave().catch(() => {
        notify('Erro ao salvar protocolo clínico no banco na nuvem.');
      });
    }
  };

  const handleDeletePatientProtocol = (id: string) => {
    setPatientProtocols((prev) => prev.filter((r) => r.id !== id));
    notify('Relatório de protocolo removido.');
    if (activeCloudUid) {
      void deletePatientProtocolDoc(activeCloudUid, id).catch(() => {
        notify('Erro ao remover protocolo no banco na nuvem.');
      });
    }
  };

  const handleAddEvolution = (record: EvolutionRecord) => {
    const safePatientId = sanitizeDocId(record.patientId, 'pac');
    const normalized: EvolutionRecord = {
      ...record,
      id: sanitizeDocId(record.id, 'evo'),
      patientId: safePatientId,
    };
    setEvolutions((prev) => [...prev, normalized]);
    if (activeCloudUid) {
      const pendingParent = pendingPatientSavesRef.current.get(safePatientId);
      const runSave = async () => {
        if (pendingParent) await pendingParent;
        await saveEvolutionDoc(activeCloudUid, normalized);
      };
      void runSave().catch(() => {
        notify('Erro ao salvar evolução no banco de dados na nuvem.');
      });
    }
  };

  const handleDeleteEvolution = (id: string) => {
    setEvolutions((prev) => prev.filter((e) => e.id !== id));
    notify('Registro de evolução removido.');
    if (activeCloudUid) {
      void deleteEvolutionDoc(activeCloudUid, id).catch(() => {
        notify('Erro ao remover evolução no banco na nuvem.');
      });
    }
  };

  const handleSaveTerm = (record: SignedTermRecord) => {
    const safePatientId = sanitizeDocId(record.patientId, 'pac');
    const normalized: SignedTermRecord = {
      ...record,
      id: sanitizeDocId(record.id, 'term'),
      patientId: safePatientId,
      signatureDataUrl: sanitizeSignatureDataUrl(record.signatureDataUrl),
    };
    setTerms((prev) => [normalized, ...prev]);
    if (activeCloudUid) {
      const pendingParent = pendingPatientSavesRef.current.get(safePatientId);
      const runSave = async () => {
        if (pendingParent) await pendingParent;
        await saveSignedTermDoc(activeCloudUid, normalized);
      };
      void runSave().catch(() => {
        notify('Erro ao salvar termo no banco de dados na nuvem.');
      });
    }
  };

  const handleSaveNdiResult = (record: NdiResultRecord) => {
    const safePatientId = sanitizeDocId(record.patientId, 'pac');
    const normalized: NdiResultRecord = {
      ...record,
      id: sanitizeDocId(record.id, 'ndi'),
      patientId: safePatientId,
    };
    setNdiResults((prev) => [normalized, ...prev]);
    if (activeCloudUid) {
      const pendingParent = pendingPatientSavesRef.current.get(safePatientId);
      const runSave = async () => {
        if (pendingParent) await pendingParent;
        await saveNdiResultDoc(activeCloudUid, normalized);
      };
      void runSave().catch(() => {
        notify('Erro ao salvar avaliação NDI no banco de dados na nuvem.');
      });
    }
  };

  const handleUpdateProfessional = (nextProfile: ProfessionalProfile) => {
    setProfessional(nextProfile);
    if (activeCloudUid) {
      void saveClinicProfile(activeCloudUid, nextProfile).catch(() => {
        notify('Erro ao atualizar perfil no banco de dados na nuvem.');
      });
    }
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
    handleUpdateProfessional(profileDraft);
    setProfileModalOpen(false);
    notify('Perfil profissional atualizado.');
  };

  // Only pass real patient array to views when unlocked (defense-in-depth)
  const visiblePatients = patientAccessUnlocked ? patients : [];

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
          patientAccessUnlocked={patientAccessUnlocked}
          cloudUserEmail={cloudUser?.email ?? null}
          cloudAuthReady={cloudAuthReady}
          cloudConnecting={cloudConnecting}
          onConnectCloud={handleConnectCloud}
          onDisconnectCloud={handleDisconnectCloud}
        />

        <div className="flex-1 flex flex-col min-w-0">
          <TopBar
            activeSection={activeSection}
            patients={visiblePatients}
            patientAccessUnlocked={patientAccessUnlocked}
            onRequestUnlockPatients={() => setUnlockModalOpen(true)}
            onLockPatients={handleLockPatients}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onJumpToResult={handleJumpToSearchResult}
          />

          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            {activeSection === 'inicio' && (
              <HomeView
                patients={visiblePatients}
                evolutionCount={evolutions.length}
                anamnesisCount={anamneses.length}
                patientAccessUnlocked={patientAccessUnlocked}
                onRequestUnlockPatients={() => setUnlockModalOpen(true)}
                onNavigate={setActiveSection}
                onJumpToRegion={handleJumpToRegion}
              />
            )}

            {activeSection === 'pacientes' &&
              (patientAccessUnlocked ? (
                <div className="space-y-5">
                  {/* Persistent Storage & Cloud Backup Strip */}
                  <div className="max-w-6xl mx-auto p-4 rounded-xl bg-white border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0 mt-0.5">
                        <Database className="w-4 h-4 text-emerald-700" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-xs sm:text-sm font-semibold text-slate-900">
                            Armazenamento Permanente de Fichas Ativo
                          </p>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-800 tabular-nums">
                            {patients.length} pacientes · {anamneses.length} fichas ·{' '}
                            {patientProtocols.length} protocolos · {evolutions.length} evoluções
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {cloudUser
                            ? `Sincronizado automaticamente no servidor do sistema e no Firebase Cloud (${cloudUser.email}).`
                            : serverArchiveSyncedAt
                              ? `Guardado automaticamente no servidor do sistema e no dispositivo (última gravação às ${new Date(serverArchiveSyncedAt).toLocaleTimeString('pt-BR')}).`
                              : 'Guardado automaticamente no servidor do sistema e no navegador para futuras utilizações sem perda.'}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <input
                        ref={backupFileInputRef}
                        type="file"
                        accept="application/json,.json"
                        onChange={handleImportFullBackup}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={handleExportFullBackup}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5 text-emerald-700" />
                        Exportar Backup (.JSON)
                      </button>
                      <button
                        type="button"
                        onClick={() => backupFileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5 text-emerald-700" />
                        Restaurar Backup
                      </button>
                      {!cloudAuthReady ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-600 whitespace-nowrap">
                          <Cloud className="w-3.5 h-3.5 text-emerald-700 animate-pulse" />
                          Restaurando Google...
                        </span>
                      ) : !cloudUser ? (
                        <button
                          type="button"
                          onClick={handleConnectCloud}
                          disabled={cloudConnecting}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <Cloud className="w-3.5 h-3.5" />
                          {cloudConnecting ? 'Conectando...' : 'Conectar Conta Google'}
                        </button>
                      ) : (
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 whitespace-nowrap">
                            <Cloud className="w-3.5 h-3.5 text-emerald-700" />
                            Sempre Conectado ({cloudUser.email})
                          </span>
                          <button
                            type="button"
                            onClick={handleDisconnectCloud}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-red-50 hover:border-red-200 hover:text-red-700 text-xs font-semibold text-slate-700 transition-colors whitespace-nowrap cursor-pointer"
                            title="Desconectar e-mail do banco de dados"
                          >
                            <LogOut className="w-3.5 h-3.5" />
                            Desconectar
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <PatientsView
                    patients={patients}
                    anamneses={anamneses}
                    patientProtocols={patientProtocols}
                    evolutions={evolutions}
                    terms={terms}
                    ndiResults={ndiResults}
                    onSavePatient={handleSavePatient}
                    onDeletePatient={handleDeletePatient}
                    onDeleteAnamnesis={handleDeleteAnamnesis}
                    onDeletePatientProtocol={handleDeletePatientProtocol}
                    onOpenModuleWithPatient={handleOpenModuleWithPatient}
                    onPrintDocument={setPrintDocument}
                    onNotify={notify}
                  />
                </div>
              ) : (
                <PatientAccessGate
                  sectionTitle="Pacientes Cadastrados"
                  sectionSubtitle="Informe o login e a senha de acesso para abrir a lista e os prontuários dos pacientes."
                  needsSetup={accessNeedsSetup}
                  loadingStatus={accessStatusLoading}
                  onLogin={handlePatientAccessLogin}
                  onSetup={handlePatientAccessSetup}
                />
              ))}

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
                patients={visiblePatients}
                patientAccessUnlocked={patientAccessUnlocked}
                onRequestUnlockPatients={() => setUnlockModalOpen(true)}
                onPrintDocument={setPrintDocument}
              />
            )}

            {activeSection === 'exercicios' && (
              <ExercisesView
                patients={visiblePatients}
                patientAccessUnlocked={patientAccessUnlocked}
                onRequestUnlockPatients={() => setUnlockModalOpen(true)}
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
                patients={visiblePatients}
                ndiResults={patientAccessUnlocked ? ndiResults : []}
                patientAccessUnlocked={patientAccessUnlocked}
                onRequestUnlockPatients={() => setUnlockModalOpen(true)}
                onSaveNdiResult={handleSaveNdiResult}
                onPrintDocument={setPrintDocument}
                onNotify={notify}
              />
            )}

            {activeSection === 'anamnese' &&
              (patientAccessUnlocked ? (
                <AnamnesisView
                  patients={patients}
                  anamneses={anamneses}
                  patientProtocols={patientProtocols}
                  preselectedPatientId={preselectedPatientId}
                  initialTab={preselectedAnamnesisTab}
                  onSaveAnamnesis={handleSaveAnamnesis}
                  onDeleteAnamnesis={handleDeleteAnamnesis}
                  onSavePatient={handleSavePatient}
                  onSavePatientProtocol={handleSavePatientProtocol}
                  onDeletePatientProtocol={handleDeletePatientProtocol}
                  onPrintDocument={setPrintDocument}
                  onNotify={notify}
                />
              ) : (
                <PatientAccessGate
                  sectionTitle="Ficha de Anamnese"
                  sectionSubtitle="Informe o login e a senha de acesso para acessar nomes, fichas e protocolos dos pacientes."
                  needsSetup={accessNeedsSetup}
                  loadingStatus={accessStatusLoading}
                  onLogin={handlePatientAccessLogin}
                  onSetup={handlePatientAccessSetup}
                />
              ))}

            {activeSection === 'evolucao' &&
              (patientAccessUnlocked ? (
                <EvolutionView
                  patients={patients}
                  evolutions={evolutions}
                  preselectedPatientId={preselectedPatientId}
                  onAddEvolution={handleAddEvolution}
                  onDeleteEvolution={handleDeleteEvolution}
                  onPrintDocument={setPrintDocument}
                  onNotify={notify}
                />
              ) : (
                <PatientAccessGate
                  sectionTitle="Evolução Clínica"
                  sectionSubtitle="Informe o login e a senha de acesso para visualizar ou registrar evoluções de pacientes."
                  needsSetup={accessNeedsSetup}
                  loadingStatus={accessStatusLoading}
                  onLogin={handlePatientAccessLogin}
                  onSetup={handlePatientAccessSetup}
                />
              ))}

            {activeSection === 'termos' &&
              (patientAccessUnlocked ? (
                <TermsView
                  patients={patients}
                  professional={professional}
                  onUpdateProfessional={handleUpdateProfessional}
                  terms={terms}
                  preselectedPatientId={preselectedPatientId}
                  onSaveTerm={handleSaveTerm}
                  onPrintDocument={setPrintDocument}
                  onNotify={notify}
                />
              ) : (
                <PatientAccessGate
                  sectionTitle="Termos Clínicos"
                  sectionSubtitle="Informe o login e a senha de acesso para gerar e consultar termos vinculados aos pacientes."
                  needsSetup={accessNeedsSetup}
                  loadingStatus={accessStatusLoading}
                  onLogin={handlePatientAccessLogin}
                  onSetup={handlePatientAccessSetup}
                />
              ))}

            {activeSection === 'materiais' && (
              <PatientMaterialView
                patients={visiblePatients}
                patientAccessUnlocked={patientAccessUnlocked}
                onRequestUnlockPatients={() => setUnlockModalOpen(true)}
                onPrintDocument={setPrintDocument}
                onNotify={notify}
              />
            )}

            {activeSection === 'redes' && <SocialMediaView onNotify={notify} />}
          </main>
        </div>
      </div>

      {/* Patient Access Unlock Modal (triggered from locked fields across the app) */}
      <PatientAccessModal
        open={unlockModalOpen}
        onClose={() => setUnlockModalOpen(false)}
        needsSetup={accessNeedsSetup}
        loadingStatus={accessStatusLoading}
        onLogin={handlePatientAccessLogin}
        onSetup={handlePatientAccessSetup}
      />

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
