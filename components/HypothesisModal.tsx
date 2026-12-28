'use client';

import React, { useEffect, useState } from 'react';
import { X, CheckCircle2, XCircle, Clock, Zap, Flag, Swords } from 'lucide-react';
import { evaluateHypothesis, formatDuration, formatTimestampMs } from '@/lib/forensics';
import type { HypothesisResult, OCSFEvent, ScenarioDefinition } from '@/lib/types';

interface HypothesisModalProps {
  isOpen: boolean;
  onClose: () => void;
  scenario: ScenarioDefinition;
  allEvents: OCSFEvent[];
  patientZeroGuessId: string | null;
  onChangePatientZeroGuess: (id: string | null) => void;
  onEvaluated: (result: HypothesisResult) => void;
}

export function HypothesisModal({
  isOpen,
  onClose,
  scenario,
  allEvents,
  patientZeroGuessId,
  onChangePatientZeroGuess,
  onEvaluated,
}: HypothesisModalProps) {
  const [selectedVector, setSelectedVector] = useState<string>('');
  const [result, setResult] = useState<HypothesisResult | null>(null);

  useEffect(() => {
    setSelectedVector('');
    setResult(null);
  }, [scenario.id]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const evaluation = evaluateHypothesis(
      allEvents,
      scenario,
      patientZeroGuessId,
      selectedVector
    );
    if (evaluation) {
      setResult(evaluation);
      onEvaluated(evaluation);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-2xl border-2 border-violet-400/70 bg-[#090e1c] shadow-[6px_6px_0_rgba(167,139,250,0.35)] overflow-hidden">
        {/* Showdown Header: Kira vs Phantom-X */}
        <div className="relative flex flex-wrap items-center justify-between gap-3 border-b-2 border-violet-400/40 bg-gradient-to-r from-cyan-950/70 via-violet-950/70 to-rose-950/70 px-4 py-3.5">
          <div className="flex items-center gap-3">
            {/* Kira Avatar */}
            <div className="flex items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/game/hero-detective.jpg"
                alt="Kira"
                className="h-12 w-12 rounded-full border-2 border-cyan-300 object-cover shadow-[0_0_12px_rgba(34,211,238,0.5)]"
              />
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-amber-300 bg-amber-400/20 text-amber-200 shadow">
                <Swords className="h-4 w-4" />
              </span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/game/boss-phantom.jpg"
                alt="Phantom-X"
                className="h-12 w-12 rounded-full border-2 border-rose-400 object-cover shadow-[0_0_12px_rgba(244,63,94,0.5)]"
              />
            </div>

            <div>
              <h2 className="text-sm sm:text-base font-black tracking-wide text-white">
                ¡Duelo Forense: Kira vs Phantom-X!
              </h2>
              <p className="text-[11px] font-semibold text-cyan-200/90">{scenario.title}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="anime-btn rounded-full border-2 border-white/20 bg-black/40 p-1.5 text-slate-200 hover:border-white/50 hover:text-white"
            aria-label="Cerrar modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-4 text-xs max-h-[82vh] overflow-y-auto">
          {/* Patient Zero Selection */}
          <div className="space-y-1.5">
            <label htmlFor="pz-select" className="flex items-center gap-1.5 font-black text-cyan-100">
              <Flag className="h-4 w-4 text-amber-300" />
              1. ¿Cuál fue el evento Paciente Cero (el primer golpe)?
            </label>
            <select
              id="pz-select"
              value={patientZeroGuessId ?? ''}
              onChange={(e) => onChangePatientZeroGuess(e.target.value || null)}
              className="w-full rounded-xl border-2 border-violet-400/50 bg-[#060a14] px-3 py-2.5 text-xs font-medium text-white outline-none focus:border-cyan-300"
              required
            >
              <option value="">Selecciona un evento de la línea de tiempo…</option>
              {allEvents.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.id} · {formatTimestampMs(ev.ts)} · [{ev.track}] {ev.summary}
                </option>
              ))}
            </select>
          </div>

          {/* Initial Vector Selection */}
          <div className="space-y-2">
            <span className="block font-black text-cyan-100">
              2. ¿Cuál fue el Vector Inicial del ataque?
            </span>
            <div className="space-y-2">
              {scenario.vectorOptions.map((opt, idx) => (
                <label
                  key={opt}
                  className={`flex items-start gap-2.5 rounded-2xl border-2 p-2.5 cursor-pointer transition-all ${
                    selectedVector === opt
                      ? 'border-cyan-300 bg-cyan-500/20 text-white shadow-[3px_3px_0_rgba(34,211,238,0.3)] -translate-y-0.5'
                      : 'border-white/15 bg-[#060a14]/85 text-slate-200 hover:border-violet-400/60 hover:bg-violet-500/10'
                  }`}
                >
                  <input
                    type="radio"
                    name="vector"
                    value={opt}
                    checked={selectedVector === opt}
                    onChange={() => setSelectedVector(opt)}
                    className="mt-0.5 accent-cyan-400"
                    required
                  />
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10 text-[10px] font-black text-amber-200">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="font-semibold leading-snug">{opt}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Result Panel */}
          {result && (
            <div
              className={`rounded-2xl border-2 p-4 space-y-3 shadow-[4px_4px_0_rgba(0,0,0,0.35)] ${
                result.score === 100
                  ? 'border-emerald-300 bg-gradient-to-br from-emerald-500/20 to-cyan-500/15'
                  : 'border-amber-300 bg-gradient-to-br from-amber-500/20 to-rose-500/15'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-white">
                  {result.score === 100 ? '🏆 ¡Kira gana el duelo!' : '⚡ ¡Casi! Revisa las pistas'}
                </span>
                <span
                  className={`rounded-full border-2 px-3 py-0.5 font-mono text-xs font-black shadow ${
                    result.score === 100
                      ? 'border-emerald-200 bg-emerald-400 text-slate-950'
                      : 'border-amber-200 bg-amber-400 text-slate-950'
                  }`}
                >
                  {result.score} / 100 PTS
                </span>
              </div>

              <p className="text-[11.5px] leading-relaxed text-white/95 font-medium">
                {result.feedback}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
                <div className="flex items-start gap-2 rounded-xl border-2 border-white/15 bg-[#060a14]/85 p-2.5">
                  {result.isPatientZeroCorrect ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="text-[10px] font-bold uppercase text-slate-400">Paciente Cero real</div>
                    <div className="font-mono font-black text-cyan-300">
                      {result.actualPatientZeroId} ({formatTimestampMs(result.actualPatientZeroTs)})
                    </div>
                    <div className="text-[10px] text-slate-300">{result.actualPatientZeroSummary}</div>
                  </div>
                </div>

                <div className="flex items-start gap-2 rounded-xl border-2 border-white/15 bg-[#060a14]/85 p-2.5">
                  {result.isVectorCorrect ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="text-[10px] font-bold uppercase text-slate-400">Vector Inicial real</div>
                    <div className="font-bold text-white">{result.actualVector}</div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 font-mono text-[11px]">
                <div className="flex items-center gap-2 rounded-xl border-2 border-amber-400/45 bg-amber-500/10 p-2.5">
                  <Zap className="h-4 w-4 text-amber-300 shrink-0" />
                  <div>
                    <div className="text-[10px] font-sans font-bold text-amber-200/90">Breakout Time real</div>
                    <div className="font-black text-amber-200">{formatDuration(result.breakoutTimeMs)}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-xl border-2 border-rose-400/45 bg-rose-500/10 p-2.5">
                  <Clock className="h-4 w-4 text-rose-300 shrink-0" />
                  <div>
                    <div className="text-[10px] font-sans font-bold text-rose-200/90">Dwell Time hasta alerta</div>
                    <div className="font-black text-rose-200">{formatDuration(result.dwellTimeMs)}</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="anime-btn rounded-xl border-2 border-white/20 bg-white/5 px-4 py-2 text-xs font-bold text-slate-200 hover:border-white/40 hover:text-white"
            >
              Cerrar
            </button>
            <button
              type="submit"
              className="anime-btn rounded-xl border-2 border-violet-300 bg-gradient-to-r from-cyan-500 via-violet-500 to-fuchsia-500 px-5 py-2 text-xs font-black text-white shadow-[3px_3px_0_rgba(34,211,238,0.3)] hover:brightness-110"
            >
              ⚔️ Comprobar Hipótesis
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
