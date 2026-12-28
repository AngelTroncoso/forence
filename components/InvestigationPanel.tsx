'use client';

import React, { useState } from 'react';
import {
  Search,
  Crosshair,
  Gauge,
  FileCode2,
  ShieldCheck,
  ShieldAlert,
  AlertOctagon,
  RotateCcw,
  X,
} from 'lucide-react';
import { MITRE_TACTICS_LIST, SIGMA_RULES, formatDuration, formatTimestampMs } from '@/lib/forensics';
import type {
  CadenceAnalysis,
  ForensicMode,
  IntegrityCheckResult,
  OCSFEvent,
  ScenarioDefinition,
} from '@/lib/types';

interface InvestigationPanelProps {
  activeMode: ForensicMode;
  onChangeMode: (mode: ForensicMode) => void;
  scenario: ScenarioDefinition;
  // 1. Retro-IOC
  iocQuery: string;
  onChangeIocQuery: (q: string) => void;
  iocStats: {
    matches: OCSFEvent[];
    earliestTs: string | null;
    latestTs: string | null;
    dwellTimeMs: number;
  };
  onJumpToEvent: (ev: OCSFEvent) => void;
  // 2. Temporal Pivot
  pivotActive: boolean;
  onTogglePivot: (active: boolean) => void;
  pivotEvent: OCSFEvent | null;
  pivotWindowMs: number;
  onChangePivotWindow: (ms: number) => void;
  onClearPivot: () => void;
  pivotCount: number;
  // 3. Cadence
  cadence: CadenceAnalysis;
  // 4. Sigma / TTP
  selectedTactic: string;
  onChangeTactic: (tactic: string) => void;
  activeRuleIds: string[];
  onToggleRule: (ruleId: string) => void;
  sigmaCount: number;
  // 5. Integrity
  integrityResult: IntegrityCheckResult | null;
  onVerifyIntegrity: () => void;
  onSimulateTamper: () => void;
  onRestoreEvidence: () => void;
  hasTamperedEvent: boolean;
}

const TABS: { id: ForensicMode; label: string; icon: React.ReactNode }[] = [
  { id: 'retro_ioc', label: 'Retro-IOC', icon: <Search className="h-3.5 w-3.5" /> },
  { id: 'temporal_pivot', label: 'Pivote t0', icon: <Crosshair className="h-3.5 w-3.5" /> },
  { id: 'cadence', label: 'Cadencia IA', icon: <Gauge className="h-3.5 w-3.5" /> },
  { id: 'sigma_ttp', label: 'Sigma/TTP', icon: <FileCode2 className="h-3.5 w-3.5" /> },
  { id: 'integrity', label: 'Integridad', icon: <ShieldCheck className="h-3.5 w-3.5" /> },
];

