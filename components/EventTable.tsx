'use client';

import React from 'react';
import { AlertTriangle, Crosshair, Flag } from 'lucide-react';
import { formatDuration, formatTimestampMs } from '@/lib/forensics';
import type { OCSFEvent } from '@/lib/types';

interface EventTableProps {
  events: OCSFEvent[]; // filtered events
  allCapturedEvents: OCSFEvent[]; // to compute Δt from previous event in stream
  selectedEventId: string | null;
  onSelectEvent: (ev: OCSFEvent) => void;
  pivotEventId: string | null;
  pivotActive: boolean;
  patientZeroGuessId: string | null;
}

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
    <section className="rounded-lg border border-soc-border bg-soc-panel overflow-hidden">
      <div className="flex items-center justify-between border-b border-soc-border bg-soc-panelAlt/60 px-3 py-2">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-soc-text">
          Flujo de Eventos Preservados ({events.length}/{allCapturedEvents.length})
        </h3>
        <span className="font-mono text-[10px] text-soc-muted">
          Esquema OCSF simplificado · inmutable en memoria
        </span>
      </div>

      <div className="max-h-72 overflow-auto">
        <table className="w-full text-left text-[11px] border-collapse">
          <thead className="sticky top-0 z-10 bg-soc-bg/95 font-mono text-[10px] uppercase text-soc-muted border-b border-soc-border">
            <tr>
              <th className="px-2.5 py-2">ID</th>
              <th className="px-2.5 py-2">Timestamp (UTC)</th>
              <th className="px-2.5 py-2">Δt</th>
              <th className="px-2.5 py-2">Carril</th>
              <th className="px-2.5 py-2">Evento / Resumen</th>
              <th className="px-2.5 py-2">Táctica MITRE</th>
              <th className="px-2.5 py-2 text-right">Hash</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-soc-border/50">
            {events.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-soc-muted">
                  Ningún evento coincide con el filtro forense actual.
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
                    className={`cursor-pointer transition ${
                      isSelected
                        ? 'bg-cyan-500/15'
                        : ev.tampered
                          ? 'bg-red-500/15 hover:bg-red-500/20'
                          : 'hover:bg-soc-panelAlt/70'
                    }`}
                  >
                    <td className="px-2.5 py-1.5 font-mono font-semibold text-soc-text whitespace-nowrap">
                      <span className="inline-flex items-center gap-1">
                        {ev.is_detection_alert && (
                          <AlertTriangle className="h-3 w-3 text-red-400" />
                        )}
                        {isPivot && <Crosshair className="h-3 w-3 text-cyan-300" />}
                        {isPz && <Flag className="h-3 w-3 text-violet-400 fill-violet-400" />}
                        {ev.id}
                      </span>
                    </td>
                    <td className="px-2.5 py-1.5 font-mono text-soc-muted whitespace-nowrap">
                      {formatTimestampMs(ev.ts)}
                    </td>
                    <td
                      className={`px-2.5 py-1.5 font-mono whitespace-nowrap ${
                        isBurst ? 'font-bold text-rose-300' : 'text-soc-muted'
                      }`}
                    >
                      {dt === undefined ? '—' : formatDuration(dt)}
                    </td>
                    <td className="px-2.5 py-1.5 whitespace-nowrap">
                      <span className="rounded border border-soc-border bg-soc-bg px-1.5 py-0.5 text-[10px] text-soc-text">
                        {ev.track}
                      </span>
                    </td>
                    <td className="px-2.5 py-1.5 text-soc-text max-w-xs truncate">
                      {ev.summary}
                    </td>
                    <td className="px-2.5 py-1.5 whitespace-nowrap">
                      <span
                        className={`text-[10px] ${
                          ev.mitre_tactic === 'Legitimate Activity'
                            ? 'text-soc-muted'
                            : 'font-medium text-cyan-300'
                        }`}
                      >
                        {ev.mitre_tactic}
                      </span>
                    </td>
                    <td className="px-2.5 py-1.5 text-right font-mono text-[10px] text-emerald-300/80 whitespace-nowrap">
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
