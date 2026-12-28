import type {
  CadenceAnalysis,
  CadencePoint,
  HypothesisResult,
  OCSFEvent,
  ScenarioDefinition,
  SigmaRule,
} from './types';

export const SIGMA_RULES: SigmaRule[] = [
  {
    id: 'sigma-ai-burst',
    title: 'Ráfaga Sub-Segundo (AI-Speed Execution)',
    description: 'Detecta acciones de ejecución, descubrimiento o escalada ocurridas en menos de 250 ms respecto al evento previo.',
    level: 'critical',
    tactics: ['Discovery', 'Credential Access', 'Privilege Escalation', 'Lateral Movement', 'Exfiltration'],
    yaml: `title: AI-Speed Automated Action Burst
status: experimental
logsource:
  category: ocsf_unified_stream
detection:
  selection:
    mitre_tactic:
      - Discovery
      - Credential Access
      - Privilege Escalation
      - Lateral Movement
  condition: selection and delta_t_ms < 250
level: critical`,
    match: (ev, windowEvents) => {
      const idx = windowEvents.findIndex((item) => item.id === ev.id);
      if (idx <= 0) return false;
      const dt = Date.parse(ev.ts) - Date.parse(windowEvents[idx - 1].ts);
      return dt >= 0 && dt < 250 && ev.mitre_tactic !== 'Legitimate Activity';
    },
  },
  {
    id: 'sigma-oauth-abuse',
    title: 'Abuso de Token / Consentimiento OAuth',
    description: 'Identifica consentimientos ilícitos de apps de terceros y reutilización anómala de tokens de sesión.',
    level: 'high',
    tactics: ['Initial Access', 'Defense Evasion', 'Persistence'],
    yaml: `title: Suspicious OAuth Consent or Token Replay
logsource:
  product: idp_cloud
detection:
  selection:
    action|contains:
      - oauth.consent
      - oauth.token.replay
      - api.mail.rule_create
  condition: selection
level: high`,
    match: (ev) =>
      ev.action.includes('oauth.') ||
      ev.action.includes('api.mail.rule_create') ||
      ev.artifact.toLowerCase().includes('oauth'),
  },
  {
    id: 'sigma-mcp-injection',
    title: 'Prompt Injection o Lectura de Secretos vía MCP',
    description: 'Detecta herramientas MCP leyendo archivos sensibles (.env) o ingiriendo instrucciones ocultas.',
    level: 'critical',
    tactics: ['Initial Access', 'Credential Access', 'Exfiltration'],
    yaml: `title: MCP Indirect Prompt Injection & Secret Read
logsource:
  category: ai_agent_mcp
detection:
  selection:
    track: "Agentes IA / MCP"
    action|contains:
      - prompt_injection
      - read_file
  condition: selection
level: critical`,
    match: (ev) =>
      ev.action.includes('prompt_injection') ||
      ev.action.includes('mcp.tool.read_file') ||
      ev.artifact.includes('.env.production'),
  },
  {
    id: 'sigma-rmm-lotl',
    title: 'RMM No Autorizado o Persistencia LOTL',
    description: 'Detecta instalaciones de software RMM firmado, tareas programadas sospechosas y PowerShell oculto.',
    level: 'high',
    tactics: ['Initial Access', 'Persistence', 'Command and Control', 'Discovery'],
    yaml: `title: Unauthorized RMM & Living-off-the-Land
logsource:
  category: process_creation
detection:
  selection:
    action|contains:
      - rmm.install
      - net.rmm.relay
      - lotl.schtasks
      - lotl.powershell
  condition: selection
level: high`,
    match: (ev) =>
      ev.action.includes('rmm.') ||
      ev.action.includes('lotl.') ||
      ev.artifact.toLowerCase().includes('meshagent'),
  },
  {
    id: 'sigma-exfil-first',
    title: 'Exfiltración Cloud / Goteo HTTP sin Cifrado',
    description: 'Identifica enumeración y descarga masiva de buckets o exfiltración por fragmentos HTTPS pequeños.',
    level: 'critical',
    tactics: ['Discovery', 'Exfiltration', 'Collection'],
    yaml: `title: Exfiltration-First or Low-and-Slow HTTP Drip
logsource:
  category: network_or_cloud_storage
detection:
  selection:
    action|contains:
      - s3.list
      - s3.get
      - s3.exfil
      - http.get.chunk
      - net.egress.burst
      - api.drive.bulk_read
  condition: selection
level: critical`,
    match: (ev) =>
      ev.action.includes('s3.') ||
      ev.action.includes('http.get.chunk') ||
      ev.action.includes('net.egress.burst') ||
      ev.action.includes('api.drive.bulk_read'),
  },
];

