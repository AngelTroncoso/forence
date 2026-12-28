'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import {
  Play,
  Pause,
  RotateCcw,
  Download,
  Upload,
  ShieldCheck,
  ShieldAlert,
  Target,
  Activity,
} from 'lucide-react';
import { SCENARIO_LIST } from '@/lib/scenarios';
import type { IntegrityCheckResult, ScenarioId } from '@/lib/types';

interface TopBarProps {
  scenarioId: ScenarioId;
  onSelectScenario: (id: ScenarioId) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  speed: number;
  onChangeSpeed: (speed: number) => void;
  onReset: () => void;
  onExportJsonl: () => void;
  onImportJsonl: (file: File) => void;
  integrityStatus: IntegrityCheckResult | null;
  onOpenIntegrityTab: () => void;
  onOpenHypothesis: () => void;
  capturedCount: number;
  totalCount: number;
  hasPatientZeroMark: boolean;
}

export function TopBar({
  scenarioId,
  onSelectScenario,
  isPlaying,
  onTogglePlay,
  speed,
  onChangeSpeed,
  onReset,
  onExportJsonl,
  onImportJsonl,
  integrityStatus,
  onOpenIntegrityTab,
  onOpenHypothesis,
  capturedCount,
  totalCount,
  hasPatientZeroMark,
}: TopBarProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportJsonl(file);
      e.target.value = '';
    }
  };

  const isIntact = integrityStatus ? integrityStatus.isIntact : true;

  return (
    <header className="sticky top-0 z-30 border-b border-soc-border bg-soc-panel/95 backdrop-blur-md">
      <div className="mx-auto flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-500/40 bg-cyan-500/10 text-cyan-300 shadow-[0_0_16px_rgba(34,211,238,0.18)]">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold tracking-wide text-soc-text">
                RetroForensics <span className="text-cyan-400">2026</span>
              </h1>
              <span className="rounded border border-cyan-500/30 bg-cyan-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase text-cyan-300">
                DFIR Lab
              </span>
            </div>
            <p className="text-[11px] text-soc-muted">
              Time-Travel Forensics · OCSF · SHA-256 Chain
            </p>
          </div>
        </div>

        {/* Scenario Selector */}
        <div className="flex flex-1 items-center justify-center gap-2 min-w-[240px] max-w-md">
          <label htmlFor="scenario-select" className="text-[11px] font-medium text-soc-muted shrink-0">
            Escenario:
          </label>
          <select
            id="scenario-select"
            value={scenarioId}
            onChange={(e) => onSelectScenario(e.target.value as ScenarioId)}
            className="w-full rounded-md border border-soc-borderStrong bg-soc-bg px-2.5 py-1.5 text-xs font-medium text-soc-text outline-none transition focus:border-cyan-400"
          >
            {SCENARIO_LIST.map((sc) => (
              <option key={sc.id} value={sc.id}>
                {sc.shortName} — {sc.yearTag}
              </option>
            ))}
          </select>
        </div>

        {/* Stream & Forensic Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Play/Pause */}
          <div className="flex items-center rounded-md border border-soc-borderStrong bg-soc-bg p-0.5">
            <button
              type="button"
              onClick={onTogglePlay}
              className={`flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition ${
                isPlaying
                  ? 'bg-amber-500/20 text-amber-300 hover:bg-amber-500/30'
                  : 'bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30'
              }`}
              title={isPlaying ? 'Pausar stream en vivo' : 'Reanudar stream en vivo'}
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{isPlaying ? 'Pausar' : capturedCount >= totalCount ? 'Replay' : 'Play'}</span>
            </button>

            <select
              aria-label="Velocidad de reproducción"
              value={speed}
              onChange={(e) => onChangeSpeed(Number(e.target.value))}
              className="bg-transparent px-1.5 py-1 font-mono text-[11px] text-soc-muted outline-none hover:text-soc-text"
            >
              <option value={0.5} className="bg-soc-panel">0.5x</option>
              <option value={1} className="bg-soc-panel">1x</option>
              <option value={2} className="bg-soc-panel">2x</option>
              <option value={4} className="bg-soc-panel">4x</option>
            </select>

            <button
              type="button"
              onClick={onReset}
              className="rounded p-1 text-soc-muted transition hover:bg-soc-panelAlt hover:text-soc-text"
              title="Reiniciar escenario y restaurar evidencia"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Counter */}
          <span className="hidden sm:inline-flex items-center rounded border border-soc-border bg-soc-bg px-2 py-1 font-mono text-[11px] text-soc-muted">
            {capturedCount}/{totalCount} ev
          </span>

          {/* Export / Import */}
          <button
            type="button"
            onClick={onExportJsonl}
            disabled={capturedCount === 0}
            className="flex items-center gap-1 rounded-md border border-soc-borderStrong bg-soc-bg px-2.5 py-1.5 text-xs text-soc-text transition hover:border-cyan-500/50 hover:text-cyan-300 disabled:opacity-40"
            title="Exportar eventos preservados en formato .jsonl"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden md:inline">.jsonl</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".jsonl,.json,.txt"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1 rounded-md border border-soc-borderStrong bg-soc-bg px-2 py-1.5 text-xs text-soc-muted transition hover:border-cyan-500/50 hover:text-soc-text"
            title="Importar archivo .jsonl para verificar integridad"
          >
            <Upload className="h-3.5 w-3.5" />
          </button>

          {/* Integrity Pill */}
          <button
            type="button"
            onClick={onOpenIntegrityTab}
            className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-mono text-[11px] font-medium transition ${
              isIntact
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                : 'border-red-500/50 bg-red-500/15 text-red-300 animate-pulse hover:bg-red-500/25'
            }`}
            title="Verificar cadena de custodia SHA-256"
          >
            {isIntact ? (
              <ShieldCheck className="h-3.5 w-3.5" />
            ) : (
              <ShieldAlert className="h-3.5 w-3.5" />
            )}
            <span className="hidden lg:inline">{isIntact ? 'CANDADO SHA-256 OK' : '¡PISTA ALTERADA!'}</span>
          </button>

          {/* Hypothesis CTA */}
          <button
            type="button"
            onClick={onOpenHypothesis}
            className={`flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition ${
              hasPatientZeroMark
                ? 'border-violet-400/60 bg-violet-500/25 text-violet-100 hover:bg-violet-500/35'
                : 'border-violet-500/40 bg-violet-500/10 text-violet-300 hover:bg-violet-500/20'
            }`}
          >
            <Target className="h-3.5 w-3.5" />
            <span>¡Adivina el inicio!</span>
          </button>

          {/* Anime / Game Mode Link */}
          <Link
            href="/game"
            className="flex items-center gap-1.5 rounded-md border border-fuchsia-400/60 bg-gradient-to-r from-fuchsia-600 via-violet-600 to-cyan-500 px-3 py-1.5 text-xs font-bold text-white shadow-[0_0_16px_rgba(217,70,239,0.35)] transition hover:scale-[1.03] hover:brightness-110 active:scale-[0.98]"
            title="Ir al modo videojuego / anime CyberQuest 2026"
          >
            <span aria-hidden="true">🎮</span>
            <span>Modo Anime</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
