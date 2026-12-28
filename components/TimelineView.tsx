'use client';

import React, { useMemo } from 'react';
import {
  Clock,
  AlertTriangle,
  Crosshair,
  Flag,
  Sparkles,
} from 'lucide-react';
import { TELEMETRY_TRACKS } from '@/lib/scenarios';
import { formatDuration, formatTimestampMs } from '@/lib/forensics';
import type { OCSFEvent, Severity, TelemetryTrack } from '@/lib/types';

interface TimelineViewProps {
  events: OCSFEvent[]; // all captured events up to stream head
  highlightedIds: Set<string>; // events matching current forensic filter
  isFilterActive: boolean;
  selectedEventId: string | null;
  onSelectEvent: (event: OCSFEvent) => void;
  pivotEvent: OCSFEvent | null;
  pivotWindowMs: number;
  pivotActive: boolean;
  patientZeroGuessId: string | null;
  scrubberRatio: number; // 0..1
  onChangeScrubber: (ratio: number) => void;
}

const TRACK_META: Record<
  TelemetryTrack,
  { emoji: string; shortLabel: string; friendly: string; accent: string; badge: string; laneBg: string }
> = {
  Identidad: {
    emoji: '🔑',
    shortLabel: 'Llaves',
    friendly: 'Llaves y accesos',
    accent: 'text-sky-200',
    badge: 'bg-sky-500/20 border-sky-400/60 shadow-[2px_2px_0_rgba(56,189,248,0.28)]',
    laneBg: 'bg-sky-500/[0.03]',
  },
  'Procesos / RMM': {
    emoji: '💻',
    shortLabel: 'Programas',
    friendly: 'Programas en el PC',
    accent: 'text-amber-200',
    badge: 'bg-amber-500/20 border-amber-400/60 shadow-[2px_2px_0_rgba(245,158,11,0.28)]',
    laneBg: 'bg-amber-500/[0.03]',
  },
  'Agentes IA / MCP': {
    emoji: '🤖',
    shortLabel: 'Robots IA',
    friendly: 'Ayudantes IA',
    accent: 'text-violet-200',
    badge: 'bg-violet-500/20 border-violet-400/60 shadow-[2px_2px_0_rgba(167,139,250,0.3)]',
    laneBg: 'bg-violet-500/[0.03]',
  },
  'Red / Exfiltración': {
    emoji: '🌐',
    shortLabel: 'Internet',
    friendly: 'Internet y salida',
    accent: 'text-cyan-200',
    badge: 'bg-cyan-500/20 border-cyan-400/60 shadow-[2px_2px_0_rgba(34,211,238,0.28)]',
    laneBg: 'bg-cyan-500/[0.03]',
  },
};

function severityColor(sev: Severity): string {
  switch (sev) {
    case 'critical':
      return 'bg-gradient-to-br from-rose-400 to-red-600 border-rose-100 shadow-[0_0_14px_rgba(244,63,94,0.85)]';
    case 'high':
      return 'bg-gradient-to-br from-amber-300 to-orange-500 border-orange-50 shadow-[0_0_12px_rgba(251,146,60,0.7)]';
    case 'medium':
      return 'bg-gradient-to-br from-yellow-300 to-amber-500 border-amber-50 shadow-[0_0_8px_rgba(251,191,36,0.45)]';
    case 'low':
      return 'bg-gradient-to-br from-sky-300 to-cyan-500 border-sky-50 shadow-[0_0_8px_rgba(56,189,248,0.45)]';
    default:
      return 'bg-gradient-to-br from-slate-300 to-slate-500 border-slate-100/80';
  }
}

