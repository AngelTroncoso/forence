'use client';

import React, { useMemo } from 'react';
import {
  UserCheck,
  Terminal,
  Bot,
  Network,
  Clock,
  AlertTriangle,
  Crosshair,
  Flag,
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
  { icon: React.ReactNode; emoji: string; friendly: string; accent: string; badge: string }
> = {
  Identidad: {
    icon: <UserCheck className="h-3.5 w-3.5" />,
    emoji: '🔑',
    friendly: 'Llaves y accesos',
    accent: 'text-sky-300',
    badge: 'bg-sky-500/15 border-sky-400/40',
  },
  'Procesos / RMM': {
    icon: <Terminal className="h-3.5 w-3.5" />,
    emoji: '💻',
    friendly: 'Programas en el PC',
    accent: 'text-amber-300',
    badge: 'bg-amber-500/15 border-amber-400/40',
  },
  'Agentes IA / MCP': {
    icon: <Bot className="h-3.5 w-3.5" />,
    emoji: '🤖',
    friendly: 'Ayudantes IA',
    accent: 'text-violet-300',
    badge: 'bg-violet-500/15 border-violet-400/40',
  },
  'Red / Exfiltración': {
    icon: <Network className="h-3.5 w-3.5" />,
    emoji: '🌐',
    friendly: 'Internet y salida',
    accent: 'text-cyan-300',
    badge: 'bg-cyan-500/15 border-cyan-400/40',
  },
};

function severityColor(sev: Severity): string {
  switch (sev) {
    case 'critical':
      return 'bg-red-500 border-red-200 shadow-[0_0_10px_rgba(239,68,68,0.75)]';
    case 'high':
      return 'bg-orange-400 border-orange-100 shadow-[0_0_8px_rgba(251,146,60,0.55)]';
    case 'medium':
      return 'bg-amber-400 border-amber-100';
    case 'low':
      return 'bg-sky-400 border-sky-100';
    default:
      return 'bg-slate-400 border-slate-200/60';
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
      return { minTs: 0, maxTs: 1, spanMs: 1, deltas: [] as { id: string; x: number; deltaMs: number; synthetic: boolean }[] };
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
    return Math.max(1.5, Math.min(98.5, pct));
  };

  const maxDeltaForChart = useMemo(() => {
    if (deltas.length === 0) return 1000;
    return Math.max(1000, ...deltas.map((d) => d.deltaMs));
  }, [deltas]);

  return (
    <section className="rounded-lg border border-soc-border bg-soc-panel p-3 shadow-inner">
      {/* Header row */}
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-cyan-400" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-soc-text">
            Línea de Tiempo Mágica (Rebobina y descubre qué pasó)
          </h2>
          {events.length > 0 && (
            <span className="rounded bg-soc-bg px-1.5 py-0.5 font-mono text-[10px] text-soc-muted border border-soc-border">
              {formatTimestampMs(new Date(minTs).toISOString())} → {formatTimestampMs(new Date(maxTs).toISOString())} UTC
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[10px] text-soc-muted">
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-red-500" /> Crítico
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-orange-400" /> Alto
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-amber-400" /> Medio
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-slate-400" /> Ruido/Info
          </span>
          {pivotActive && pivotEvent && (
            <span className="flex items-center gap-1 rounded border border-cyan-500/40 bg-cyan-500/10 px-1.5 py-0.5 font-mono text-cyan-300">
              <Crosshair className="h-3 w-3" /> t0={pivotEvent.id} ±{formatDuration(pivotWindowMs)}
            </span>
          )}
        </div>
      </div>

      {/* Tracks grid */}
      <div className="relative select-none rounded-md border border-soc-border bg-soc-bg/90 overflow-hidden">
        {TELEMETRY_TRACKS.map((track) => {
          const trackEvents = events.filter((e) => e.track === track);
          const meta = TRACK_META[track];
          return (
            <div
              key={track}
              className="relative flex h-12 items-center border-b border-soc-border/70 last:border-b-0"
            >
              {/* Left Track Label */}
              <div className="z-10 flex h-full w-44 shrink-0 items-center gap-2 border-r border-soc-border bg-soc-panelAlt/95 px-2.5">
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-sm ${meta.badge} ${meta.accent}`}>
                  {meta.emoji}
                </span>
                <div className="min-w-0 leading-tight">
                  <div className="truncate text-[11px] font-semibold text-soc-text">
                    {track}
                  </div>
                  <div className="truncate text-[9px] text-soc-muted">
                    {meta.friendly}
                  </div>
                </div>
              </div>

              {/* Lane Canvas */}
              <div className="relative h-full flex-1">
                {/* Faint gridlines */}
                <div className="pointer-events-none absolute inset-0 flex justify-between opacity-15">
                  <div className="h-full border-l border-soc-muted" />
                  <div className="h-full border-l border-soc-muted" />
                  <div className="h-full border-l border-soc-muted" />
                  <div className="h-full border-l border-soc-muted" />
                  <div className="h-full border-l border-soc-muted" />
                </div>

                {/* Pivot window overlay */}
                {pivotBand && (
                  <div
                    className="pointer-events-none absolute top-0 bottom-0 bg-cyan-500/10 border-x border-cyan-400/40"
                    style={{
                      left: `${pivotBand.startPct}%`,
                      width: `${pivotBand.widthPct}%`,
                    }}
                  />
                )}

                {/* Pivot center line */}
                {pivotBand && (
                  <div
                    className="pointer-events-none absolute top-0 bottom-0 border-l border-dashed border-cyan-300/80"
                    style={{ left: `${pivotBand.centerPct}%` }}
                  />
                )}

                {/* Scrubber playhead */}
                {events.length > 0 && (
                  <div
                    className="pointer-events-none absolute top-0 bottom-0 z-10 w-px bg-amber-300/90 shadow-[0_0_8px_rgba(251,191,36,0.9)]"
                    style={{ left: `${Math.max(0.5, Math.min(99.5, scrubberRatio * 100))}%` }}
                  />
                )}

                {/* Event Dots */}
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
                        isDimmed ? 'opacity-20 scale-75 hover:opacity-80' : isPastScrubber ? 'opacity-45' : 'opacity-100'
                      }`}
                    >
                      <span
                        className={`flex items-center justify-center rounded-full border-2 transition-transform group-hover:scale-125 ${
                          isSelected ? 'h-5 w-5 ring-2 ring-white scale-125' : ev.is_detection_alert ? 'h-5 w-5 animate-pulse' : 'h-3.5 w-3.5'
                        } ${severityColor(ev.severity)} ${ev.tampered ? 'ring-2 ring-red-500 ring-offset-1 ring-offset-soc-bg' : ''}`}
                      >
                        {ev.is_detection_alert && !isSelected && (
                          <AlertTriangle className="h-2 w-2 text-white" />
                        )}
                      </span>
                      {isPzGuess && (
                        <Flag className="absolute -top-3.5 left-1/2 h-3 w-3 -translate-x-1/2 text-violet-300 fill-violet-400" />
                      )}
                      {isPivot && (
                        <span className="absolute -bottom-3.5 left-1/2 -translate-x-1/2 font-mono text-[8px] font-bold text-cyan-300">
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
      <div className="mt-2.5 flex items-center gap-3">
        <div className="flex w-40 shrink-0 items-center justify-between text-[10px] font-mono text-soc-muted">
          <span>Cabezal</span>
          <span className="text-amber-300">
            {events.length > 0 ? formatTimestampMs(new Date(scrubberTs).toISOString()) : '--:--:--.---'}
          </span>
        </div>
        <div className="relative flex-1">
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
        <span className="w-20 shrink-0 text-right font-mono text-[10px] text-soc-muted">
          {Math.round(scrubberRatio * 100)}% stream
        </span>
      </div>

      {/* Compact Cadence / Frequency Chart (Δt) */}
      <div className="mt-3 rounded-md border border-soc-border bg-soc-bg/70 p-2">
        <div className="mb-1 flex items-center justify-between text-[10px]">
          <span className="font-semibold uppercase tracking-wider text-soc-muted">
            Cadencia Inter-Evento (Δt) — Firma Temporal
          </span>
          <span className="font-mono text-soc-muted">
            <span className="text-red-300">■</span> &lt; 250 ms (sintético/IA) ·{' '}
            <span className="text-cyan-400">■</span> ≥ 250 ms (humano/normal)
          </span>
        </div>
        <svg viewBox="0 0 100 18" preserveAspectRatio="none" className="h-9 w-full overflow-visible">
          {/* Baseline */}
          <line x1="0" y1="17" x2="100" y2="17" stroke="#1b2838" strokeWidth="0.4" />
          {deltas.map((d) => {
            // Invert visually for burst feel: shorter delta = taller alert bar when synthetic
            const barHeight = d.synthetic
              ? 15
              : Math.max(2, Math.min(13, (d.deltaMs / maxDeltaForChart) * 12));
            return (
              <rect
                key={d.id}
                x={Math.max(0.5, d.x - 0.7)}
                y={17 - barHeight}
                width={d.synthetic ? 1.6 : 1.2}
                height={barHeight}
                rx={0.25}
                fill={d.synthetic ? '#f43f5e' : '#22d3ee'}
                opacity={d.synthetic ? 0.95 : 0.65}
              >
                <title>
                  {d.id}: Δt = {formatDuration(d.deltaMs)}
                  {d.synthetic ? ' (Ráfaga sintética)' : ''}
                </title>
              </rect>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
