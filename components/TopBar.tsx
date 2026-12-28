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
    <header className="sticky top-0 z-30 border-b-2 border-cyan-500/35 bg-[#070d1c]/95 shadow-[0_4px_0_rgba(34,211,238,0.16)] backdrop-blur-md">
      <div className="mx-auto flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
        {/* Brand: Cuartel General Cyber-Anime */}
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-cyan-300 bg-[#0b162c] shadow-[0_0_16px_rgba(34,211,238,0.45)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/game/hero-detective.jpg"
              alt="Kira — Detective Cyber"
              className="h-full w-full object-cover object-top"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-black tracking-wide text-white drop-shadow-[0_0_10px_rgba(34,211,238,0.45)]">
                RetroForensics{' '}
                <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-violet-300 bg-clip-text text-transparent">
                  2026
                </span>
              </h1>
              <span className="anime-badge border-fuchsia-400/70 bg-fuchsia-500/20 text-fuchsia-200">
                ANIME HQ
              </span>
            </div>
            <p className="text-[11px] font-medium text-cyan-200/75">
              Cuartel General Cyber-Anime · OCSF · SHA-256
            </p>
          </div>
        </div>

        {/* Scenario Selector */}
        <div className="flex flex-1 items-center justify-center gap-2 min-w-[240px] max-w-md">
          <label
            htmlFor="scenario-select"
            className="shrink-0 text-[11px] font-bold uppercase tracking-wider text-cyan-300"
          >
            Misión:
          </label>
          <select
            id="scenario-select"
            value={scenarioId}
            onChange={(e) => onSelectScenario(e.target.value as ScenarioId)}
            className="w-full rounded-xl border-2 border-cyan-500/40 bg-[#091224] px-3 py-1.5 text-xs font-bold text-slate-100 shadow-[2px_2px_0_rgba(34,211,238,0.2)] outline-none transition focus:border-cyan-300"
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
          <div className="flex items-center rounded-xl border-2 border-slate-700/80 bg-[#091224] p-0.5 shadow-[2px_2px_0_rgba(6,10,20,0.75)]">
            <button
              type="button"
              onClick={onTogglePlay}
              className={`anime-btn flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-extrabold ${
                isPlaying
                  ? 'border border-amber-400/60 bg-amber-500/25 text-amber-200 hover:bg-amber-500/35'
                  : 'border border-cyan-400/60 bg-cyan-500/25 text-cyan-200 hover:bg-cyan-500/35'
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
              className="bg-transparent px-1.5 py-1 font-mono text-[11px] font-bold text-cyan-200/80 outline-none hover:text-white"
            >
              <option value={0.5} className="bg-[#0b1324]">0.5x</option>
              <option value={1} className="bg-[#0b1324]">1x</option>
              <option value={2} className="bg-[#0b1324]">2x</option>
              <option value={4} className="bg-[#0b1324]">4x</option>
            </select>

            <button
              type="button"
              onClick={onReset}
              className="rounded-lg p-1 text-slate-300 transition hover:bg-cyan-500/20 hover:text-cyan-200"
              title="Reiniciar escenario y restaurar evidencia"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Counter */}
          <span className="hidden sm:inline-flex items-center rounded-xl border-2 border-slate-700/80 bg-[#091224] px-2.5 py-1 font-mono text-[11px] font-bold text-cyan-200/90 shadow-[2px_2px_0_rgba(6,10,20,0.75)]">
            {capturedCount}/{totalCount} ev
          </span>

          {/* Export / Import */}
          <button
            type="button"
            onClick={onExportJsonl}
            disabled={capturedCount === 0}
            className="anime-btn flex items-center gap-1 rounded-xl border-2 border-slate-600/80 bg-[#091224] px-2.5 py-1.5 text-xs font-bold text-slate-100 hover:border-cyan-400/70 hover:text-cyan-200 disabled:opacity-40 disabled:hover:translate-y-0"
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
            className="anime-btn flex items-center gap-1 rounded-xl border-2 border-slate-600/80 bg-[#091224] px-2 py-1.5 text-xs font-bold text-slate-300 hover:border-cyan-400/70 hover:text-cyan-200"
            title="Importar archivo .jsonl para verificar integridad"
          >
            <Upload className="h-3.5 w-3.5" />
          </button>

          {/* Integrity Pill */}
          <button
            type="button"
            onClick={onOpenIntegrityTab}
            className={`anime-btn flex items-center gap-1.5 rounded-xl border-2 px-2.5 py-1.5 font-mono text-[11px] font-extrabold ${
              isIntact
                ? 'border-emerald-400/70 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                : 'border-rose-400/80 bg-rose-500/25 text-rose-200 animate-pulse hover:bg-rose-500/35'
            }`}
            title="Verificar cadena de custodia SHA-256"
          >
            {isIntact ? (
              <ShieldCheck className="h-3.5 w-3.5" />
            ) : (
              <ShieldAlert className="h-3.5 w-3.5" />
            )}
            <span className="hidden lg:inline">
              {isIntact ? 'CANDADO SHA-256 OK' : '¡PISTA ALTERADA!'}
            </span>
          </button>

          {/* Hypothesis CTA */}
          <button
            type="button"
            onClick={onOpenHypothesis}
            className={`anime-btn flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold ${
              hasPatientZeroMark
                ? 'border-violet-300/80 bg-violet-500/30 text-violet-100 hover:bg-violet-500/40'
                : 'border-violet-400/60 bg-violet-500/15 text-violet-200 hover:bg-violet-500/25'
            }`}
          >
            <Target className="h-3.5 w-3.5" />
            <span>¡Adivina el inicio!</span>
          </button>

          {/* Anime Story Mode Link */}
          <Link
            href="/game"
            className="anime-btn flex items-center gap-1.5 rounded-xl border-2 border-fuchsia-300/80 bg-gradient-to-r from-fuchsia-600 via-violet-600 to-cyan-500 px-3 py-1.5 text-xs font-black text-white shadow-[0_0_18px_rgba(217,70,239,0.45),2px_2px_0_rgba(6,10,20,0.8)] hover:brightness-110"
            title="Ir al modo historia / videojuego CyberQuest 2026"
          >
            <span aria-hidden="true">🎮</span>
            <span>Modo Historia</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