export const MITRE_TACTICS_LIST = [
  'All',
  'Initial Access',
  'Discovery',
  'Credential Access',
  'Privilege Escalation',
  'Defense Evasion',
  'Persistence',
  'Command and Control',
  'Collection',
  'Lateral Movement',
  'Exfiltration',
];

/**
 * 1. Retro-IOC Search: finds every event matching a hash, IP, token, actor, path or artifact.
 */
export function runRetroIocSearch(events: OCSFEvent[], query: string): {
  matches: OCSFEvent[];
  earliestTs: string | null;
  latestTs: string | null;
  dwellTimeMs: number;
} {
  const q = query.trim().toLowerCase();
  if (!q) {
    return { matches: [], earliestTs: null, latestTs: null, dwellTimeMs: 0 };
  }

  const matches = events.filter((ev) => {
    const haystack = [
      ev.id,
      ev.actor,
      ev.host,
      ev.action,
      ev.artifact,
      ev.mitre_tactic,
      ev.summary,
      ev.integrity_sha256,
      ...(ev.ioc_tags ?? []),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });

  if (matches.length === 0) {
    return { matches: [], earliestTs: null, latestTs: null, dwellTimeMs: 0 };
  }

  const sorted = [...matches].sort((a, b) => Date.parse(a.ts) - Date.parse(b.ts));
  const earliestTs = sorted[0].ts;
  const latestTs = sorted[sorted.length - 1].ts;
  const dwellTimeMs = Math.max(0, Date.parse(latestTs) - Date.parse(earliestTs));

  return { matches: sorted, earliestTs, latestTs, dwellTimeMs };
}

/**
 * 2. Temporal Pivot: returns all events within [t0 - deltaMs, t0 + deltaMs].
 */
export function runTemporalPivot(
  events: OCSFEvent[],
  pivotEvent: OCSFEvent | null,
  windowMs: number
): OCSFEvent[] {
  if (!pivotEvent) return events;
  const t0 = Date.parse(pivotEvent.ts);
  return events.filter((ev) => Math.abs(Date.parse(ev.ts) - t0) <= windowMs);
}

/**
 * 3. Synthetic Cadence Analysis (AI-Fingerprint): computes Δt between consecutive events.
 */
export function analyzeCadence(events: OCSFEvent[]): CadenceAnalysis {
  if (events.length < 2) {
    return {
      points: [],
      minDeltaMs: 0,
      medianDeltaMs: 0,
      meanDeltaMs: 0,
      burstCount: 0,
      syntheticScore: 0,
      classification: 'Cadencia Humana',
      summary: 'Se requieren al menos 2 eventos en la ventana capturada para calcular Δt.',
    };
  }

  const sorted = [...events].sort((a, b) => Date.parse(a.ts) - Date.parse(b.ts));
  const points: CadencePoint[] = [];
  const deltas: number[] = [];

  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1];
    const curr = sorted[i];
    const deltaMs = Math.max(0, Date.parse(curr.ts) - Date.parse(prev.ts));
    deltas.push(deltaMs);
    points.push({
      eventId: curr.id,
      index: i,
      ts: curr.ts,
      actor: curr.actor,
      track: curr.track,
      deltaMs,
      isSynthetic: deltaMs < 250,
      severity: curr.severity,
    });
  }

  const sortedDeltas = [...deltas].sort((a, b) => a - b);
  const minDeltaMs = sortedDeltas[0];
  const medianDeltaMs = sortedDeltas[Math.floor(sortedDeltas.length / 2)];
  const meanDeltaMs = Math.round(deltas.reduce((acc, d) => acc + d, 0) / deltas.length);
  const burstCount = deltas.filter((d) => d < 250).length;
  const burstRatio = burstCount / deltas.length;

  let syntheticScore = Math.round(Math.min(100, burstRatio * 120 + (minDeltaMs < 150 ? 25 : 0)));
  if (burstCount === 0 && minDeltaMs >= 1000) {
    syntheticScore = Math.min(syntheticScore, 22);
  }

  let classification: CadenceAnalysis['classification'] = 'Cadencia Humana';
  let summary =
    'Los intervalos entre acciones superan el segundo, compatibles con un operador humano o telemetría periódica estándar.';

  if (syntheticScore >= 60) {
    classification = 'Cadencia Sintética (IA / Script)';
    summary = `Se detectaron ${burstCount} transiciones sub-segundo (< 250 ms), con un mínimo de ${minDeltaMs} ms. Altamente consistente con un agente ofensivo autónomo o script automatizado.`;
  } else if (syntheticScore >= 28) {
    classification = 'Mixta / Automatización Parcial';
    summary = `Existen picos breves (${burstCount} eventos < 250 ms) mezclados con tráfico humano o pausas artificiales (low-and-slow).`;
  }

  return {
    points,
    minDeltaMs,
    medianDeltaMs,
    meanDeltaMs,
    burstCount,
    syntheticScore,
    classification,
    summary,
  };
}

