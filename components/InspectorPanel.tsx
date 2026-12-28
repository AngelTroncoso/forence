'use client';

import React, { useState } from 'react';
import {
  Crosshair,
  Flag,
  GraduationCap,
  Code2,
  Shield,
  Copy,
  Check,
  AlertTriangle,
} from 'lucide-react';
import { formatTimestampMs } from '@/lib/forensics';
import type { OCSFEvent } from '@/lib/types';

interface InspectorPanelProps {
  event: OCSFEvent | null;
  isPivot: boolean;
  onUseAsPivot: (ev: OCSFEvent) => void;
  isPatientZeroGuess: boolean;
  onTogglePatientZeroGuess: (ev: OCSFEvent) => void;
  revealGroundTruth: boolean;
}

function severityBadge(sev: OCSFEvent['severity']) {
  const styles: Record<OCSFEvent['severity'], string> = {
    critical: 'border-red-500/50 bg-red-500/15 text-red-300',
    high: 'border-orange-500/50 bg-orange-500/15 text-orange-300',
    medium: 'border-amber-500/50 bg-amber-500/15 text-amber-300',
    low: 'border-sky-500/40 bg-sky-500/10 text-sky-300',
    info: 'border-slate-500/40 bg-slate-500/10 text-slate-300',
  };
  return (
    <span className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${styles[sev]}`}>
      {sev}
    </span>
  );
}

export function InspectorPanel({
  event,
  isPivot,
  onUseAsPivot,
  isPatientZeroGuess,
  onTogglePatientZeroGuess,
  revealGroundTruth,
}: InspectorPanelProps) {
  const [copied, setCopied] = useState(false);

  if (!event) {
    return (
      <aside className="flex h-full flex-col rounded-lg border border-soc-border bg-soc-panel p-4">
        <div className="border-b border-soc-border pb-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-soc-text">
            Inspector de Evento (OCSF)
          </h2>
        </div>
        <div className="flex flex-1 flex-col items-center justify-center text-center text-xs text-soc-muted px-4">
          <Code2 className="mb-2 h-8 w-8 text-soc-borderStrong" />
          <p>Haz clic en cualquier punto de la línea de tiempo o fila de la tabla para inspeccionar su payload OCSF y su contexto educativo.</p>
        </div>
      </aside>
    );
  }

  const displayPayload = {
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
    ...(revealGroundTruth ? { is_malicious: event.is_malicious } : { is_malicious: '[oculto hasta evaluar]' }),
    prev_hash: event.prev_hash,
    integrity_sha256: event.integrity_sha256,
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(displayPayload, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard API may fail in insecure contexts; silently ignore
    }
  };

  return (
    <aside className="flex h-full flex-col rounded-lg border border-soc-border bg-soc-panel overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-soc-border bg-soc-panelAlt/70 px-3 py-2">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-soc-text">
            Inspector · <span className="font-mono text-cyan-300">{event.id}</span>
          </h2>
          <p className="font-mono text-[10px] text-soc-muted">
            {formatTimestampMs(event.ts)} UTC
          </p>
        </div>
        {severityBadge(event.severity)}
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3 text-xs">
        {event.tampered && (
          <div className="flex items-start gap-2 rounded-md border border-red-500/50 bg-red-500/15 p-2 text-[11px] text-red-200">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-red-300" />
            <span>
              <strong>Evidencia manipulada:</strong> un campo de este evento fue alterado manualmente. Ejecuta la verificación SHA-256 en el panel izquierdo.
            </span>
          </div>
        )}

        {/* Summary & Quick Meta */}
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-soc-text leading-snug">{event.summary}</p>
          <div className="grid grid-cols-2 gap-1.5 text-[10px]">
            <div className="rounded border border-soc-border bg-soc-bg p-1.5">
              <span className="text-soc-muted block">Carril</span>
              <span className="font-medium text-soc-text">{event.track}</span>
            </div>
            <div className="rounded border border-soc-border bg-soc-bg p-1.5">
              <span className="text-soc-muted block">Táctica MITRE</span>
              <span className="font-medium text-cyan-300">
                {event.mitre_tactic}
                {event.mitre_technique ? ` (${event.mitre_technique})` : ''}
              </span>
            </div>
            <div className="rounded border border-soc-border bg-soc-bg p-1.5">
              <span className="text-soc-muted block">Actor</span>
              <span className="font-mono text-soc-text break-all">{event.actor}</span>
            </div>
            <div className="rounded border border-soc-border bg-soc-bg p-1.5">
              <span className="text-soc-muted block">Host</span>
              <span className="font-mono text-soc-text break-all">{event.host}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onUseAsPivot(event)}
            className={`flex items-center justify-center gap-1.5 rounded-md border py-1.5 text-[11px] font-medium transition ${
              isPivot
                ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                : 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20'
            }`}
          >
            <Crosshair className="h-3.5 w-3.5" />
            <span>{isPivot ? 'Pivote t0 activo' : 'Usar como pivote t0'}</span>
          </button>

          <button
            type="button"
            onClick={() => onTogglePatientZeroGuess(event)}
            className={`flex items-center justify-center gap-1.5 rounded-md border py-1.5 text-[11px] font-medium transition ${
              isPatientZeroGuess
                ? 'border-violet-400 bg-violet-500/25 text-violet-100'
                : 'border-violet-500/40 bg-violet-500/10 text-violet-300 hover:bg-violet-500/20'
            }`}
          >
            <Flag className="h-3.5 w-3.5" />
            <span>{isPatientZeroGuess ? 'Paciente Cero' : 'Marcar P. Cero'}</span>
          </button>
        </div>

        {/* Educational Mode */}
        <div className="rounded-xl border border-cyan-500/35 bg-gradient-to-b from-cyan-950/35 to-soc-bg p-3 space-y-2">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-cyan-200">
            <GraduationCap className="h-4 w-4 text-amber-300" />
            <span>¿Qué pasó aquí? (Explicación fácil)</span>
          </div>
          <p className="text-[11px] leading-relaxed text-soc-text/95">
            {event.education}
          </p>
          <div className="flex items-start gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-950/25 p-2 text-[10px] text-emerald-100">
            <Shield className="h-3.5 w-3.5 shrink-0 mt-0.5 text-emerald-300" />
            <span>
              <strong className="text-emerald-300">Tip para defenderse:</strong> {event.defense_tip}
            </span>
          </div>
        </div>

        {/* Raw OCSF JSON */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-soc-muted">
              <Code2 className="h-3.5 w-3.5" /> Payload OCSF Simplificado
            </span>
            <button
              type="button"
              onClick={handleCopyJson}
              className="flex items-center gap-1 text-[10px] font-mono text-cyan-400 hover:underline"
            >
              {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              {copied ? 'Copiado' : 'Copiar'}
            </button>
          </div>
          <pre className="max-h-56 overflow-auto rounded-md border border-soc-border bg-soc-bg p-2.5 font-mono text-[10px] leading-relaxed text-slate-300">
            {JSON.stringify(displayPayload, null, 2)}
          </pre>
        </div>
      </div>
    </aside>
  );
}
