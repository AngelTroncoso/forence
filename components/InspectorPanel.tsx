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
  Search,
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
    critical: 'border-rose-400/70 bg-rose-500/25 text-rose-200',
    high: 'border-orange-400/70 bg-orange-500/25 text-orange-200',
    medium: 'border-amber-400/70 bg-amber-500/25 text-amber-200',
    low: 'border-sky-400/60 bg-sky-500/20 text-sky-200',
    info: 'border-slate-500/60 bg-slate-500/20 text-slate-200',
  };
  return (
    <span
      className={`anime-badge rounded-full border-2 px-2 py-0.5 font-mono text-[10px] font-black uppercase ${styles[sev]}`}
    >
      {sev}
    </span>
  );
}

function KiraAvatar() {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-cyan-300 bg-cyan-900 text-lg"
        aria-hidden="true"
      >
        🕵️‍♀️
      </span>
    );
  }

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src="/game/hero-detective.jpg"
      alt="Kira"
      onError={() => setFailed(true)}
      className="h-9 w-9 shrink-0 rounded-full border-2 border-cyan-300 object-cover object-top shadow-[0_0_10px_rgba(34,211,238,0.5)]"
    />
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
      <aside className="anime-panel anime-panel-cyan flex h-full flex-col overflow-hidden rounded-2xl border-2 border-cyan-400/40 bg-soc-panel/95 shadow-[4px_4px_0_rgba(34,211,238,0.22)]">
        <div className="flex items-center gap-2 border-b-2 border-slate-800/90 bg-gradient-to-r from-cyan-950/60 to-soc-panelAlt px-3.5 py-2.5">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl border-2 border-cyan-400/50 bg-cyan-500/20 text-cyan-200">
            <Search className="h-3.5 w-3.5" />
          </span>
          <h2 className="text-xs font-black uppercase tracking-wider text-white">
            Lupa de Kira · Inspector OCSF
          </h2>
        </div>
        <div className="flex flex-1 flex-col items-center justify-center gap-2 px-5 text-center text-xs text-slate-400">
          <KiraAvatar />
          <p className="font-medium leading-relaxed">
            Haz clic en cualquier burbuja del Escáner Temporal o fila de la Bitácora para que{' '}
            <strong className="text-cyan-200">Kira</strong> analice su pista OCSF.
          </p>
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
    <aside className="anime-panel anime-panel-cyan flex h-full flex-col overflow-hidden rounded-2xl border-2 border-cyan-400/40 bg-soc-panel/95 shadow-[4px_4px_0_rgba(34,211,238,0.22)]">
      {/* Header */}
      <div className="flex items-center justify-between border-b-2 border-slate-800/90 bg-gradient-to-r from-cyan-950/65 via-soc-panelAlt to-violet-950/45 px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl border-2 border-cyan-400/50 bg-cyan-500/20 text-cyan-200">
            <Search className="h-3.5 w-3.5" />
          </span>
          <div>
            <h2 className="text-xs font-black uppercase tracking-wider text-white">
              Lupa de Kira · <span className="font-mono text-cyan-300">{event.id}</span>
            </h2>
            <p className="font-mono text-[10px] font-semibold text-slate-400">
              {formatTimestampMs(event.ts)} UTC · Inspector OCSF
            </p>
          </div>
        </div>
        {severityBadge(event.severity)}
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 space-y-3 overflow-y-auto p-3.5 text-xs">
        {event.tampered && (
          <div className="flex items-start gap-2 rounded-2xl border-2 border-rose-400/60 bg-rose-500/15 p-2.5 text-[11px] text-rose-100">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
            <span>
              <strong>¡Evidencia manipulada!</strong> Un campo de este evento fue alterado. Verifica
              el sello SHA-256 en la Caja de Herramientas.
            </span>
          </div>
        )}

        {/* Summary & Quick Meta */}
        <div className="space-y-2">
          <p className="text-xs font-bold leading-snug text-white">{event.summary}</p>
          <div className="grid grid-cols-2 gap-1.5 text-[10px]">
            <div className="rounded-xl border border-slate-700/80 bg-[#060c16] p-2">
              <span className="block font-bold text-slate-400">Carril</span>
              <span className="font-bold text-white">{event.track}</span>
            </div>
            <div className="rounded-xl border border-slate-700/80 bg-[#060c16] p-2">
              <span className="block font-bold text-slate-400">Táctica MITRE</span>
              <span className="font-bold text-cyan-300">
                {event.mitre_tactic}
                {event.mitre_technique ? ` (${event.mitre_technique})` : ''}
              </span>
            </div>
            <div className="rounded-xl border border-slate-700/80 bg-[#060c16] p-2">
              <span className="block font-bold text-slate-400">Actor</span>
              <span className="break-all font-mono font-semibold text-slate-200">{event.actor}</span>
            </div>
            <div className="rounded-xl border border-slate-700/80 bg-[#060c16] p-2">
              <span className="block font-bold text-slate-400">Host</span>
              <span className="break-all font-mono font-semibold text-slate-200">{event.host}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onUseAsPivot(event)}
            className={`anime-btn flex items-center justify-center gap-1.5 rounded-xl border-2 py-2 text-[11px] font-extrabold transition hover:-translate-y-0.5 ${
              isPivot
                ? 'border-cyan-300 bg-cyan-500/25 text-cyan-100 shadow-[2px_2px_0_rgba(34,211,238,0.35)]'
                : 'border-cyan-400/50 bg-cyan-500/12 text-cyan-200 hover:bg-cyan-500/22'
            }`}
          >
            <Crosshair className="h-3.5 w-3.5" />
            <span>{isPivot ? 'Pivote t0 activo' : 'Usar como pivote t0'}</span>
          </button>

          <button
            type="button"
            onClick={() => onTogglePatientZeroGuess(event)}
            className={`anime-btn flex items-center justify-center gap-1.5 rounded-xl border-2 py-2 text-[11px] font-extrabold transition hover:-translate-y-0.5 ${
              isPatientZeroGuess
                ? 'border-violet-300 bg-violet-500/25 text-violet-100 shadow-[2px_2px_0_rgba(167,139,250,0.35)]'
                : 'border-violet-400/50 bg-violet-500/12 text-violet-200 hover:bg-violet-500/22'
            }`}
          >
            <Flag className="h-3.5 w-3.5" />
            <span>{isPatientZeroGuess ? 'Paciente Cero' : 'Marcar P. Cero'}</span>
          </button>
        </div>

        {/* Educational Mode with Kira Avatar */}
        <div className="space-y-2.5 rounded-2xl border-2 border-cyan-400/45 bg-gradient-to-br from-cyan-950/45 via-[#07111e] to-violet-950/30 p-3 shadow-[3px_3px_0_rgba(34,211,238,0.18)]">
          <div className="flex items-center gap-2.5">
            <KiraAvatar />
            <div className="min-w-0 leading-tight">
              <div className="flex items-center gap-1 text-[11px] font-black text-cyan-100">
                <GraduationCap className="h-3.5 w-3.5 text-amber-300" />
                <span>¿Qué pasó aquí? (Explicación fácil)</span>
              </div>
              <p className="text-[10px] font-bold text-cyan-300/90">
                Nota de campo de Kira
              </p>
            </div>
          </div>

          <p className="text-[11px] leading-relaxed text-slate-100">{event.education}</p>

          <div className="flex items-start gap-2 rounded-xl border border-emerald-400/40 bg-emerald-950/30 p-2.5 text-[10px] text-emerald-100">
            <Shield className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-300" />
            <span>
              <strong className="text-emerald-300">Tip para defenderse:</strong>{' '}
              {event.defense_tip}
            </span>
          </div>
        </div>

        {/* Raw OCSF JSON */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-slate-400">
              <Code2 className="h-3.5 w-3.5 text-cyan-400" /> Payload OCSF Simplificado
            </span>
            <button
              type="button"
              onClick={handleCopyJson}
              className="anime-btn inline-flex items-center gap-1 rounded-lg border border-cyan-400/35 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] font-bold text-cyan-200 hover:bg-cyan-500/20"
            >
              {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              {copied ? 'Copiado' : 'Copiar'}
            </button>
          </div>
          <pre className="max-h-56 overflow-auto rounded-2xl border-2 border-slate-800 bg-[#040810] p-3 font-mono text-[10px] leading-relaxed text-slate-300">
            {JSON.stringify(displayPayload, null, 2)}
          </pre>
        </div>
      </div>
    </aside>
  );
}