export function TimelineView({
  events,
  highlightedIds,
  isFilterActive,
  selectedEventId,
  onSelectEvent,
  pivotEvent,
  pivotWindowMs,
  pivotActive,
  patientZeroGuessId,
  scrubberRatio,
  onChangeScrubber,
}: TimelineViewProps) {
  const { minTs, maxTs, spanMs, deltas } = useMemo(() => {
    if (events.length === 0) {
      return {
        minTs: 0,
        maxTs: 1,
        spanMs: 1,
        deltas: [] as { id: string; x: number; deltaMs: number; synthetic: boolean }[],
      };
    }
    const timestamps = events.map((e) => Date.parse(e.ts));
    const min = Math.min(...timestamps);
    const max = Math.max(...timestamps);
    const span = Math.max(1000, max - min);

    const deltaItems: { id: string; x: number; deltaMs: number; synthetic: boolean }[] = [];
    for (let i = 1; i < events.length; i++) {
      const prevT = Date.parse(events[i - 1].ts);
      const currT = Date.parse(events[i].ts);
      const deltaMs = Math.max(0, currT - prevT);
      const x = ((currT - min) / span) * 100;
      deltaItems.push({
        id: events[i].id,
        x,
        deltaMs,
        synthetic: deltaMs < 250,
      });
    }

    return { minTs: min, maxTs: max, spanMs: span, deltas: deltaItems };
  }, [events]);

  const scrubberTs = minTs + scrubberRatio * spanMs;

  const pivotBand = useMemo(() => {
    if (!pivotActive || !pivotEvent || events.length === 0) return null;
    const t0 = Date.parse(pivotEvent.ts);
    const startPct = Math.max(0, ((t0 - pivotWindowMs - minTs) / spanMs) * 100);
    const endPct = Math.min(100, ((t0 + pivotWindowMs - minTs) / spanMs) * 100);
    const centerPct = Math.max(0, Math.min(100, ((t0 - minTs) / spanMs) * 100));
    return { startPct, widthPct: Math.max(1, endPct - startPct), centerPct };
  }, [pivotActive, pivotEvent, pivotWindowMs, minTs, spanMs, events.length]);

  const toPercent = (iso: string) => {
    if (events.length <= 1) return 50;
    const pct = ((Date.parse(iso) - minTs) / spanMs) * 100;
    return Math.max(2, Math.min(98, pct));
  };

  const maxDeltaForChart = useMemo(() => {
    if (deltas.length === 0) return 1000;
    return Math.max(1000, ...deltas.map((d) => d.deltaMs));
  }, [deltas]);

  return (
    <section className="anime-panel anime-panel-cyan rounded-2xl border-2 border-cyan-400/40 bg-soc-panel/95 p-3.5 shadow-[4px_4px_0_rgba(34,211,238,0.24)] sm:p-4">
      {/* Header row */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl border-2 border-cyan-400/50 bg-cyan-500/20 text-cyan-200">
            <Clock className="h-4 w-4" />
          </span>
          <h2 className="text-xs font-black uppercase tracking-wider text-white sm:text-sm">
            Escáner Temporal Anime
          </h2>
          <span className="anime-badge inline-flex items-center gap-1 rounded-full border border-violet-400/45 bg-violet-500/15 px-2 py-0.5 text-[10px] font-extrabold text-violet-200">
            <Sparkles className="h-3 w-3" />
            Rebobina el ataque
          </span>
          {events.length > 0 && (
            <span className="rounded-xl border border-slate-700 bg-soc-bg/90 px-2 py-0.5 font-mono text-[10px] font-semibold text-cyan-200">
              {formatTimestampMs(new Date(minTs).toISOString())} →{' '}
              {formatTimestampMs(new Date(maxTs).toISOString())} UTC
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-[10px] font-bold text-slate-300">
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-rose-300/40" /> Crítico
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-orange-400 ring-2 ring-orange-200/40" /> Alto
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-300 ring-2 ring-amber-200/40" /> Medio
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-400" /> Info
          </span>
          {pivotActive && pivotEvent && (
            <span className="anime-badge flex items-center gap-1 rounded-full border border-cyan-400/60 bg-cyan-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-cyan-200">
              <Crosshair className="h-3 w-3" /> t0={pivotEvent.id} ±{formatDuration(pivotWindowMs)}
            </span>
          )}
        </div>
      </div>

      {/* Tracks grid */}
      <div className="relative select-none overflow-hidden rounded-2xl border-2 border-slate-700/80 bg-[#050b14]">
        {TELEMETRY_TRACKS.map((track) => {
          const trackEvents = events.filter((e) => e.track === track);
          const meta = TRACK_META[track];
          return (
            <div
              key={track}
              className={`relative flex h-14 items-center border-b-2 border-slate-800/80 last:border-b-0 ${meta.laneBg}`}
            >
              {/* Left Track Label */}
              <div className="z-10 flex h-full w-44 shrink-0 items-center gap-2 border-r-2 border-slate-800/90 bg-soc-panelAlt/95 px-2.5 sm:w-48">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 text-base ${meta.badge}`}
                  aria-hidden="true"
                >
                  {meta.emoji}
                </span>
                <div className="min-w-0 leading-tight">
                  <div className={`truncate text-xs font-black ${meta.accent}`}>
                    {meta.emoji} {meta.shortLabel}
                  </div>
                  <div className="truncate text-[10px] font-medium text-slate-400">
                    {meta.friendly}
                  </div>
                </div>
              </div>

              {/* Lane Canvas */}
              <div className="relative h-full flex-1">
                {/* Faint gridlines */}
                <div className="pointer-events-none absolute inset-0 flex justify-between opacity-20">
                  <div className="h-full border-l border-dashed border-cyan-500/40" />
                  <div className="h-full border-l border-dashed border-cyan-500/40" />
                  <div className="h-full border-l border-dashed border-cyan-500/40" />
                  <div className="h-full border-l border-dashed border-cyan-500/40" />
                  <div className="h-full border-l border-dashed border-cyan-500/40" />
                </div>

                {/* Pivot window overlay */}
                {pivotBand && (
                  <div
                    className="pointer-events-none absolute top-0 bottom-0 border-x-2 border-cyan-300/60 bg-cyan-400/12"
                    style={{
                      left: `${pivotBand.startPct}%`,
                      width: `${pivotBand.widthPct}%`,
                    }}
                  />
                )}

                {/* Pivot center line */}
                {pivotBand && (
                  <div
                    className="pointer-events-none absolute top-0 bottom-0 border-l-2 border-dashed border-cyan-200 shadow-[0_0_12px_rgba(34,211,238,0.85)]"
                    style={{ left: `${pivotBand.centerPct}%` }}
                  />
                )}

                {/* Scrubber playhead beam */}
                {events.length > 0 && (
                  <div
                    className="pointer-events-none absolute top-0 bottom-0 z-10 w-[3px] -translate-x-1/2 bg-gradient-to-b from-amber-300 via-cyan-300 to-amber-300 shadow-[0_0_14px_rgba(251,191,36,0.9),0_0_24px_rgba(34,211,238,0.65)]"
                    style={{ left: `${Math.max(0.8, Math.min(99.2, scrubberRatio * 100))}%` }}
                  />
                )}

                {/* Event Bubbles */}
                {trackEvents.map((ev) => {
                  const leftPct = toPercent(ev.ts);
                  const isSelected = ev.id === selectedEventId;
                  const isPivot = pivotActive && pivotEvent?.id === ev.id;
                  const isPzGuess = patientZeroGuessId === ev.id;
                  const isDimmed = isFilterActive && !highlightedIds.has(ev.id);
                  const isPastScrubber = Date.parse(ev.ts) > scrubberTs + 50;

                  return (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => onSelectEvent(ev)}
                      style={{ left: `${leftPct}%` }}
                      title={`${ev.id} · ${formatTimestampMs(ev.ts)} · ${ev.summary}`}
                      className={`group absolute top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 transition-all duration-150 ${
                        isDimmed
                          ? 'scale-75 opacity-20 hover:opacity-85'
                          : isPastScrubber
                            ? 'opacity-45'
                            : 'opacity-100'
                      }`}
                    >
                      <span
                        className={`flex items-center justify-center rounded-full border-2 transition-transform duration-150 group-hover:scale-125 group-hover:ring-4 group-hover:ring-cyan-300/45 ${
                          isSelected
                            ? 'h-6 w-6 scale-125 ring-4 ring-white/90'
                            : ev.is_detection_alert
                              ? 'h-6 w-6 animate-pulse'
                              : 'h-4 w-4'
                        } ${severityColor(ev.severity)} ${
                          ev.tampered ? 'ring-2 ring-red-400 ring-offset-2 ring-offset-[#050b14]' : ''
                        }`}
                      >
                        {ev.is_detection_alert && !isSelected && (
                          <AlertTriangle className="h-3 w-3 text-white drop-shadow" />
                        )}
                      </span>
                      {isPzGuess && (
                        <Flag className="absolute -top-4 left-1/2 h-3.5 w-3.5 -translate-x-1/2 fill-violet-400 text-violet-200 drop-shadow-[0_0_6px_rgba(167,139,250,0.9)]" />
                      )}
                      {isPivot && (
                        <span className="absolute -bottom-4 left-1/2 -translate-x-1/2 rounded bg-cyan-400 px-1 font-mono text-[8px] font-black text-slate-950 shadow">
                          t0
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive Scrubber Control */}
      <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl border-2 border-slate-800/90 bg-[#060c16] px-3 py-2">
        <div className="flex w-44 shrink-0 items-center justify-between font-mono text-[11px] font-bold">
          <span className="text-cyan-300">⏱️ Cabezal</span>
          <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-amber-200 border border-amber-400/40">
            {events.length > 0 ? formatTimestampMs(new Date(scrubberTs).toISOString()) : '--:--:--.---'}
          </span>
        </div>
        <div className="relative flex-1 min-w-[140px]">
          <input
            type="range"
            aria-label="Cabezal de línea de tiempo forense"
            min={0}
            max={1000}
            value={Math.round(scrubberRatio * 1000)}
            onChange={(e) => onChangeScrubber(Number(e.target.value) / 1000)}
            className="soc-range w-full"
          />
        </div>
        <span className="w-20 shrink-0 text-right font-mono text-[11px] font-extrabold text-cyan-200">
          {Math.round(scrubberRatio * 100)}% stream
        </span>
      </div>

      {/* Compact Cadence / Frequency Chart (Δt) */}
      <div className="mt-3 rounded-2xl border-2 border-violet-500/35 bg-gradient-to-r from-[#070d19] via-[#0c1124] to-[#070d19] p-3">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-[10px]">
          <span className="font-black uppercase tracking-wider text-violet-200">
            ⚡ Radar de Cadencia (Δt) — Pulso Humano vs Bot IA
          </span>
          <span className="font-mono font-bold text-slate-300">
            <span className="text-rose-400">■</span> &lt; 250 ms (Ráfaga IA) ·{' '}
            <span className="text-cyan-300">■</span> ≥ 250 ms (Ritmo normal)
          </span>
        </div>
        <svg viewBox="0 0 100 18" preserveAspectRatio="none" className="h-10 w-full overflow-visible">
          <defs>
            <linearGradient id="animeBarAi" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fb7185" />
              <stop offset="100%" stopColor="#e11d48" />
            </linearGradient>
            <linearGradient id="animeBarNormal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#67e8f9" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
          </defs>
          {/* Baseline */}
          <line x1="0" y1="17" x2="100" y2="17" stroke="#334155" strokeWidth="0.5" />
          {deltas.map((d) => {
            const barHeight = d.synthetic
              ? 15.5
              : Math.max(2.5, Math.min(13, (d.deltaMs / maxDeltaForChart) * 12.5));
            return (
              <rect
                key={d.id}
                x={Math.max(0.4, d.x - 0.8)}
                y={17 - barHeight}
                width={d.synthetic ? 1.8 : 1.35}
                height={barHeight}
                rx={0.5}
                fill={d.synthetic ? 'url(#animeBarAi)' : 'url(#animeBarNormal)'}
                opacity={d.synthetic ? 1 : 0.8}
              >
                <title>
                  {d.id}: Δt = {formatDuration(d.deltaMs)}
                  {d.synthetic ? ' (Ráfaga sintética IA)' : ''}
                </title>
              </rect>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