/**
 * 4. Sigma/TTP Filter: filters by MITRE tactic and/or active Sigma rule IDs.
 */
export function runSigmaFilter(
  events: OCSFEvent[],
  selectedTactic: string,
  activeRuleIds: string[]
): OCSFEvent[] {
  const activeRules = SIGMA_RULES.filter((r) => activeRuleIds.includes(r.id));
  return events.filter((ev) => {
    const tacticMatch = selectedTactic === 'All' || ev.mitre_tactic === selectedTactic;
    if (!tacticMatch) return false;
    if (activeRules.length === 0) return true;
    return activeRules.some((rule) => rule.match(ev, events));
  });
}

/**
 * Formats millisecond durations nicely for DFIR metrics.
 */
export function formatDuration(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)} ms`;
  if (ms < 60_000) return `${(ms / 1000).toFixed(2)} s`;
  const mins = Math.floor(ms / 60_000);
  const secs = ((ms % 60_000) / 1000).toFixed(1);
  return `${mins}m ${secs}s`;
}

/**
 * Formats an ISO timestamp to HH:MM:SS.mmm UTC.
 */
export function formatTimestampMs(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  const ss = String(d.getUTCSeconds()).padStart(2, '0');
  const ms = String(d.getUTCMilliseconds()).padStart(3, '0');
  return `${hh}:${mm}:${ss}.${ms}`;
}

/**
 * Evaluates student hypothesis (Patient Zero + Initial Vector).
 */
export function evaluateHypothesis(
  allEvents: OCSFEvent[],
  scenario: ScenarioDefinition,
  selectedEventId: string | null,
  selectedVector: string
): HypothesisResult | null {
  const patientZero = allEvents.find((e) => e.is_patient_zero);
  if (!patientZero) return null;

  const firstAlert = allEvents.find((e) => e.is_detection_alert) ?? allEvents[allEvents.length - 1];
  const firstPivot =
    allEvents.find(
      (e) =>
        e.is_malicious &&
        !e.is_patient_zero &&
        (e.mitre_tactic === 'Lateral Movement' || e.mitre_tactic === 'Exfiltration')
    ) ?? firstAlert;

  const pzTime = Date.parse(patientZero.ts);
  const alertTime = Date.parse(firstAlert.ts);
  const pivotTime = Date.parse(firstPivot.ts);

  const dwellTimeMs = Math.max(0, alertTime - pzTime);
  const breakoutTimeMs = Math.max(0, pivotTime - pzTime);

  const isPatientZeroCorrect = selectedEventId === patientZero.id;
  const isVectorCorrect = selectedVector === scenario.initialVector;

  let score = 0;
  if (isPatientZeroCorrect) score += 60;
  if (isVectorCorrect) score += 40;

  let feedback = '';
  if (isPatientZeroCorrect && isVectorCorrect) {
    feedback =
      '¡Excelente investigación DFIR! Identificaste con precisión tanto el evento Paciente Cero como el Vector Inicial antes de la alerta SOC.';
  } else if (isPatientZeroCorrect) {
    feedback =
      'Buen trabajo encontrando el evento Paciente Cero en la línea de tiempo, pero revisa el Vector Inicial exacto que describe el mecanismo de entrada.';
  } else if (isVectorCorrect) {
    feedback =
      'Acertaste el Vector Inicial del incidente, pero el evento que marcaste no es el primer registro malicioso. Rebobina más atrás desde la alerta t0.';
  } else {
    feedback =
      'Hipótesis incompleta. Usa Retro-IOC y Pivoting Temporal desde la alerta crítica hacia atrás para encontrar el primer indicio anómalo.';
  }

  return {
    isPatientZeroCorrect,
    isVectorCorrect,
    score,
    selectedEventId,
    actualPatientZeroId: patientZero.id,
    actualPatientZeroSummary: patientZero.summary,
    actualPatientZeroTs: patientZero.ts,
    actualVector: scenario.initialVector,
    firstAlertTs: firstAlert.ts,
    firstLateralOrExfilTs: firstPivot.ts,
    dwellTimeMs,
    breakoutTimeMs,
    feedback,
  };
}
