import type { IntegrityCheckResult, OCSFEvent } from './types';

export const GENESIS_HASH = '0000000000000000000000000000000000000000000000000000000000000000';

/**
 * Canonical string of the immutable OCSF core fields used to compute SHA-256.
 * Using explicit field ordering ensures deterministic hashes across browsers/Node.
 */
export function buildCanonicalPayload(
  event: Pick<
    OCSFEvent,
    | 'id'
    | 'ts'
    | 'scenario'
    | 'track'
    | 'severity'
    | 'actor'
    | 'host'
    | 'action'
    | 'artifact'
    | 'mitre_tactic'
    | 'is_malicious'
    | 'prev_hash'
  >
): string {
  return JSON.stringify({
    id: event.id,
    ts: event.ts,
    scenario: event.scenario,
    track: event.track,
    severity: event.severity,
    actor: event.actor,
    host: event.host,
    action: event.action,
    artifact: event.artifact,
    mitre_tactic: event.mitre_tactic,
    is_malicious: event.is_malicious,
    prev_hash: event.prev_hash,
  });
}

function bufferToHex(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let hex = '';
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }
  return hex;
}

/**
 * Pure Web Crypto API SHA-256 helper (works natively in modern browsers & Vercel Edge Runtime).
 */
export async function sha256Hex(input: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(input);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return bufferToHex(digest);
}

/**
 * Computes the integrity_sha256 for an event linked to prev_hash.
 */
export async function computeEventHash(
  event: Omit<OCSFEvent, 'integrity_sha256' | 'prev_hash'>,
  prevHash: string
): Promise<string> {
  const canonical = buildCanonicalPayload({
    id: event.id,
    ts: event.ts,
    scenario: event.scenario,
    track: event.track,
    severity: event.severity,
    actor: event.actor,
    host: event.host,
    action: event.action,
    artifact: event.artifact,
    mitre_tactic: event.mitre_tactic,
    is_malicious: event.is_malicious,
    prev_hash: prevHash,
  });
  return sha256Hex(canonical);
}

/**
 * Signs an entire ordered array of events into a tamper-evident SHA-256 hash chain.
 */
export async function signEventChain(
  events: Omit<OCSFEvent, 'integrity_sha256' | 'prev_hash'>[]
): Promise<OCSFEvent[]> {
  const signed: OCSFEvent[] = [];
  let prevHash = GENESIS_HASH;

  for (const raw of events) {
    const integrity_sha256 = await computeEventHash(raw, prevHash);
    signed.push({
      ...raw,
      prev_hash: prevHash,
      integrity_sha256,
    });
    prevHash = integrity_sha256;
  }

  return signed;
}

/**
 * Recalculates every SHA-256 hash in the chain and verifies prev_hash linkage.
 */
export async function verifyEventChain(events: OCSFEvent[]): Promise<IntegrityCheckResult> {
  let expectedPrevHash = GENESIS_HASH;
  let validCount = 0;
  let brokenAtId: string | null = null;
  let brokenAtIndex: number | null = null;
  let brokenReason: string | null = null;
  const details: IntegrityCheckResult['details'] = [];

  for (let i = 0; i < events.length; i++) {
    const ev = events[i];
    const prevMatches = ev.prev_hash === expectedPrevHash;
    const canonical = buildCanonicalPayload({
      id: ev.id,
      ts: ev.ts,
      scenario: ev.scenario,
      track: ev.track,
      severity: ev.severity,
      actor: ev.actor,
      host: ev.host,
      action: ev.action,
      artifact: ev.artifact,
      mitre_tactic: ev.mitre_tactic,
      is_malicious: ev.is_malicious,
      prev_hash: ev.prev_hash,
    });
    const expectedHash = await sha256Hex(canonical);
    const hashMatches = ev.integrity_sha256 === expectedHash;
    const isValid = prevMatches && hashMatches;

    if (isValid) {
      validCount++;
    } else if (brokenAtId === null) {
      brokenAtId = ev.id;
      brokenAtIndex = i;
      if (!hashMatches) {
        brokenReason = `El contenido del evento ${ev.id} fue alterado: su SHA-256 recalculado (${expectedHash.slice(0, 12)}…) no coincide con el hash almacenado (${ev.integrity_sha256.slice(0, 12)}…).`;
      } else {
        brokenReason = `Se rompió el enlace prev_hash en el evento ${ev.id}: esperaba ${expectedPrevHash.slice(0, 12)}… pero encontró ${ev.prev_hash.slice(0, 12)}….`;
      }
    }

    details.push({
      id: ev.id,
      index: i,
      expectedPrevHash,
      actualPrevHash: ev.prev_hash,
      expectedHash,
      actualHash: ev.integrity_sha256,
      valid: isValid,
    });

    expectedPrevHash = ev.integrity_sha256;
  }

  return {
    checkedAt: new Date().toISOString(),
    totalEvents: events.length,
    validCount,
    isIntact: brokenAtId === null,
    brokenAtId,
    brokenAtIndex,
    brokenReason,
    details,
  };
}

/**
 * Exports captured events to RFC-style JSON Lines (.jsonl).
 */
export function eventsToJsonl(events: OCSFEvent[]): string {
  return events.map((ev) => JSON.stringify(ev)).join('\n');
}

/**
 * Parses a .jsonl file back into OCSFEvent objects (preserving hashes so integrity can be verified).
 */
export function parseJsonlToEvents(content: string): {
  events: OCSFEvent[];
  error: string | null;
} {
  const lines = content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { events: [], error: 'El archivo .jsonl está vacío.' };
  }

  const parsed: OCSFEvent[] = [];
  for (let i = 0; i < lines.length; i++) {
    try {
      const obj = JSON.parse(lines[i]) as Partial<OCSFEvent>;
      if (
        !obj.id ||
        !obj.ts ||
        !obj.scenario ||
        !obj.track ||
        !obj.integrity_sha256 ||
        !obj.prev_hash
      ) {
        return {
          events: [],
          error: `Línea ${i + 1} no cumple el esquema OCSF simplificado requerido.`,
        };
      }
      parsed.push(obj as OCSFEvent);
    } catch {
      return {
        events: [],
        error: `JSON inválido en la línea ${i + 1}.`,
      };
    }
  }

  return { events: parsed, error: null };
}
