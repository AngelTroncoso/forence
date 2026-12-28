'use client';

import React, { useEffect, useState } from 'react';
import { X, Target, CheckCircle2, XCircle, Clock, Zap, Flag } from 'lucide-react';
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-xl rounded-xl border border-soc-borderStrong bg-soc-panel shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-soc-border bg-soc-panelAlt px-4 py-3">
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5 text-violet-400" />
            <div>
              <h2 className="text-sm font-bold text-soc-text">Evaluar Hipótesis DFIR</h2>
              <p className="text-[11px] text-soc-muted">{scenario.title}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-soc-muted hover:bg-soc-bg hover:text-soc-text"
            aria-label="Cerrar modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-4 space-y-4 text-xs">
          {/* Patient Zero Selection */}
          <div className="space-y-1.5">
            <label htmlFor="pz-select" className="flex items-center gap-1.5 font-semibold text-soc-text">
              <Flag className="h-3.5 w-3.5 text-violet-400" />
              1. ¿Cuál fue el evento Paciente Cero (primer evento malicioso)?
            </label>
            <select
              id="pz-select"
              value={patientZeroGuessId ?? ''}
              onChange={(e) => onChangePatientZeroGuess(e.target.value || null)}
              className="w-full rounded-md border border-soc-borderStrong bg-soc-bg px-2.5 py-2 text-xs text-soc-text outline-none focus:border-violet-400"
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
          <div className="space-y-1.5">
            <span className="block font-semibold text-soc-text">
              2. ¿Cuál fue el Vector Inicial del ataque?
            </span>
            <div className="space-y-1.5">
              {scenario.vectorOptions.map((opt) => (
                <label
                  key={opt}
                  className={`flex items-start gap-2 rounded-md border p-2 cursor-pointer transition ${
                    selectedVector === opt
                      ? 'border-violet-400 bg-violet-500/15 text-violet-100'
                      : 'border-soc-border bg-soc-bg/70 text-soc-text hover:border-soc-borderStrong'
                  }`}
                >
                  <input
                    type="radio"
                    name="vector"
                    value={opt}
                    checked={selectedVector === opt}
                    onChange={() => setSelectedVector(opt)}
                    className="mt-0.5 accent-violet-400"
                    required
                  />
                  <span>{opt}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Result Panel */}
          {result && (
            <div
              className={`rounded-lg border p-3.5 space-y-3 ${
                result.score === 100
                  ? 'border-emerald-500/50 bg-emerald-500/10'
                  : 'border-amber-500/50 bg-amber-500/10'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-soc-text">
                  Resultado de la Investigación
                </span>
                <span
                  className={`rounded px-2 py-0.5 font-mono text-xs font-bold ${
                    result.score === 100
                      ? 'bg-emerald-500/20 text-emerald-200'
                      : 'bg-amber-500/20 text-amber-200'
                  }`}
                >
                  {result.score} / 100 pts
                </span>
              </div>

              <p className="text-[11px] leading-relaxed text-soc-text/95">{result.feedback}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                <div className="flex items-start gap-2 rounded border border-soc-border bg-soc-bg/80 p-2">
                  {result.isPatientZeroCorrect ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="text-[10px] text-soc-muted">Paciente Cero real</div>
                    <div className="font-mono font-semibold text-cyan-300">
                      {result.actualPatientZeroId} ({formatTimestampMs(result.actualPatientZeroTs)})
                    </div>
                    <div className="text-[10px] text-soc-muted">{result.actualPatientZeroSummary}</div>
                  </div>
                </div>

                <div className="flex items-start gap-2 rounded border border-soc-border bg-soc-bg/80 p-2">
                  {result.isVectorCorrect ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="text-[10px] text-soc-muted">Vector Inicial real</div>
                    <div className="font-medium text-soc-text">{result.actualVector}</div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
                <div className="flex items-center gap-2 rounded border border-soc-border bg-soc-bg/80 p-2">
                  <Zap className="h-4 w-4 text-amber-300 shrink-0" />
                  <div>
                    <div className="text-[10px] text-soc-muted font-sans">Breakout Time real</div>
                    <div className="font-bold text-amber-300">{formatDuration(result.breakoutTimeMs)}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded border border-soc-border bg-soc-bg/80 p-2">
                  <Clock className="h-4 w-4 text-red-300 shrink-0" />
                  <div>
                    <div className="text-[10px] text-soc-muted font-sans">Dwell Time hasta alerta</div>
                    <div className="font-bold text-red-300">{formatDuration(result.dwellTimeMs)}</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-soc-borderStrong px-3 py-1.5 text-xs text-soc-muted hover:text-soc-text"
            >
              Cerrar
            </button>
            <button
              type="submit"
              className="rounded-md bg-violet-600 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-violet-500"
            >
              Comprobar Hipótesis
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
