export type TelemetryTrack =
  | 'Identidad'
  | 'Procesos / RMM'
  | 'Agentes IA / MCP'
  | 'Red / Exfiltración';

export type Severity = 'info' | 'low' | 'medium' | 'high' | 'critical';

export type ScenarioId =
  | 'autonomous_agent'
  | 'oauth_abuse'
  | 'mcp_hijack'
  | 'rmm_lotl'
  | 'exfiltration_first';

export type ForensicMode =
  | 'retro_ioc'
  | 'temporal_pivot'
  | 'cadence'
  | 'sigma_ttp'
  | 'integrity';

export interface OCSFEvent {
  id: string;
  ts: string; // ISO-8601 timestamp with milliseconds
  scenario: ScenarioId;
  track: TelemetryTrack;
  severity: Severity;
  actor: string;
  host: string;
  action: string;
  artifact: string;
  mitre_tactic: string;
  is_malicious: boolean;
  prev_hash: string;
  integrity_sha256: string;
  // Educational & UI metadata (kept separate from the core hash payload or included deterministically)
  summary: string;
  education: string;
  defense_tip: string;
  mitre_technique?: string;
  ioc_tags?: string[];
  is_patient_zero?: boolean;
  is_detection_alert?: boolean;
  tampered?: boolean;
}

export interface MlTechniqueSpec {
  name: string;
  category: 'Estadística' | 'ML No Supervisado' | 'Secuencias / Grafos' | 'NLP / Embeddings' | 'ML Supervisado';
  howToFindPatientZero: string;
  features: string[];
  signal: string;
  library: string;
}

export interface StoryStep {
  step: number;
  emoji: string;
  title: string;
  caption: string;
  vulnerability: string;
  eventIndex: number; // 0-based index into scenario raw templates
  color: 'sky' | 'amber' | 'violet' | 'rose' | 'emerald' | 'cyan';
}

export interface ScenarioDefinition {
  id: ScenarioId;
  shortName: string;
  title: string;
  subtitle: string;
  yearTag: string;
  description: string;
  kidEmoji: string;
  kidAnalogy: string;
  kidHowItBreaks: string;
  kidDefense: string;
  storySteps: StoryStep[];
  initialVector: string;
  vectorOptions: string[];
  recommendedIocs: { label: string; value: string; note: string }[];
  mlSummary: string;
  mlTechniques: MlTechniqueSpec[];
  difficulty: 'Básico' | 'Intermedio' | 'Avanzado';
  alertHint: string;
}

export interface RawEventTemplate {
  offsetMs: number;
  track: TelemetryTrack;
  severity: Severity;
  actor: string;
  host: string;
  action: string;
  artifact: string;
  mitre_tactic: string;
  mitre_technique?: string;
  is_malicious: boolean;
  summary: string;
  education: string;
  defense_tip: string;
  ioc_tags?: string[];
  is_patient_zero?: boolean;
  is_detection_alert?: boolean;
}

export interface IntegrityCheckResult {
  checkedAt: string;
  totalEvents: number;
  validCount: number;
  isIntact: boolean;
  brokenAtId: string | null;
  brokenAtIndex: number | null;
  brokenReason: string | null;
  details: {
    id: string;
    index: number;
    expectedPrevHash: string;
    actualPrevHash: string;
    expectedHash: string;
    actualHash: string;
    valid: boolean;
  }[];
}

export interface CadencePoint {
  eventId: string;
  index: number;
  ts: string;
  actor: string;
  track: TelemetryTrack;
  deltaMs: number;
  isSynthetic: boolean;
  severity: Severity;
}

export interface CadenceAnalysis {
  points: CadencePoint[];
  minDeltaMs: number;
  medianDeltaMs: number;
  meanDeltaMs: number;
  burstCount: number; // deltas < 250ms
  syntheticScore: number; // 0..100 probability of non-human/automated speed
  classification: 'Cadencia Humana' | 'Mixta / Automatización Parcial' | 'Cadencia Sintética (IA / Script)';
  summary: string;
}

export interface SigmaRule {
  id: string;
  title: string;
  description: string;
  level: 'low' | 'medium' | 'high' | 'critical';
  tactics: string[];
  yaml: string;
  match: (event: OCSFEvent, windowEvents: OCSFEvent[]) => boolean;
}

export interface HypothesisResult {
  isPatientZeroCorrect: boolean;
  isVectorCorrect: boolean;
  score: number;
  selectedEventId: string | null;
  actualPatientZeroId: string;
  actualPatientZeroSummary: string;
  actualPatientZeroTs: string;
  actualVector: string;
  firstAlertTs: string | null;
  firstLateralOrExfilTs: string | null;
  dwellTimeMs: number;
  breakoutTimeMs: number;
  feedback: string;
}
