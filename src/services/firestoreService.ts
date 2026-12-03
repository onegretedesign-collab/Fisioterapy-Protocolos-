import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  AnamnesisRecord,
  EvolutionRecord,
  NdiResultRecord,
  Patient,
  PatientProtocolRecord,
  ProfessionalProfile,
  SignedTermRecord,
} from '../types';
import { sanitizeSignatureDataUrl } from '../utils/sanitize';

function clampString(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.slice(0, maxLen);
}

function clampNonEmpty(val: unknown, fallback: string, maxLen: number): string {
  const cleaned = clampString(val, maxLen).trim();
  return cleaned.length > 0 ? cleaned : fallback.slice(0, maxLen);
}

function clampNumber(val: unknown, min: number, max: number, fallback: number): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

export function sanitizeDocId(id: string, prefix: string): string {
  const cleaned = id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120);
  return cleaned.length > 0 ? cleaned : `${prefix}-${Date.now()}`;
}

export async function ensureClinicProfile(
  ownerId: string,
  profile: ProfessionalProfile
): Promise<void> {
  const path = `clinics/${ownerId}`;
  const clinicRef = doc(db, 'clinics', ownerId);
  try {
    const snap = await getDoc(clinicRef);
    if (!snap.exists()) {
      await setDoc(clinicRef, {
        ownerId,
        name: clampNonEmpty(profile.name, 'Fisioterapeuta', 120),
        crefito: clampNonEmpty(profile.crefito, 'Fisioterapeuta', 60),
        specialty: clampString(profile.specialty, 160),
        clinicName: clampNonEmpty(profile.clinicName, 'Fisioterapy', 160),
        phone: clampString(profile.phone, 40),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveClinicProfile(
  ownerId: string,
  profile: ProfessionalProfile
): Promise<void> {
  const path = `clinics/${ownerId}`;
  const clinicRef = doc(db, 'clinics', ownerId);
  try {
    const snap = await getDoc(clinicRef);
    const fields = {
      name: clampNonEmpty(profile.name, 'Fisioterapeuta', 120),
      crefito: clampNonEmpty(profile.crefito, 'Fisioterapeuta', 60),
      specialty: clampString(profile.specialty, 160),
      clinicName: clampNonEmpty(profile.clinicName, 'Fisioterapy', 160),
      phone: clampString(profile.phone, 40),
      updatedAt: serverTimestamp(),
    };
    if (snap.exists()) {
      await updateDoc(clinicRef, fields);
    } else {
      await setDoc(clinicRef, {
        ownerId,
        ...fields,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

function buildPatientFields(patient: Patient) {
  return {
    name: clampNonEmpty(patient.name, 'Paciente', 160),
    birthDate: clampString(patient.birthDate, 32),
    cpf: clampString(patient.cpf, 32),
    phone: clampString(patient.phone, 40),
    email: clampString(patient.email, 160),
    profession: clampString(patient.profession, 120),
    gender: clampString(patient.gender, 40),
    address: clampString(patient.address, 300),
    insurance: clampString(patient.insurance, 120),
    diagnosis: clampString(patient.diagnosis, 500),
    registeredDate: clampString(patient.createdAt || new Date().toISOString().slice(0, 10), 32),
  };
}

export async function savePatientDoc(
  ownerId: string,
  patient: Patient,
  _existsHint = false
): Promise<void> {
  const id = sanitizeDocId(patient.id, 'pac');
  const path = `clinics/${ownerId}/patients/${id}`;
  const ref = doc(db, 'clinics', ownerId, 'patients', id);
  const fields = buildPatientFields(patient);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        ...fields,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId,
        ...fields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deletePatientDoc(ownerId: string, patientId: string): Promise<void> {
  const id = sanitizeDocId(patientId, 'pac');
  const path = `clinics/${ownerId}/patients/${id}`;
  try {
    await deleteDoc(doc(db, 'clinics', ownerId, 'patients', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveAnamnesisDoc(
  ownerId: string,
  record: AnamnesisRecord,
  _existsHint = false
): Promise<void> {
  const id = sanitizeDocId(record.id, 'ana');
  const path = `clinics/${ownerId}/anamneses/${id}`;
  const ref = doc(db, 'clinics', ownerId, 'anamneses', id);
  const fields = {
    date: clampString(record.date, 32),
    chiefComplaint: clampString(record.chiefComplaint, 2000),
    hma: clampString(record.hma, 4000),
    pastHistory: clampString(record.pastHistory, 3000),
    medications: clampString(record.medications, 2000),
    painEva: clampNumber(record.painEva, 0, 10, 0),
    inspection: clampString(record.inspection, 2000),
    palpation: clampString(record.palpation, 2000),
    rom: clampString(record.rom, 2000),
    muscleStrength: clampString(record.muscleStrength, 2000),
    specialTests: clampString(record.specialTests, 2000),
    functionalAssessment: clampString(record.functionalAssessment, 2000),
    treatmentGoals: clampString(record.treatmentGoals, 2000),
    physioDiagnosis: clampString(record.physioDiagnosis, 1000),
    signatureDataUrl: sanitizeSignatureDataUrl(record.signatureDataUrl),
  };
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        ...fields,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId,
        patientId: sanitizeDocId(record.patientId, 'pac'),
        ...fields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteAnamnesisDoc(ownerId: string, id: string): Promise<void> {
  const safeId = sanitizeDocId(id, 'ana');
  const path = `clinics/${ownerId}/anamneses/${safeId}`;
  try {
    await deleteDoc(doc(db, 'clinics', ownerId, 'anamneses', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function savePatientProtocolDoc(
  ownerId: string,
  record: PatientProtocolRecord,
  _existsHint = false
): Promise<void> {
  const id = sanitizeDocId(record.id, 'pproto');
  const path = `clinics/${ownerId}/patientProtocols/${id}`;
  const ref = doc(db, 'clinics', ownerId, 'patientProtocols', id);
  const fields = {
    date: clampString(record.date, 32),
    sessionNumber: clampNumber(record.sessionNumber, 1, 10000, 1),
    sourceProtocolId: clampString(record.sourceProtocolId || '', 128),
    protocolName: clampNonEmpty(record.protocolName, 'Protocolo Clínico', 240),
    region: clampString(record.region, 120),
    phaseLabel: clampString(record.phaseLabel, 160),
    objectives: clampString(record.objectives, 4000),
    resources: clampString(record.resources, 4000),
    kinesiotherapy: clampString(record.kinesiotherapy, 4000),
    precautions: clampString(record.precautions, 4000),
    progressionCriteria: clampString(record.progressionCriteria, 4000),
    sessionNotes: clampString(record.sessionNotes, 4000),
  };
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        ...fields,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId,
        patientId: sanitizeDocId(record.patientId, 'pac'),
        ...fields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deletePatientProtocolDoc(ownerId: string, id: string): Promise<void> {
  const safeId = sanitizeDocId(id, 'pproto');
  const path = `clinics/${ownerId}/patientProtocols/${safeId}`;
  try {
    await deleteDoc(doc(db, 'clinics', ownerId, 'patientProtocols', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveEvolutionDoc(ownerId: string, record: EvolutionRecord): Promise<void> {
  const id = sanitizeDocId(record.id, 'evo');
  const path = `clinics/${ownerId}/evolutions/${id}`;
  const ref = doc(db, 'clinics', ownerId, 'evolutions', id);
  try {
    await setDoc(ref, {
      ownerId,
      patientId: sanitizeDocId(record.patientId, 'pac'),
      date: clampString(record.date, 32),
      sessionNumber: clampNumber(record.sessionNumber, 1, 10000, 1),
      evaBefore: clampNumber(record.evaBefore, 0, 10, 0),
      evaAfter: clampNumber(record.evaAfter, 0, 10, 0),
      subjective: clampString(record.subjective, 3000),
      procedures: clampString(record.procedures, 4000),
      response: clampString(record.response, 3000),
      nextPlan: clampString(record.nextPlan, 3000),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteEvolutionDoc(ownerId: string, id: string): Promise<void> {
  const safeId = sanitizeDocId(id, 'evo');
  const path = `clinics/${ownerId}/evolutions/${safeId}`;
  try {
    await deleteDoc(doc(db, 'clinics', ownerId, 'evolutions', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveSignedTermDoc(ownerId: string, record: SignedTermRecord): Promise<void> {
  const id = sanitizeDocId(record.id, 'term');
  const path = `clinics/${ownerId}/terms/${id}`;
  const ref = doc(db, 'clinics', ownerId, 'terms', id);
  try {
    await setDoc(ref, {
      ownerId,
      patientId: sanitizeDocId(record.patientId, 'pac'),
      termType: clampNonEmpty(record.termType, 'Termo de Consentimento', 200),
      date: clampString(record.date, 32),
      content: clampNonEmpty(record.content, 'Termo assinado.', 12000),
      signatureDataUrl: sanitizeSignatureDataUrl(record.signatureDataUrl),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function saveNdiResultDoc(ownerId: string, record: NdiResultRecord): Promise<void> {
  const id = sanitizeDocId(record.id, 'ndi');
  const path = `clinics/${ownerId}/ndiResults/${id}`;
  const ref = doc(db, 'clinics', ownerId, 'ndiResults', id);
  try {
    await setDoc(ref, {
      ownerId,
      patientId: sanitizeDocId(record.patientId, 'pac'),
      date: clampString(record.date, 32),
      score: clampNumber(record.score, 0, 50, 0),
      maxScore: clampNumber(record.maxScore, 1, 50, 50),
      percentage: clampNumber(record.percentage, 0, 100, 0),
      classification: clampNonEmpty(record.classification, 'Sem incapacidade', 120),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export interface LocalClinicalBundle {
  profile: ProfessionalProfile;
  patients: Patient[];
  anamneses: AnamnesisRecord[];
  patientProtocols: PatientProtocolRecord[];
  evolutions: EvolutionRecord[];
  terms: SignedTermRecord[];
  ndiResults: NdiResultRecord[];
}

interface PendingDocWrite {
  ref: ReturnType<typeof doc>;
  data: Record<string, unknown>;
}

async function commitWritesInSafeChunks(writes: PendingDocWrite[], chunkSize = 5): Promise<number> {
  let committed = 0;
  for (let i = 0; i < writes.length; i += chunkSize) {
    const slice = writes.slice(i, i + chunkSize);
    try {
      const batch = writeBatch(db);
      for (const item of slice) {
        batch.set(item.ref, item.data);
      }
      await batch.commit();
      committed += slice.length;
    } catch {
      // Fall back to per-document writes so one invalid/existing doc never aborts the rest
      for (const item of slice) {
        try {
          await setDoc(item.ref, item.data);
          committed += 1;
        } catch (docErr) {
          console.error('Firestore migration write skipped for doc:', item.ref.path, docErr);
        }
      }
    }
  }
  return committed;
}

/**
 * Merges any local records that are not yet in Firestore into the cloud database.
 * Commits parent patients first and chunks batches to <=5 docs so Firestore rules'
 * per-batch lookup limits are never exceeded.
 */
export async function migrateLocalDataToCloudIfEmpty(
  ownerId: string,
  bundle: LocalClinicalBundle
): Promise<boolean> {
  await ensureClinicProfile(ownerId, bundle.profile);

  const patientsPath = `clinics/${ownerId}/patients`;
  try {
    const [
      patientsSnap,
      anamnesesSnap,
      protocolsSnap,
      evolutionsSnap,
      termsSnap,
      ndiSnap,
    ] = await Promise.all([
      getDocs(query(collection(db, `clinics/${ownerId}/patients`), where('ownerId', '==', ownerId))),
      getDocs(query(collection(db, `clinics/${ownerId}/anamneses`), where('ownerId', '==', ownerId))),
      getDocs(
        query(collection(db, `clinics/${ownerId}/patientProtocols`), where('ownerId', '==', ownerId))
      ),
      getDocs(
        query(collection(db, `clinics/${ownerId}/evolutions`), where('ownerId', '==', ownerId))
      ),
      getDocs(query(collection(db, `clinics/${ownerId}/terms`), where('ownerId', '==', ownerId))),
      getDocs(
        query(collection(db, `clinics/${ownerId}/ndiResults`), where('ownerId', '==', ownerId))
      ),
    ]);

    const cloudPatientIds = new Set(patientsSnap.docs.map((d) => d.id));
    const cloudAnamnesisIds = new Set(anamnesesSnap.docs.map((d) => d.id));
    const cloudProtocolIds = new Set(protocolsSnap.docs.map((d) => d.id));
    const cloudEvolutionIds = new Set(evolutionsSnap.docs.map((d) => d.id));
    const cloudTermIds = new Set(termsSnap.docs.map((d) => d.id));
    const cloudNdiIds = new Set(ndiSnap.docs.map((d) => d.id));

    const validPatientIds = new Set<string>(cloudPatientIds);
    const patientWrites: PendingDocWrite[] = [];

    for (const pat of bundle.patients) {
      const pid = sanitizeDocId(pat.id, 'pac');
      validPatientIds.add(pid);
      if (cloudPatientIds.has(pid)) continue;
      patientWrites.push({
        ref: doc(db, 'clinics', ownerId, 'patients', pid),
        data: {
          ownerId,
          ...buildPatientFields(pat),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
      });
    }

    // Commit parent patients FIRST so child existence rules always succeed
    let totalCommitted = await commitWritesInSafeChunks(patientWrites, 5);

    const childWrites: PendingDocWrite[] = [];

    for (const ana of bundle.anamneses) {
      const pid = sanitizeDocId(ana.patientId, 'pac');
      if (!validPatientIds.has(pid)) continue;
      const aid = sanitizeDocId(ana.id, 'ana');
      if (cloudAnamnesisIds.has(aid)) continue;
      childWrites.push({
        ref: doc(db, 'clinics', ownerId, 'anamneses', aid),
        data: {
          ownerId,
          patientId: pid,
          date: clampString(ana.date, 32),
          chiefComplaint: clampString(ana.chiefComplaint, 2000),
          hma: clampString(ana.hma, 4000),
          pastHistory: clampString(ana.pastHistory, 3000),
          medications: clampString(ana.medications, 2000),
          painEva: clampNumber(ana.painEva, 0, 10, 0),
          inspection: clampString(ana.inspection, 2000),
          palpation: clampString(ana.palpation, 2000),
          rom: clampString(ana.rom, 2000),
          muscleStrength: clampString(ana.muscleStrength, 2000),
          specialTests: clampString(ana.specialTests, 2000),
          functionalAssessment: clampString(ana.functionalAssessment, 2000),
          treatmentGoals: clampString(ana.treatmentGoals, 2000),
          physioDiagnosis: clampString(ana.physioDiagnosis, 1000),
          signatureDataUrl: sanitizeSignatureDataUrl(ana.signatureDataUrl),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
      });
    }

    for (const proto of bundle.patientProtocols) {
      const pid = sanitizeDocId(proto.patientId, 'pac');
      if (!validPatientIds.has(pid)) continue;
      const prid = sanitizeDocId(proto.id, 'pproto');
      if (cloudProtocolIds.has(prid)) continue;
      childWrites.push({
        ref: doc(db, 'clinics', ownerId, 'patientProtocols', prid),
        data: {
          ownerId,
          patientId: pid,
          date: clampString(proto.date, 32),
          sessionNumber: clampNumber(proto.sessionNumber, 1, 10000, 1),
          sourceProtocolId: clampString(proto.sourceProtocolId || '', 128),
          protocolName: clampNonEmpty(proto.protocolName, 'Protocolo Clínico', 240),
          region: clampString(proto.region, 120),
          phaseLabel: clampString(proto.phaseLabel, 160),
          objectives: clampString(proto.objectives, 4000),
          resources: clampString(proto.resources, 4000),
          kinesiotherapy: clampString(proto.kinesiotherapy, 4000),
          precautions: clampString(proto.precautions, 4000),
          progressionCriteria: clampString(proto.progressionCriteria, 4000),
          sessionNotes: clampString(proto.sessionNotes, 4000),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
      });
    }

    for (const ev of bundle.evolutions) {
      const pid = sanitizeDocId(ev.patientId, 'pac');
      if (!validPatientIds.has(pid)) continue;
      const eid = sanitizeDocId(ev.id, 'evo');
      if (cloudEvolutionIds.has(eid)) continue;
      childWrites.push({
        ref: doc(db, 'clinics', ownerId, 'evolutions', eid),
        data: {
          ownerId,
          patientId: pid,
          date: clampString(ev.date, 32),
          sessionNumber: clampNumber(ev.sessionNumber, 1, 10000, 1),
          evaBefore: clampNumber(ev.evaBefore, 0, 10, 0),
          evaAfter: clampNumber(ev.evaAfter, 0, 10, 0),
          subjective: clampString(ev.subjective, 3000),
          procedures: clampString(ev.procedures, 4000),
          response: clampString(ev.response, 3000),
          nextPlan: clampString(ev.nextPlan, 3000),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
      });
    }

    for (const term of bundle.terms) {
      const pid = sanitizeDocId(term.patientId, 'pac');
      if (!validPatientIds.has(pid)) continue;
      const tid = sanitizeDocId(term.id, 'term');
      if (cloudTermIds.has(tid)) continue;
      childWrites.push({
        ref: doc(db, 'clinics', ownerId, 'terms', tid),
        data: {
          ownerId,
          patientId: pid,
          termType: clampNonEmpty(term.termType, 'Termo de Consentimento', 200),
          date: clampString(term.date, 32),
          content: clampNonEmpty(term.content, 'Termo assinado.', 12000),
          signatureDataUrl: sanitizeSignatureDataUrl(term.signatureDataUrl),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
      });
    }

    for (const ndi of bundle.ndiResults) {
      const pid = sanitizeDocId(ndi.patientId, 'pac');
      if (!validPatientIds.has(pid)) continue;
      const nid = sanitizeDocId(ndi.id, 'ndi');
      if (cloudNdiIds.has(nid)) continue;
      childWrites.push({
        ref: doc(db, 'clinics', ownerId, 'ndiResults', nid),
        data: {
          ownerId,
          patientId: pid,
          date: clampString(ndi.date, 32),
          score: clampNumber(ndi.score, 0, 50, 0),
          maxScore: clampNumber(ndi.maxScore, 1, 50, 50),
          percentage: clampNumber(ndi.percentage, 0, 100, 0),
          classification: clampNonEmpty(ndi.classification, 'Sem incapacidade', 120),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
      });
    }

    totalCommitted += await commitWritesInSafeChunks(childWrites, 5);
    return totalCommitted > 0;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, patientsPath);
  }
}

export interface ClinicalSyncCallbacks {
  onProfile: (profile: ProfessionalProfile) => void;
  onPatients: (items: Patient[]) => void;
  onAnamneses: (items: AnamnesisRecord[]) => void;
  onPatientProtocols: (items: PatientProtocolRecord[]) => void;
  onEvolutions: (items: EvolutionRecord[]) => void;
  onTerms: (items: SignedTermRecord[]) => void;
  onNdiResults: (items: NdiResultRecord[]) => void;
  onError?: (err: Error) => void;
}

export function subscribeClinicData(
  ownerId: string,
  callbacks: ClinicalSyncCallbacks
): () => void {
  const unsubscribers: (() => void)[] = [];

  const handleListenerError = (err: unknown, op: OperationType, path: string) => {
    try {
      handleFirestoreError(err, op, path);
    } catch (wrapped) {
      callbacks.onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
    }
  };

  // Clinic Profile
  const clinicPath = `clinics/${ownerId}`;
  unsubscribers.push(
    onSnapshot(
      doc(db, 'clinics', ownerId),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          callbacks.onProfile({
            name: String(d.name ?? ''),
            crefito: String(d.crefito ?? ''),
            specialty: String(d.specialty ?? ''),
            clinicName: String(d.clinicName ?? ''),
            phone: String(d.phone ?? ''),
          });
        }
      },
      (err) => handleListenerError(err, OperationType.GET, clinicPath)
    )
  );

  // Patients
  const patientsPath = `clinics/${ownerId}/patients`;
  unsubscribers.push(
    onSnapshot(
      query(collection(db, patientsPath), where('ownerId', '==', ownerId)),
      (snap) => {
        const list: Patient[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              name: String(data.name ?? ''),
              birthDate: String(data.birthDate ?? ''),
              cpf: String(data.cpf ?? ''),
              phone: String(data.phone ?? ''),
              email: String(data.email ?? ''),
              profession: String(data.profession ?? ''),
              gender: String(data.gender ?? ''),
              address: String(data.address ?? ''),
              insurance: String(data.insurance ?? ''),
              diagnosis: String(data.diagnosis ?? ''),
              createdAt: String(data.registeredDate ?? ''),
            };
          })
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || a.name.localeCompare(b.name));
        callbacks.onPatients(list);
      },
      (err) => handleListenerError(err, OperationType.LIST, patientsPath)
    )
  );

  // Anamneses
  const anamnesesPath = `clinics/${ownerId}/anamneses`;
  unsubscribers.push(
    onSnapshot(
      query(collection(db, anamnesesPath), where('ownerId', '==', ownerId)),
      (snap) => {
        const list: AnamnesisRecord[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              patientId: String(data.patientId ?? ''),
              date: String(data.date ?? ''),
              chiefComplaint: String(data.chiefComplaint ?? ''),
              hma: String(data.hma ?? ''),
              pastHistory: String(data.pastHistory ?? ''),
              medications: String(data.medications ?? ''),
              painEva: Number(data.painEva ?? 0),
              inspection: String(data.inspection ?? ''),
              palpation: String(data.palpation ?? ''),
              rom: String(data.rom ?? ''),
              muscleStrength: String(data.muscleStrength ?? ''),
              specialTests: String(data.specialTests ?? ''),
              functionalAssessment: String(data.functionalAssessment ?? ''),
              treatmentGoals: String(data.treatmentGoals ?? ''),
              physioDiagnosis: String(data.physioDiagnosis ?? ''),
              signatureDataUrl: sanitizeSignatureDataUrl(data.signatureDataUrl),
            };
          })
          .sort((a, b) => b.date.localeCompare(a.date));
        callbacks.onAnamneses(list);
      },
      (err) => handleListenerError(err, OperationType.LIST, anamnesesPath)
    )
  );

  // Patient Clinical Protocols
  const protocolsPath = `clinics/${ownerId}/patientProtocols`;
  unsubscribers.push(
    onSnapshot(
      query(collection(db, protocolsPath), where('ownerId', '==', ownerId)),
      (snap) => {
        const list: PatientProtocolRecord[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              patientId: String(data.patientId ?? ''),
              date: String(data.date ?? ''),
              sessionNumber: Number(data.sessionNumber ?? 1),
              sourceProtocolId: data.sourceProtocolId ? String(data.sourceProtocolId) : undefined,
              protocolName: String(data.protocolName ?? ''),
              region: String(data.region ?? ''),
              phaseLabel: String(data.phaseLabel ?? ''),
              objectives: String(data.objectives ?? ''),
              resources: String(data.resources ?? ''),
              kinesiotherapy: String(data.kinesiotherapy ?? ''),
              precautions: String(data.precautions ?? ''),
              progressionCriteria: String(data.progressionCriteria ?? ''),
              sessionNotes: String(data.sessionNotes ?? ''),
            };
          })
          .sort((a, b) => b.sessionNumber - a.sessionNumber || b.date.localeCompare(a.date));
        callbacks.onPatientProtocols(list);
      },
      (err) => handleListenerError(err, OperationType.LIST, protocolsPath)
    )
  );

  // Evolutions
  const evolutionsPath = `clinics/${ownerId}/evolutions`;
  unsubscribers.push(
    onSnapshot(
      query(collection(db, evolutionsPath), where('ownerId', '==', ownerId)),
      (snap) => {
        const list: EvolutionRecord[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              patientId: String(data.patientId ?? ''),
              date: String(data.date ?? ''),
              sessionNumber: Number(data.sessionNumber ?? 1),
              evaBefore: Number(data.evaBefore ?? 0),
              evaAfter: Number(data.evaAfter ?? 0),
              subjective: String(data.subjective ?? ''),
              procedures: String(data.procedures ?? ''),
              response: String(data.response ?? ''),
              nextPlan: String(data.nextPlan ?? ''),
            };
          })
          .sort((a, b) => a.sessionNumber - b.sessionNumber || a.date.localeCompare(b.date));
        callbacks.onEvolutions(list);
      },
      (err) => handleListenerError(err, OperationType.LIST, evolutionsPath)
    )
  );

  // Terms
  const termsPath = `clinics/${ownerId}/terms`;
  unsubscribers.push(
    onSnapshot(
      query(collection(db, termsPath), where('ownerId', '==', ownerId)),
      (snap) => {
        const list: SignedTermRecord[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              patientId: String(data.patientId ?? ''),
              termType: String(data.termType ?? ''),
              date: String(data.date ?? ''),
              content: String(data.content ?? ''),
              signatureDataUrl: sanitizeSignatureDataUrl(data.signatureDataUrl),
            };
          })
          .sort((a, b) => b.date.localeCompare(a.date));
        callbacks.onTerms(list);
      },
      (err) => handleListenerError(err, OperationType.LIST, termsPath)
    )
  );

  // NDI Results
  const ndiPath = `clinics/${ownerId}/ndiResults`;
  unsubscribers.push(
    onSnapshot(
      query(collection(db, ndiPath), where('ownerId', '==', ownerId)),
      (snap) => {
        const list: NdiResultRecord[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              patientId: String(data.patientId ?? ''),
              date: String(data.date ?? ''),
              score: Number(data.score ?? 0),
              maxScore: Number(data.maxScore ?? 50),
              percentage: Number(data.percentage ?? 0),
              classification: String(data.classification ?? ''),
            };
          })
          .sort((a, b) => b.date.localeCompare(a.date));
        callbacks.onNdiResults(list);
      },
      (err) => handleListenerError(err, OperationType.LIST, ndiPath)
    )
  );

  return () => {
    unsubscribers.forEach((unsub) => unsub());
  };
}