export function InvestigationPanel({
  activeMode,
  onChangeMode,
  scenario,
  iocQuery,
  onChangeIocQuery,
  iocStats,
  onJumpToEvent,
  pivotActive,
  onTogglePivot,
  pivotEvent,
  pivotWindowMs,
  onChangePivotWindow,
  onClearPivot,
  pivotCount,
  cadence,
  selectedTactic,
  onChangeTactic,
  activeRuleIds,
  onToggleRule,
  sigmaCount,
  integrityResult,
  onVerifyIntegrity,
  onSimulateTamper,
  onRestoreEvidence,
  hasTamperedEvent,
}: InvestigationPanelProps) {
  const [expandedRuleId, setExpandedRuleId] = useState<string | null>(null);

  return (
    <aside className="flex h-full flex-col rounded-lg border border-soc-border bg-soc-panel overflow-hidden">
      {/* Header */}
      <div className="border-b border-soc-border bg-soc-panelAlt/70 px-3 py-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-soc-text">
          Panel de Investigación Forense
        </h2>
        <p className="text-[11px] text-soc-muted">
          5 motores retrospectivos sobre el log inmutable
        </p>
      </div>

      {/* Mode Tabs */}
      <div className="grid grid-cols-5 border-b border-soc-border bg-soc-bg/60">
        {TABS.map((tab) => {
          const active = activeMode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeMode(tab.id)}
              className={`flex flex-col items-center justify-center gap-1 border-b-2 py-2 text-[10px] font-medium transition ${
                active
                  ? 'border-cyan-400 bg-cyan-500/10 text-cyan-300'
                  : 'border-transparent text-soc-muted hover:bg-soc-panelAlt hover:text-soc-text'
              }`}
              title={tab.label}
            >
              {tab.icon}
              <span className="truncate max-w-full px-0.5">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Mode Content */}
      <div className="flex-1 overflow-y-auto p-3 text-xs space-y-3">
        {/* 1. RETRO-IOC */}
        {activeMode === 'retro_ioc' && (
          <>
            <p className="text-[11px] leading-relaxed text-soc-muted">
              Busca un <strong className="text-soc-text">hash, IP, token o ruta</strong> descubierta tardíamente para verificar cuándo apareció por primera vez (<span className="text-cyan-300">dwell time</span>).
            </p>
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-soc-muted" />
              <input
                type="text"
                value={iocQuery}
                onChange={(e) => onChangeIocQuery(e.target.value)}
                placeholder="Ej: IP, token, archivo, SHA-256..."
                className="w-full rounded-md border border-soc-borderStrong bg-soc-bg py-1.5 pl-8 pr-7 font-mono text-[11px] text-soc-text outline-none focus:border-cyan-400"
              />
              {iocQuery && (
                <button
                  type="button"
                  onClick={() => onChangeIocQuery('')}
                  className="absolute right-2 top-1.5 text-soc-muted hover:text-soc-text"
                  aria-label="Limpiar búsqueda"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="space-y-1.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-soc-muted">
                IOCs sugeridos (descubrimiento tardío)
              </span>
              <div className="flex flex-col gap-1.5">
                {scenario.recommendedIocs.map((ioc) => (
                  <button
                    key={ioc.value}
                    type="button"
                    onClick={() => onChangeIocQuery(ioc.value)}
                    className={`rounded border px-2 py-1.5 text-left transition ${
                      iocQuery === ioc.value
                        ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-200'
                        : 'border-soc-border bg-soc-bg/70 text-soc-text hover:border-soc-borderStrong'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold">{ioc.value}</span>
                      <span className="text-[9px] uppercase text-soc-muted">{ioc.label}</span>
                    </div>
                    <p className="mt-0.5 text-[10px] text-soc-muted">{ioc.note}</p>
                  </button>
                ))}
              </div>
            </div>

            {iocQuery.trim() && (
              <div className="rounded-md border border-soc-border bg-soc-bg p-2.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase text-soc-muted">Coincidencias</span>
                  <span className="font-mono text-xs font-bold text-cyan-300">
                    {iocStats.matches.length}
                  </span>
                </div>
                {iocStats.earliestTs && iocStats.latestTs ? (
                  <>
                    <div className="grid grid-cols-2 gap-2 text-[10px]">
                      <div className="rounded bg-soc-panel p-1.5 border border-soc-border">
                        <div className="text-soc-muted">1ª aparición</div>
                        <div className="font-mono text-amber-300">{formatTimestampMs(iocStats.earliestTs)}</div>
                      </div>
                      <div className="rounded bg-soc-panel p-1.5 border border-soc-border">
                        <div className="text-soc-muted">Dwell time</div>
                        <div className="font-mono text-red-300">{formatDuration(iocStats.dwellTimeMs)}</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onJumpToEvent(iocStats.matches[0])}
                      className="w-full rounded border border-cyan-500/40 bg-cyan-500/10 py-1.5 text-[11px] font-medium text-cyan-300 transition hover:bg-cyan-500/20"
                    >
                      Saltar a primera aparición ({iocStats.matches[0].id})
                    </button>
                  </>
                ) : (
                  <p className="text-[11px] text-soc-muted">Sin coincidencias en los eventos capturados hasta ahora.</p>
                )}
              </div>
            )}
          </>
        )}

        {/* 2. TEMPORAL PIVOT */}
        {activeMode === 'temporal_pivot' && (
          <>
            <p className="text-[11px] leading-relaxed text-soc-muted">
              Rebobina alrededor de una alerta (<span className="font-mono text-cyan-300">t0</span>) filtrando los eventos dentro de la ventana <span className="font-mono text-soc-text">[-Δt, +Δt]</span>.
            </p>

            {pivotEvent ? (
              <div className="rounded-md border border-cyan-500/40 bg-cyan-500/10 p-2.5 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-bold text-cyan-300">
                    Pivote t0: {pivotEvent.id}
                  </span>
                  <button
                    type="button"
                    onClick={onClearPivot}
                    className="text-[10px] text-soc-muted hover:text-soc-text"
                  >
                    Quitar
                  </button>
                </div>
                <p className="text-[11px] text-soc-text">{pivotEvent.summary}</p>
                <p className="font-mono text-[10px] text-soc-muted">
                  {formatTimestampMs(pivotEvent.ts)} UTC · {pivotEvent.track}
                </p>
                <label className="mt-2 flex items-center gap-2 text-[11px] text-soc-text cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pivotActive}
                    onChange={(e) => onTogglePivot(e.target.checked)}
                    className="accent-cyan-400"
                  />
                  Aplicar filtro de ventana temporal
                </label>
              </div>
            ) : (
              <div className="rounded-md border border-dashed border-soc-borderStrong bg-soc-bg/60 p-3 text-center text-[11px] text-soc-muted">
                Selecciona cualquier evento en la línea de tiempo o tabla y pulsa{' '}
                <strong className="text-cyan-300">&quot;Usar como pivote t0&quot;</strong> en el Inspector.
              </div>
            )}

            <div className="space-y-2 rounded-md border border-soc-border bg-soc-bg p-2.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-soc-muted">Radio de ventana (±Δt)</span>
                <span className="font-mono font-semibold text-cyan-300">
                  ±{formatDuration(pivotWindowMs)}
                </span>
              </div>
              <input
                type="range"
                min={250}
                max={30000}
                step={250}
                value={pivotWindowMs}
                onChange={(e) => onChangePivotWindow(Number(e.target.value))}
                className="soc-range w-full"
              />
              <div className="flex flex-wrap gap-1">
                {[500, 2000, 5000, 12000, 25000].map((ms) => (
                  <button
                    key={ms}
                    type="button"
                    onClick={() => onChangePivotWindow(ms)}
                    className={`rounded border px-1.5 py-0.5 font-mono text-[10px] transition ${
                      pivotWindowMs === ms
                        ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-200'
                        : 'border-soc-border text-soc-muted hover:text-soc-text'
                    }`}
                  >
                    ±{formatDuration(ms)}
                  </button>
                ))}
              </div>
              {pivotActive && pivotEvent && (
                <div className="pt-1 text-[10px] text-soc-muted">
                  Eventos en ventana: <strong className="font-mono text-soc-text">{pivotCount}</strong>
                </div>
              )}
            </div>
          </>
        )}

        {/* 3. CADENCE / AI-FINGERPRINT */}
        {activeMode === 'cadence' && (
          <>
            <p className="text-[11px] leading-relaxed text-soc-muted">
              Mide <span className="font-mono text-soc-text">Δt</span> entre eventos consecutivos para distinguir un operador humano de un <strong className="text-rose-300">agente autónomo</strong>.
            </p>

            <div className="rounded-md border border-soc-border bg-soc-bg p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-wider text-soc-muted">
                  AI-Fingerprint Score
                </span>
                <span
                  className={`rounded border px-2 py-0.5 font-mono text-xs font-bold ${
                    cadence.syntheticScore >= 60
                      ? 'border-red-500/50 bg-red-500/15 text-red-300'
                      : cadence.syntheticScore >= 28
                        ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                        : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                  }`}
                >
                  {cadence.syntheticScore}/100
                </span>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-soc-panelAlt">
                <div
                  className={`h-full transition-all duration-300 ${
                    cadence.syntheticScore >= 60
                      ? 'bg-red-500'
                      : cadence.syntheticScore >= 28
                        ? 'bg-amber-400'
                        : 'bg-emerald-400'
                  }`}
                  style={{ width: `${cadence.syntheticScore}%` }}
                />
              </div>

              <div className="text-[11px] font-semibold text-soc-text">
                {cadence.classification}
              </div>
              <p className="text-[10px] leading-relaxed text-soc-muted">
                {cadence.summary}
              </p>

              <div className="grid grid-cols-3 gap-1.5 pt-1 font-mono text-[10px]">
                <div className="rounded border border-soc-border bg-soc-panel p-1.5 text-center">
                  <div className="text-soc-muted">Mín Δt</div>
                  <div className="font-bold text-cyan-300">{formatDuration(cadence.minDeltaMs)}</div>
                </div>
                <div className="rounded border border-soc-border bg-soc-panel p-1.5 text-center">
                  <div className="text-soc-muted">Mediana</div>
                  <div className="font-bold text-soc-text">{formatDuration(cadence.medianDeltaMs)}</div>
                </div>
                <div className="rounded border border-soc-border bg-soc-panel p-1.5 text-center">
                  <div className="text-soc-muted">&lt;250ms</div>
                  <div className="font-bold text-rose-300">{cadence.burstCount}</div>
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-soc-muted">
                Intervalos más rápidos
              </div>
              {[...cadence.points]
                .sort((a, b) => a.deltaMs - b.deltaMs)
                .slice(0, 5)
                .map((p) => (
                  <div
                    key={p.eventId}
                    className="flex items-center justify-between rounded border border-soc-border bg-soc-bg/70 px-2 py-1 font-mono text-[10px]"
                  >
                    <span className="text-soc-text">{p.eventId}</span>
                    <span className="truncate mx-2 text-soc-muted">{p.track}</span>
                    <span className={p.isSynthetic ? 'font-bold text-rose-300' : 'text-cyan-300'}>
                      Δt {formatDuration(p.deltaMs)}
                    </span>
                  </div>
                ))}
            </div>
          </>
        )}

        {/* 4. SIGMA / TTP */}
        {activeMode === 'sigma_ttp' && (
          <>
            <p className="text-[11px] leading-relaxed text-soc-muted">
              Filtra por <strong className="text-soc-text">táctica MITRE ATT&CK</strong> o activa reglas conductuales estilo <span className="font-mono text-cyan-300">Sigma</span> (sin depender de hashes).
            </p>

            <div className="space-y-1">
              <label htmlFor="tactic-select" className="text-[10px] font-semibold uppercase tracking-wider text-soc-muted">
                Táctica MITRE ATT&CK
              </label>
              <select
                id="tactic-select"
                value={selectedTactic}
                onChange={(e) => onChangeTactic(e.target.value)}
                className="w-full rounded-md border border-soc-borderStrong bg-soc-bg px-2 py-1.5 text-[11px] text-soc-text outline-none focus:border-cyan-400"
              >
                {MITRE_TACTICS_LIST.map((t) => (
                  <option key={t} value={t}>
                    {t === 'All' ? 'Todas las tácticas' : t}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-soc-muted">
                  Reglas Sigma
                </span>
                <span className="font-mono text-[10px] text-cyan-300">{sigmaCount} visibles</span>
              </div>

              {SIGMA_RULES.map((rule) => {
                const isActive = activeRuleIds.includes(rule.id);
                const isExpanded = expandedRuleId === rule.id;
                return (
                  <div
                    key={rule.id}
                    className={`rounded-md border p-2 transition ${
                      isActive
                        ? 'border-cyan-400/60 bg-cyan-500/10'
                        : 'border-soc-border bg-soc-bg/70'
                    }`}
                  >
                    <label className="flex items-start gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isActive}
                        onChange={() => onToggleRule(rule.id)}
                        className="mt-0.5 accent-cyan-400"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[11px] font-semibold text-soc-text leading-tight">
                            {rule.title}
                          </span>
                          <span
                            className={`shrink-0 rounded px-1 py-0.5 font-mono text-[9px] uppercase ${
                              rule.level === 'critical'
                                ? 'bg-red-500/20 text-red-300'
                                : 'bg-amber-500/20 text-amber-300'
                            }`}
                          >
                            {rule.level}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[10px] text-soc-muted">{rule.description}</p>
                      </div>
                    </label>
                    <button
                      type="button"
                      onClick={() => setExpandedRuleId(isExpanded ? null : rule.id)}
                      className="mt-1.5 text-[10px] font-mono text-cyan-400 hover:underline"
                    >
                      {isExpanded ? 'Ocultar YAML' : 'Ver regla YAML'}
                    </button>
                    {isExpanded && (
                      <pre className="mt-1.5 overflow-x-auto rounded border border-soc-border bg-soc-bg p-2 font-mono text-[9px] leading-relaxed text-slate-300">
                        {rule.yaml}
                      </pre>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* 5. INTEGRITY / CHAIN OF CUSTODY */}
        {activeMode === 'integrity' && (
          <>
            <p className="text-[11px] leading-relaxed text-soc-muted">
              Recalcula en vivo la cadena de hashes <span className="font-mono text-cyan-300">SHA-256</span> usando <strong className="text-soc-text">Web Crypto API</strong> para garantizar la cadena de custodia de la evidencia.
            </p>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={onVerifyIntegrity}
                className="flex items-center justify-center gap-1.5 rounded-md border border-emerald-500/50 bg-emerald-500/15 py-2 text-[11px] font-semibold text-emerald-200 transition hover:bg-emerald-500/25"
              >
                <ShieldCheck className="h-4 w-4" />
                Recalcular y Verificar Cadena SHA-256
              </button>

              {!hasTamperedEvent ? (
                <button
                  type="button"
                  onClick={onSimulateTamper}
                  className="flex items-center justify-center gap-1.5 rounded-md border border-red-500/40 bg-red-500/10 py-1.5 text-[11px] font-medium text-red-300 transition hover:bg-red-500/20"
                >
                  <AlertOctagon className="h-3.5 w-3.5" />
                  Simular manipulación de evidencia
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onRestoreEvidence}
                  className="flex items-center justify-center gap-1.5 rounded-md border border-amber-500/50 bg-amber-500/15 py-1.5 text-[11px] font-medium text-amber-200 transition hover:bg-amber-500/25"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Restaurar evidencia original intacta
                </button>
              )}
            </div>

            {integrityResult && (
              <div
                className={`rounded-md border p-3 space-y-2 ${
                  integrityResult.isIntact
                    ? 'border-emerald-500/40 bg-emerald-500/10'
                    : 'border-red-500/50 bg-red-500/10'
                }`}
              >
                <div className="flex items-center gap-2">
                  {integrityResult.isIntact ? (
                    <ShieldCheck className="h-4 w-4 text-emerald-300 shrink-0" />
                  ) : (
                    <ShieldAlert className="h-4 w-4 text-red-300 shrink-0" />
                  )}
                  <span
                    className={`text-xs font-bold ${
                      integrityResult.isIntact ? 'text-emerald-200' : 'text-red-200'
                    }`}
                  >
                    {integrityResult.isIntact
                      ? 'CADENA DE CUSTODIA ÍNTEGRA'
                      : '¡CADENA ROTA — EVIDENCIA ALTERADA!'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 font-mono text-[10px]">
                  <div className="rounded bg-soc-bg/70 p-1.5 border border-soc-border">
                    <div className="text-soc-muted">Eventos válidos</div>
                    <div className="font-bold text-soc-text">
                      {integrityResult.validCount}/{integrityResult.totalEvents}
                    </div>
                  </div>
                  <div className="rounded bg-soc-bg/70 p-1.5 border border-soc-border">
                    <div className="text-soc-muted">Ruptura en</div>
                    <div className={`font-bold ${integrityResult.brokenAtId ? 'text-red-300' : 'text-emerald-300'}`}>
                      {integrityResult.brokenAtId ?? 'Ninguno'}
                    </div>
                  </div>
                </div>

                {integrityResult.brokenReason && (
                  <p className="rounded bg-soc-bg/80 p-2 font-mono text-[10px] leading-relaxed text-red-200 border border-red-500/30">
                    {integrityResult.brokenReason}
                  </p>
                )}

                <div className="max-h-36 overflow-y-auto space-y-1 pt-1">
                  {integrityResult.details.map((d) => (
                    <div
                      key={d.id}
                      className={`flex items-center justify-between rounded px-2 py-1 font-mono text-[9px] border ${
                        d.valid
                          ? 'border-emerald-500/20 bg-soc-bg/50 text-emerald-300'
                          : 'border-red-500/40 bg-red-500/15 text-red-200'
                      }`}
                    >
                      <span>{d.id}</span>
                      <span>{d.actualHash.slice(0, 14)}…</span>
                      <span>{d.valid ? 'OK' : 'ROTO'}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </aside>
  );
}
