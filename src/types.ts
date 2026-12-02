export type NavSection =
  | 'inicio'
  | 'pacientes'
  | 'protocolos'
  | 'conduta'
  | 'guias'
  | 'decisao'
  | 'exercicios'
  | 'testes'
  | 'ndi'
  | 'anamnese'
  | 'evolucao'
  | 'termos'
  | 'materiais'
  | 'redes';

export type AnatomicalRegion =
  | 'Coluna'
  | 'Ombro'
  | 'Cotovelo'
  | 'Joelho'
  | 'Quadril'
  | 'Tornozelo'
  | 'Mão'
  | 'Postural'
  | 'Auriculoterapia'
  | 'Ventosaterapia'
  | 'Cone Hindu'
  | 'Fisioterapia Respiratória'
  | 'Reabilitação Vestibular';

export type TreatmentPhaseKey = 'Aguda' | 'Subaguda' | 'Funcional' | 'Retorno Funcional';

export interface ProtocolPhaseDetail {
  label: string;
  timeframe: string;
  objectives: string[];
  analgesiaAndResources: string[];
  kinesiotherapy: string[];
  precautions: string[];
  progressionCriteria: string[];
}

export interface PathologyProtocol {
  id: string;
  title: string;
  region: AnatomicalRegion;
  subtitle: string;
  cid10: string;
  phases: Record<string, ProtocolPhaseDetail>;
}

export interface QuickGuide {
  id: string;
  title: string;
  region: AnatomicalRegion;
  summary: string;
  immediateFocus: string[];
  recommendedExercises: string[];
  redFlags: string[];
  homeAdvice: string;
}

export type ExerciseCategory =
  | 'Mobilidade'
  | 'Estabilidade'
  | 'Fortalecimento'
  | 'Alongamento'
  | 'Propriocepção'
  | 'Força';

export interface ExerciseItem {
  id: string;
  name: string;
  region: AnatomicalRegion;
  category: ExerciseCategory;
  objective: string;
  execution: string;
  dosage: string;
  progression: string;
}

export interface SpecialTest {
  id: string;
  name: string;
  region: AnatomicalRegion;
  structure: string;
  positioning: string;
  execution: string;
  positiveFinding: string;
  clinicalNote: string;
}

export interface NdiSection {
  id: number;
  title: string;
  options: { score: number; text: string }[];
}

export interface Patient {
  id: string;
  name: string;
  birthDate: string;
  cpf: string;
  phone: string;
  email: string;
  profession: string;
  gender: string;
  address: string;
  insurance: string;
  diagnosis: string;
  createdAt: string;
}

export interface AnamnesisRecord {
  id: string;
  patientId: string;
  date: string;
  chiefComplaint: string;
  hma: string;
  pastHistory: string;
  medications: string;
  painEva: number;
  inspection: string;
  palpation: string;
  rom: string;
  muscleStrength: string;
  specialTests: string;
  functionalAssessment: string;
  treatmentGoals: string;
  physioDiagnosis: string;
  signatureDataUrl: string;
}

export interface EvolutionRecord {
  id: string;
  patientId: string;
  date: string;
  sessionNumber: number;
  evaBefore: number;
  evaAfter: number;
  subjective: string;
  procedures: string;
  response: string;
  nextPlan: string;
}

export interface SignedTermRecord {
  id: string;
  patientId: string;
  termType: string;
  date: string;
  content: string;
  signatureDataUrl: string;
}

export interface NdiResultRecord {
  id: string;
  patientId: string;
  date: string;
  score: number;
  maxScore: number;
  percentage: number;
  classification: string;
}

export interface PatientMaterial {
  id: string;
  title: string;
  category: 'Orientação' | 'Exercícios' | 'Pós-Operatório';
  region: AnatomicalRegion;
  points: string[];
  defaultNote: string;
}

export interface SocialContent {
  id: string;
  title: string;
  format: 'Reels' | 'Feed' | 'Stories';
  durationOrSlides: string;
  hook: string;
  script: string[];
  cta: string;
  hashtags: string;
}

export interface ProfessionalProfile {
  name: string;
  crefito: string;
  specialty: string;
  clinicName: string;
  phone: string;
}

export interface PatientProtocolRecord {
  id: string;
  patientId: string;
  date: string;
  sessionNumber: number;
  sourceProtocolId?: string;
  protocolName: string;
  region: string;
  phaseLabel: string;
  objectives: string;
  resources: string;
  kinesiotherapy: string;
  precautions: string;
  progressionCriteria: string;
  sessionNotes: string;
}

export interface PatientSummaryPrintData {
  patient: Patient;
  anamneses: AnamnesisRecord[];
  protocols?: PatientProtocolRecord[];
  evolutions: EvolutionRecord[];
  ndiResults?: NdiResultRecord[];
  termsCount?: number;
}

export interface PrintableDocument {
  title: string;
  subtitle?: string;
  patientName?: string;
  patientCpf?: string;
  date: string;
  sections: { heading: string; items?: string[]; text?: string }[];
  signatureDataUrl?: string;
  signatureLabel?: string;
  patientSummary?: PatientSummaryPrintData;
}
