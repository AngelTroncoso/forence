'use client';

import React from 'react';
import { AlertTriangle, Crosshair, Flag, ScrollText } from 'lucide-react';
import { formatDuration, formatTimestampMs } from '@/lib/forensics';
import type { OCSFEvent, TelemetryTrack } from '@/lib/types';

interface EventTableProps {
  events: OCSFEvent[]; // filtered events
  allCapturedEvents: OCSFEvent[]; // to compute Δt from previous event in stream
  selectedEventId: string | null;
  onSelectEvent: (ev: OCSFEvent) => void;
  pivotEventId: string | null;
  pivotActive: boolean;
  patientZeroGuessId: string | null;
}

const TRACK_CHIP_STYLES: Record<TelemetryTrack, string> = {
  Identidad: 'border-sky-400/45 bg-sky-500/15 text-sky-200',
  'Procesos / RMM': 'border-amber-400/45 bg-amber-500/15 text-amber-200',
  'Agentes IA / MCP': 'border-violet-400/45 bg-violet-500/15 text-violet-200',
  'Red / Exfiltración': 'border-cyan-400/45 bg-cyan-500/15 text-cyan-200',
};

export function EventTable({
  events,
  allCapturedEvents,
  selectedEventId,
  onSelectEvent,
  pivotEventId,
  pivotActive,
  patientZeroGuessId,
}: EventTableProps) {
  const deltaMap = React.useMemo(() => {
    const map = new Map<string, number>();
    for (let i = 1; i < allCapturedEvents.length; i++) {
      const dt = Math.max(
        0,
        Date.parse(allCapturedEvents[i].ts) - Date.parse(allCapturedEvents[i - 1].ts)
      );
      map.set(allCapturedEvents[i].id, dt);
    }
    return map;
  }, [allCapturedEvents]);

  return (
    <section className="anime-panel anime-panel-amber overflow-hidden rounded-2xl border-2 border-amber-400/40 bg-soc-panel/95 shadow-[4px_4px_0_rgba(245,158,11,0.22)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-slate-800/90 bg-gradient-to-r from-amber-950/45 via-soc-panelAlt to-cyan-950/35 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl border-2 border-amber-400/55 bg-amber-500/20 text-amber-200">
            <ScrollText className="h-3.5 w-3.5" />
          </span>
          <h3 className="text-xs font-black uppercase tracking-wider text-white">
            Bitácora de Pistas Capturadas ({events.length}/{allCapturedEvents.length})
          </h3>
        </div>
        <span className="anime-badge rounded-full border border-emerald-400/40 bg-emerald-500/12 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-200">
          OCSF · Registro inmutable
        </span>
      </div>

      <div className="max-h-72 overflow-auto">
        <table className="w-full border-collapse text-left text-[11px]">
          <thead className="sticky top-0 z-10 border-b-2 border-slate-800 bg-[#060c16]/95 font-mono text-[10px] font-black uppercase text-slate-400">
            <tr>
              <th className="px-3 py-2.5">ID</th>
              <th className="px-3 py-2.5">Timestamp (UTC)</th>
              <th className="px-3 py-2.5">Δt</th>
              <th className="px-3 py-2.5">Carril</th>
              <th className="px-3 py-2.5">Pista / Resumen</th>
              <th className="px-3 py-2.5">Táctica MITRE</th>
              <th className="px-3 py-2.5 text-right">Sello Hash</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {events.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-7 text-center font-medium text-slate-400">
                  Ninguna pista coincide con el filtro forense actual.
                </td>
              </tr>
            ) : (
              events.map((ev) => {
                const isSelected = ev.id === selectedEventId;
                const isPivot = pivotActive && ev.id === pivotEventId;
                const isPz = ev.id === patientZeroGuessId;
                const dt = deltaMap.get(ev.id);
                const isBurst = dt !== undefined && dt < 250;

                return (
                  <tr
                    key={ev.id}
                    onClick={() => onSelectEvent(ev)}
                    className={`cursor-pointer transition-colors duration-100 ${
                      isSelected
                        ? 'bg-cyan-500/20 shadow-[inset_3px_0_0_#22d3ee]'
                        : ev.tampered
                          ? 'bg-rose-500/18 hover:bg-rose-500/28'
                          : 'hover:bg-violet-500/12'
                    }`}
                  >
                    <td className="whitespace-nowrap px-3 py-2 font-mono font-black text-white">
                      <span className="inline-flex items-center gap-1.5">
                        {ev.is_detection_alert && (
                          <AlertTriangle className="h-3.5 w-3.5 text-rose-400" />
                        )}
                        {isPivot && <Crosshair className="h-3.5 w-3.5 text-cyan-300" />}
                        {isPz && <Flag className="h-3.5 w-3.5 fill-violet-400 text-violet-200" />}
                        {ev.id}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 font-mono text-slate-300">
                      {formatTimestampMs(ev.ts)}
                    </td>
                    <td
                      className={`whitespace-nowrap px-3 py-2 font-mono ${
                        isBurst ? 'font-black text-rose-300' : 'text-slate-400'
                      }`}
                    >
                      {dt === undefined ? '—' : formatDuration(dt)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                          TRACK_CHIP_STYLES[ev.track]
                        }`}
                      >
                        {ev.track}
                      </span>
                    </td>
                    <td className="max-w-xs truncate px-3 py-2 font-medium text-slate-100">
                      {ev.summary}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                          ev.mitre_tactic === 'Legitimate Activity'
                            ? 'border-slate-700 bg-slate-900/70 text-slate-400'
                            : 'border-cyan-400/40 bg-cyan-500/15 text-cyan-200'
                        }`}
                      >
                        {ev.mitre_tactic}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-right font-mono text-[10px] font-bold text-emerald-300">
                      {ev.integrity_sha256.slice(0, 8)}…
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
