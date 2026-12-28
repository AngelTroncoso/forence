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
  Briefcase,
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

const TABS: {
  id: ForensicMode;
  label: string;
  emoji: string;
  icon: React.ReactNode;
  activeClass: string;
}[] = [
  {
    id: 'retro_ioc',
    label: 'Retro-IOC',
    emoji: '🔎',
    icon: <Search className="h-3.5 w-3.5" />,
    activeClass: 'border-cyan-300 bg-cyan-500/25 text-cyan-100 shadow-[0_3px_0_rgba(34,211,238,0.45)]',
  },
  {
    id: 'temporal_pivot',
    label: 'Pivote t0',
    emoji: '🎯',
    icon: <Crosshair className="h-3.5 w-3.5" />,
    activeClass: 'border-sky-300 bg-sky-500/25 text-sky-100 shadow-[0_3px_0_rgba(56,189,248,0.45)]',
  },
  {
    id: 'cadence',
    label: 'Cadencia IA',
    emoji: '⚡',
    icon: <Gauge className="h-3.5 w-3.5" />,
    activeClass: 'border-rose-300 bg-rose-500/25 text-rose-100 shadow-[0_3px_0_rgba(244,63,94,0.45)]',
  },
  {
    id: 'sigma_ttp',
    label: 'Sigma/TTP',
    emoji: '📜',
    icon: <FileCode2 className="h-3.5 w-3.5" />,
    activeClass: 'border-violet-300 bg-violet-500/25 text-violet-100 shadow-[0_3px_0_rgba(167,139,250,0.45)]',
  },
  {
    id: 'integrity',
    label: 'SHA-256',
    emoji: '🛡️',
    icon: <ShieldCheck className="h-3.5 w-3.5" />,
    activeClass: 'border-emerald-300 bg-emerald-500/25 text-emerald-100 shadow-[0_3px_0_rgba(16,185,129,0.45)]',
  },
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
    <aside className="anime-panel anime-panel-violet flex h-full flex-col overflow-hidden rounded-2xl border-2 border-violet-400/40 bg-soc-panel/95 shadow-[4px_4px_0_rgba(167,139,250,0.24)]">
      {/* Header */}
      <div className="border-b-2 border-slate-800/90 bg-gradient-to-r from-violet-950/60 via-soc-panelAlt to-cyan-950/50 px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl border-2 border-amber-400/60 bg-amber-500/20 text-amber-200">
            <Briefcase className="h-3.5 w-3.5" />
          </span>
          <div>
            <h2 className="text-xs font-black uppercase tracking-wider text-white">
              Caja de Herramientas de Detective
            </h2>
            <p className="text-[11px] font-medium text-violet-200/80">
              5 poderes forenses sobre pistas inmutables
            </p>
          </div>
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="grid grid-cols-5 gap-1.5 border-b-2 border-slate-800/90 bg-[#060c16] p-2">
        {TABS.map((tab) => {
          const active = activeMode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeMode(tab.id)}
              className={`anime-btn flex flex-col items-center justify-center gap-1 rounded-xl border-2 py-2 text-[10px] font-extrabold transition-all hover:-translate-y-0.5 active:translate-y-0 ${
                active
                  ? tab.activeClass
                  : 'border-slate-700/80 bg-slate-900/80 text-slate-400 hover:border-slate-500 hover:text-white'
              }`}
              title={tab.label}
            >
              <span className="text-xs leading-none" aria-hidden="true">
                {tab.emoji}
              </span>
              <span className="max-w-full truncate px-0.5">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Mode Content */}
      <div className="flex-1 space-y-3 overflow-y-auto p-3.5 text-xs">
        {/* 1. RETRO-IOC */}
        {activeMode === 'retro_ioc' && (
          <>
            <p className="rounded-xl border border-cyan-500/25 bg-cyan-950/20 p-2.5 text-[11px] leading-relaxed text-slate-300">
              🔎 Rastrea una <strong className="text-white">huella digital</strong> (hash, IP, token o archivo) para descubrir cuándo apareció por primera vez (<span className="font-bold text-cyan-300">dwell time</span>).
            </p>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-cyan-400" />
              <input
                type="text"
                value={iocQuery}
                onChange={(e) => onChangeIocQuery(e.target.value)}
                placeholder="Ej: IP, token, archivo, SHA-256..."
                className="w-full rounded-xl border-2 border-slate-700 bg-[#050b14] py-2 pl-9 pr-8 font-mono text-[11px] font-semibold text-white outline-none transition focus:border-cyan-400"
              />
              {iocQuery && (
                <button
                  type="button"
                  onClick={() => onChangeIocQuery('')}
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-white"
                  aria-label="Limpiar búsqueda"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="space-y-1.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-cyan-300">
                Pistas IOC sugeridas
              </span>
              <div className="flex flex-col gap-2">
                {scenario.recommendedIocs.map((ioc) => (
                  <button
                    key={ioc.value}
                    type="button"
                    onClick={() => onChangeIocQuery(ioc.value)}
                    className={`anime-btn rounded-xl border-2 px-3 py-2 text-left transition hover:-translate-y-0.5 ${
                      iocQuery === ioc.value
                        ? 'border-cyan-300 bg-cyan-500/20 text-cyan-100 shadow-[2px_2px_0_rgba(34,211,238,0.35)]'
                        : 'border-slate-700/80 bg-[#070d18] text-slate-200 hover:border-cyan-400/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-bold">{ioc.value}</span>
                      <span className="rounded-full border border-slate-600 bg-slate-800 px-1.5 py-0.5 text-[9px] font-bold uppercase text-cyan-200">
                        {ioc.label}
                      </span>
                    </div>
                    <p className="mt-1 text-[10px] text-slate-400">{ioc.note}</p>
                  </button>
                ))}
              </div>
            </div>

            {iocQuery.trim() && (
              <div className="space-y-2 rounded-2xl border-2 border-cyan-400/40 bg-[#050b14] p-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Coincidencias</span>
                  <span className="rounded-full bg-cyan-500/20 px-2 py-0.5 font-mono text-xs font-black text-cyan-200">
                    {iocStats.matches.length}
                  </span>
                </div>
                {iocStats.earliestTs && iocStats.latestTs ? (
                  <>
                    <div className="grid grid-cols-2 gap-2 text-[10px]">
                      <div className="rounded-xl border border-amber-400/35 bg-amber-950/25 p-2">
                        <div className="font-bold text-amber-200/80">1ª aparición</div>
                        <div className="font-mono font-bold text-amber-200">
                          {formatTimestampMs(iocStats.earliestTs)}
                        </div>
                      </div>
                      <div className="rounded-xl border border-rose-400/35 bg-rose-950/25 p-2">
                        <div className="font-bold text-rose-200/80">Dwell time</div>
                        <div className="font-mono font-bold text-rose-200">
                          {formatDuration(iocStats.dwellTimeMs)}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onJumpToEvent(iocStats.matches[0])}
                      className="anime-btn w-full rounded-xl border-2 border-cyan-300 bg-cyan-500/20 py-2 text-[11px] font-extrabold text-cyan-100 transition hover:-translate-y-0.5 hover:bg-cyan-500/30"
                    >
                      Saltar a primera aparición ({iocStats.matches[0].id})
                    </button>
                  </>
                ) : (
                  <p className="text-[11px] text-slate-400">
                    Sin coincidencias en los eventos capturados hasta ahora.
                  </p>
                )}
              </div>
            )}
          </>
        )}

        {/* 2. TEMPORAL PIVOT */}
        {activeMode === 'temporal_pivot' && (
          <>
            <p className="rounded-xl border border-sky-500/25 bg-sky-950/20 p-2.5 text-[11px] leading-relaxed text-slate-300">
              🎯 Enfoca la lupa alrededor de una alerta (<span className="font-mono font-bold text-sky-300">t0</span>) para ver qué pasó justo antes y después (<span className="font-mono text-white">[-Δt, +Δt]</span>).
            </p>

            {pivotEvent ? (
              <div className="space-y-1.5 rounded-2xl border-2 border-cyan-400/50 bg-cyan-500/10 p-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-black text-cyan-200">
                    🎯 Pivote t0: {pivotEvent.id}
                  </span>
                  <button
                    type="button"
                    onClick={onClearPivot}
                    className="rounded-lg border border-slate-600 px-2 py-0.5 text-[10px] font-bold text-slate-300 hover:border-rose-400 hover:text-rose-200"
                  >
                    Quitar
                  </button>
                </div>
                <p className="text-[11px] font-medium text-white">{pivotEvent.summary}</p>
                <p className="font-mono text-[10px] text-cyan-200/80">
                  {formatTimestampMs(pivotEvent.ts)} UTC · {pivotEvent.track}
                </p>
                <label className="mt-2 flex cursor-pointer items-center gap-2 rounded-xl border border-cyan-400/30 bg-[#050b14] px-2.5 py-1.5 text-[11px] font-bold text-cyan-100">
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
              <div className="rounded-2xl border-2 border-dashed border-slate-600 bg-[#060c16] p-4 text-center text-[11px] text-slate-400">
                Selecciona cualquier pista en el Escáner o la Bitácora y pulsa{' '}
                <strong className="text-cyan-300">&quot;Usar como pivote t0&quot;</strong> en la Lupa de Kira.
              </div>
            )}

            <div className="space-y-2.5 rounded-2xl border-2 border-slate-700/80 bg-[#050b14] p-3">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-slate-300">Radio de ventana (±Δt)</span>
                <span className="rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-2 py-0.5 font-mono font-black text-cyan-200">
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
              <div className="flex flex-wrap gap-1.5">
                {[500, 2000, 5000, 12000, 25000].map((ms) => (
                  <button
                    key={ms}
                    type="button"
                    onClick={() => onChangePivotWindow(ms)}
                    className={`anime-btn rounded-xl border-2 px-2 py-1 font-mono text-[10px] font-bold transition ${
                      pivotWindowMs === ms
                        ? 'border-cyan-300 bg-cyan-500/25 text-cyan-100'
                        : 'border-slate-700 bg-slate-900 text-slate-400 hover:border-cyan-400/50 hover:text-white'
                    }`}
                  >
                    ±{formatDuration(ms)}
                  </button>
                ))}
              </div>
              {pivotActive && pivotEvent && (
                <div className="pt-1 text-[10px] font-bold text-slate-300">
                  Eventos en ventana: <strong className="font-mono text-cyan-300">{pivotCount}</strong>
                </div>
              )}
            </div>
          </>
        )}

        {/* 3. CADENCE / AI-FINGERPRINT */}
        {activeMode === 'cadence' && (
          <>
            <p className="rounded-xl border border-rose-500/25 bg-rose-950/20 p-2.5 text-[11px] leading-relaxed text-slate-300">
              ⚡ Mide <span className="font-mono font-bold text-white">Δt</span> entre eventos para atrapar la velocidad imposible de un <strong className="text-rose-300">robot atacante IA</strong>.
            </p>

            <div className="space-y-2.5 rounded-2xl border-2 border-slate-700/80 bg-[#050b14] p-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                  AI-Fingerprint Score
                </span>
                <span
                  className={`rounded-full border-2 px-2.5 py-0.5 font-mono text-xs font-black ${
                    cadence.syntheticScore >= 60
                      ? 'border-rose-400 bg-rose-500/25 text-rose-200'
                      : cadence.syntheticScore >= 28
                        ? 'border-amber-400 bg-amber-500/25 text-amber-200'
                        : 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                  }`}
                >
                  {cadence.syntheticScore}/100
                </span>
              </div>

              <div className="h-3 w-full overflow-hidden rounded-full border border-slate-700 bg-slate-900">
                <div
                  className={`h-full transition-all duration-300 ${
                    cadence.syntheticScore >= 60
                      ? 'bg-gradient-to-r from-amber-400 to-rose-500'
                      : cadence.syntheticScore >= 28
                        ? 'bg-gradient-to-r from-yellow-300 to-amber-500'
                        : 'bg-gradient-to-r from-cyan-400 to-emerald-400'
                  }`}
                  style={{ width: `${cadence.syntheticScore}%` }}
                />
              </div>

              <div className="text-xs font-black text-white">{cadence.classification}</div>
              <p className="text-[10px] leading-relaxed text-slate-400">{cadence.summary}</p>

              <div className="grid grid-cols-3 gap-1.5 pt-1 font-mono text-[10px]">
                <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/20 p-2 text-center">
                  <div className="text-slate-400">Mín Δt</div>
                  <div className="font-black text-cyan-300">{formatDuration(cadence.minDeltaMs)}</div>
                </div>
                <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-2 text-center">
                  <div className="text-slate-400">Mediana</div>
                  <div className="font-black text-white">{formatDuration(cadence.medianDeltaMs)}</div>
                </div>
                <div className="rounded-xl border border-rose-500/35 bg-rose-950/25 p-2 text-center">
                  <div className="text-slate-400">&lt;250ms</div>
                  <div className="font-black text-rose-300">{cadence.burstCount}</div>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[10px] font-black uppercase tracking-wider text-rose-300">
                Ráfagas más rápidas
              </div>
              {[...cadence.points]
                .sort((a, b) => a.deltaMs - b.deltaMs)
                .slice(0, 5)
                .map((p) => (
                  <div
                    key={p.eventId}
                    className={`flex items-center justify-between rounded-xl border px-2.5 py-1.5 font-mono text-[10px] ${
                      p.isSynthetic
                        ? 'border-rose-400/45 bg-rose-950/25'
                        : 'border-slate-700/80 bg-[#060c16]'
                    }`}
                  >
                    <span className="font-bold text-white">{p.eventId}</span>
                    <span className="mx-2 truncate text-slate-400">{p.track}</span>
                    <span className={p.isSynthetic ? 'font-black text-rose-300' : 'font-bold text-cyan-300'}>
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
            <p className="rounded-xl border border-violet-500/25 bg-violet-950/20 p-2.5 text-[11px] leading-relaxed text-slate-300">
              📜 Activa hechizos de detección <span className="font-mono font-bold text-violet-300">Sigma</span> y filtra por <strong className="text-white">tácticas MITRE ATT&CK</strong>.
            </p>

            <div className="space-y-1">
              <label
                htmlFor="tactic-select"
                className="text-[10px] font-black uppercase tracking-wider text-violet-300"
              >
                Táctica MITRE ATT&CK
              </label>
              <select
                id="tactic-select"
                value={selectedTactic}
                onChange={(e) => onChangeTactic(e.target.value)}
                className="w-full rounded-xl border-2 border-slate-700 bg-[#050b14] px-2.5 py-2 text-[11px] font-semibold text-white outline-none focus:border-violet-400"
              >
                {MITRE_TACTICS_LIST.map((t) => (
                  <option key={t} value={t}>
                    {t === 'All' ? 'Todas las tácticas' : t}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-wider text-violet-300">
                  Reglas Sigma
                </span>
                <span className="rounded-full bg-violet-500/20 px-2 py-0.5 font-mono text-[10px] font-black text-violet-200">
                  {sigmaCount} visibles
                </span>
              </div>

              {SIGMA_RULES.map((rule) => {
                const isActive = activeRuleIds.includes(rule.id);
                const isExpanded = expandedRuleId === rule.id;
                return (
                  <div
                    key={rule.id}
                    className={`rounded-2xl border-2 p-2.5 transition ${
                      isActive
                        ? 'border-violet-300 bg-violet-500/15 shadow-[2px_2px_0_rgba(167,139,250,0.3)]'
                        : 'border-slate-700/80 bg-[#060c16]'
                    }`}
                  >
                    <label className="flex cursor-pointer items-start gap-2">
                      <input
                        type="checkbox"
                        checked={isActive}
                        onChange={() => onToggleRule(rule.id)}
                        className="mt-0.5 accent-violet-400"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[11px] font-bold leading-tight text-white">
                            {rule.title}
                          </span>
                          <span
                            className={`shrink-0 rounded-full border px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase ${
                              rule.level === 'critical'
                                ? 'border-rose-400/50 bg-rose-500/20 text-rose-200'
                                : 'border-amber-400/50 bg-amber-500/20 text-amber-200'
                            }`}
                          >
                            {rule.level}
                          </span>
                        </div>
                        <p className="mt-1 text-[10px] text-slate-400">{rule.description}</p>
                      </div>
                    </label>
                    <button
                      type="button"
                      onClick={() => setExpandedRuleId(isExpanded ? null : rule.id)}
                      className="mt-1.5 font-mono text-[10px] font-bold text-cyan-300 hover:underline"
                    >
                      {isExpanded ? 'Ocultar YAML ▲' : 'Ver regla YAML ▼'}
                    </button>
                    {isExpanded && (
                      <pre className="mt-1.5 overflow-x-auto rounded-xl border border-slate-700 bg-[#040810] p-2 font-mono text-[9px] leading-relaxed text-slate-300">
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
            <p className="rounded-xl border border-emerald-500/25 bg-emerald-950/20 p-2.5 text-[11px] leading-relaxed text-slate-300">
              🛡️ Sello mágico <span className="font-mono font-bold text-emerald-300">SHA-256</span> en vivo con <strong className="text-white">Web Crypto API</strong> para comprobar que nadie alteró las pruebas.
            </p>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={onVerifyIntegrity}
                className="anime-btn flex items-center justify-center gap-1.5 rounded-xl border-2 border-emerald-300/70 bg-emerald-500/20 py-2.5 text-[11px] font-black text-emerald-100 shadow-[2px_2px_0_rgba(16,185,129,0.3)] transition hover:-translate-y-0.5 hover:bg-emerald-500/30"
              >
                <ShieldCheck className="h-4 w-4" />
                Recalcular y Verificar Cadena SHA-256
              </button>

              {!hasTamperedEvent ? (
                <button
                  type="button"
                  onClick={onSimulateTamper}
                  className="anime-btn flex items-center justify-center gap-1.5 rounded-xl border-2 border-rose-400/55 bg-rose-500/15 py-2 text-[11px] font-extrabold text-rose-200 transition hover:-translate-y-0.5 hover:bg-rose-500/25"
                >
                  <AlertOctagon className="h-3.5 w-3.5" />
                  Simular manipulación de evidencia
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onRestoreEvidence}
                  className="anime-btn flex items-center justify-center gap-1.5 rounded-xl border-2 border-amber-300/70 bg-amber-500/20 py-2 text-[11px] font-extrabold text-amber-100 transition hover:-translate-y-0.5 hover:bg-amber-500/30"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Restaurar evidencia original intacta
                </button>
              )}
            </div>

            {integrityResult && (
              <div
                className={`space-y-2 rounded-2xl border-2 p-3 ${
                  integrityResult.isIntact
                    ? 'border-emerald-400/60 bg-emerald-500/12'
                    : 'border-rose-400/70 bg-rose-500/15'
                }`}
              >
                <div className="flex items-center gap-2">
                  {integrityResult.isIntact ? (
                    <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-300" />
                  ) : (
                    <ShieldAlert className="h-4 w-4 shrink-0 text-rose-300" />
                  )}
                  <span
                    className={`text-xs font-black ${
                      integrityResult.isIntact ? 'text-emerald-200' : 'text-rose-200'
                    }`}
                  >
                    {integrityResult.isIntact
                      ? '✅ CADENA DE CUSTODIA ÍNTEGRA'
                      : '🚨 ¡CADENA ROTA — PRUEBA ALTERADA!'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 font-mono text-[10px]">
                  <div className="rounded-xl border border-slate-700 bg-[#050b14] p-2">
                    <div className="text-slate-400">Eventos válidos</div>
                    <div className="font-black text-white">
                      {integrityResult.validCount}/{integrityResult.totalEvents}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-700 bg-[#050b14] p-2">
                    <div className="text-slate-400">Ruptura en</div>
                    <div
                      className={`font-black ${
                        integrityResult.brokenAtId ? 'text-rose-300' : 'text-emerald-300'
                      }`}
                    >
                      {integrityResult.brokenAtId ?? 'Ninguno'}
                    </div>
                  </div>
                </div>

                {integrityResult.brokenReason && (
                  <p className="rounded-xl border border-rose-400/40 bg-[#050b14] p-2 font-mono text-[10px] leading-relaxed text-rose-200">
                    {integrityResult.brokenReason}
                  </p>
                )}

                <div className="max-h-36 space-y-1 overflow-y-auto pt-1">
                  {integrityResult.details.map((d) => (
                    <div
                      key={d.id}
                      className={`flex items-center justify-between rounded-xl border px-2.5 py-1 font-mono text-[9px] font-bold ${
                        d.valid
                          ? 'border-emerald-500/30 bg-[#050b14] text-emerald-300'
                          : 'border-rose-400/50 bg-rose-500/20 text-rose-200'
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
