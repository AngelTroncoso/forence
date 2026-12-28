'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  AlertCircle,
  Gamepad2,
  Target,
  ShieldCheck,
  ShieldAlert,
  Sparkles,
  Lightbulb,
} from 'lucide-react';
import { TopBar } from '@/components/TopBar';
import { TimelineView } from '@/components/TimelineView';
import { InvestigationPanel } from '@/components/InvestigationPanel';
import { InspectorPanel } from '@/components/InspectorPanel';
import { HypothesisModal } from '@/components/HypothesisModal';
import { EventTable } from '@/components/EventTable';
import { MlPlaybookCard } from '@/components/MlPlaybookCard';
import { AttackStoryMap } from '@/components/AttackStoryMap';
import { SCENARIOS, generateScenarioEvents } from '@/lib/scenarios';
import { eventsToJsonl, parseJsonlToEvents, verifyEventChain } from '@/lib/crypto';
import {
  analyzeCadence,
  runRetroIocSearch,
  runSigmaFilter,
  runTemporalPivot,
} from '@/lib/forensics';
import type {
  ForensicMode,
  HypothesisResult,
  IntegrityCheckResult,
  OCSFEvent,
  ScenarioId,
} from '@/lib/types';

export default function RetroForensicsDashboard() {
  const [scenarioId, setScenarioId] = useState<ScenarioId>('autonomous_agent');
  const [allEvents, setAllEvents] = useState<OCSFEvent[]>([]);
  const [originalBackup, setOriginalBackup] = useState<OCSFEvent[]>([]);
  const [capturedCount, setCapturedCount] = useState<number>(0);

  // Playback state
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [speed, setSpeed] = useState<number>(1);
  const [scrubberRatio, setScrubberRatio] = useState<number>(1);

  // Selection & Forensic panel
  const [activeMode, setActiveMode] = useState<ForensicMode>('retro_ioc');
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

  // 1. Retro-IOC state
  const [iocQuery, setIocQuery] = useState<string>('');

  // 2. Temporal Pivot state
  const [pivotEventId, setPivotEventId] = useState<string | null>(null);
  const [pivotActive, setPivotActive] = useState<boolean>(false);
  const [pivotWindowMs, setPivotWindowMs] = useState<number>(5000);

  // 4. Sigma / TTP state
  const [selectedTactic, setSelectedTactic] = useState<string>('All');
  const [activeRuleIds, setActiveRuleIds] = useState<string[]>([]);

  // 5. Integrity state
  const [integrityResult, setIntegrityResult] = useState<IntegrityCheckResult | null>(null);
  const [hasTamperedEvent, setHasTamperedEvent] = useState<boolean>(false);

  // Hypothesis modal
  const [isHypothesisOpen, setIsHypothesisOpen] = useState<boolean>(false);
  const [patientZeroGuessId, setPatientZeroGuessId] = useState<string | null>(null);
  const [lastEvaluation, setLastEvaluation] = useState<HypothesisResult | null>(null);

  // Toast notification
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; message: string } | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((type: 'ok' | 'err', message: string) => {
    setToast({ type, message });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3500);
  }, []);

  const scenario = SCENARIOS[scenarioId];

  // Load deterministic SHA-256 signed events when scenario changes
  const loadScenario = useCallback(async (id: ScenarioId) => {
    const events = await generateScenarioEvents(id);
    setAllEvents(events);
    setOriginalBackup(events);
    setCapturedCount(Math.min(4, events.length));
    setScrubberRatio(1);
    setIsPlaying(true);
    setSelectedEventId(events[0]?.id ?? null);
    setIocQuery('');
    setPivotEventId(null);
    setPivotActive(false);
    setSelectedTactic('All');
    setActiveRuleIds([]);
    setHasTamperedEvent(false);
    setPatientZeroGuessId(null);
    setLastEvaluation(null);
    const check = await verifyEventChain(events.slice(0, Math.min(4, events.length)));
    setIntegrityResult(check);
  }, []);

  useEffect(() => {
    void loadScenario(scenarioId);
  }, [scenarioId, loadScenario]);

  // Live telemetry stream simulator timer
  useEffect(() => {
    if (!isPlaying || allEvents.length === 0) return;
    if (capturedCount >= allEvents.length) {
      setIsPlaying(false);
      return;
    }

    const intervalMs = Math.max(250, Math.round(1300 / speed));
    const timer = setTimeout(() => {
      setCapturedCount((prev) => {
        const next = Math.min(allEvents.length, prev + 1);
        return next;
      });
    }, intervalMs);

    return () => clearTimeout(timer);
  }, [isPlaying, capturedCount, allEvents.length, speed]);

  const capturedEvents = useMemo(
    () => allEvents.slice(0, capturedCount),
    [allEvents, capturedCount]
  );

  // Re-verify integrity automatically if no tamper simulation was run manually
  useEffect(() => {
    if (capturedEvents.length === 0 || hasTamperedEvent) return;
    let cancelled = false;
    void verifyEventChain(capturedEvents).then((res) => {
      if (!cancelled) setIntegrityResult(res);
    });
    return () => {
      cancelled = true;
    };
  }, [capturedEvents, hasTamperedEvent]);

  const selectedEvent = useMemo(
    () => capturedEvents.find((e) => e.id === selectedEventId) ?? null,
    [capturedEvents, selectedEventId]
  );

  const pivotEvent = useMemo(
    () => capturedEvents.find((e) => e.id === pivotEventId) ?? null,
    [capturedEvents, pivotEventId]
  );

  // Run forensic engines over capturedEvents
  const iocStats = useMemo(
    () => runRetroIocSearch(capturedEvents, iocQuery),
    [capturedEvents, iocQuery]
  );

  const pivotEvents = useMemo(
    () => (pivotActive && pivotEvent ? runTemporalPivot(capturedEvents, pivotEvent, pivotWindowMs) : capturedEvents),
    [capturedEvents, pivotActive, pivotEvent, pivotWindowMs]
  );

  const cadenceAnalysis = useMemo(
    () => analyzeCadence(capturedEvents),
    [capturedEvents]
  );

  const sigmaEvents = useMemo(
    () => runSigmaFilter(capturedEvents, selectedTactic, activeRuleIds),
    [capturedEvents, selectedTactic, activeRuleIds]
  );

  // Compute combined filtered view
  const { filteredEvents, highlightedIds, isFilterActive } = useMemo(() => {
    let result = capturedEvents;
    let filterActive = false;

    if (pivotActive && pivotEvent) {
      const pivotSet = new Set(pivotEvents.map((e) => e.id));
      result = result.filter((e) => pivotSet.has(e.id));
      filterActive = true;
    }

    if (iocQuery.trim().length > 0) {
      const iocSet = new Set(iocStats.matches.map((e) => e.id));
      result = result.filter((e) => iocSet.has(e.id));
      filterActive = true;
    }

    if (selectedTactic !== 'All' || activeRuleIds.length > 0) {
      const sigmaSet = new Set(sigmaEvents.map((e) => e.id));
      result = result.filter((e) => sigmaSet.has(e.id));
      filterActive = true;
    }

    return {
      filteredEvents: result,
      highlightedIds: new Set(result.map((e) => e.id)),
      isFilterActive: filterActive,
    };
  }, [
    capturedEvents,
    pivotActive,
    pivotEvent,
    pivotEvents,
    iocQuery,
    iocStats.matches,
    selectedTactic,
    activeRuleIds,
    sigmaEvents,
  ]);

  // Handlers
  const handleTogglePlay = () => {
    if (capturedCount >= allEvents.length) {
      setCapturedCount(1);
      setIsPlaying(true);
      setScrubberRatio(1);
      return;
    }
    setIsPlaying((prev) => !prev);
  };

  const handleReset = () => {
    void loadScenario(scenarioId);
    showToast('ok', 'Escenario reiniciado y cadena SHA-256 restaurada.');
  };

  const handleSelectEvent = (ev: OCSFEvent) => {
    setSelectedEventId(ev.id);
    if (capturedEvents.length > 1) {
      const min = Date.parse(capturedEvents[0].ts);
      const max = Date.parse(capturedEvents[capturedEvents.length - 1].ts);
      const span = Math.max(1000, max - min);
      const ratio = Math.max(0, Math.min(1, (Date.parse(ev.ts) - min) / span));
      setScrubberRatio(ratio);
    }
  };

  const handleUseAsPivot = (ev: OCSFEvent) => {
    setPivotEventId(ev.id);
    setPivotActive(true);
    setActiveMode('temporal_pivot');
    setIsPlaying(false);
    showToast('ok', `Pivote t0 establecido en ${ev.id} (±${(pivotWindowMs / 1000).toFixed(1)}s).`);
  };

  const handleTogglePatientZeroGuess = (ev: OCSFEvent) => {
    if (patientZeroGuessId === ev.id) {
      setPatientZeroGuessId(null);
      showToast('ok', `Marca de Paciente Cero quitada de ${ev.id}.`);
    } else {
      setPatientZeroGuessId(ev.id);
      showToast('ok', `${ev.id} marcado como candidato a Paciente Cero.`);
    }
  };

  const handleToggleRule = (ruleId: string) => {
    setActiveRuleIds((prev) =>
      prev.includes(ruleId) ? prev.filter((id) => id !== ruleId) : [...prev, ruleId]
    );
  };

  const handleVerifyIntegrity = async () => {
    const res = await verifyEventChain(capturedEvents);
    setIntegrityResult(res);
    if (res.isIntact) {
      showToast('ok', `Cadena íntegra: ${res.validCount}/${res.totalEvents} hashes SHA-256 válidos.`);
    } else {
      showToast('err', `Cadena rota en el evento ${res.brokenAtId}.`);
    }
  };

  const handleSimulateTamper = async () => {
    if (capturedEvents.length < 2) {
      showToast('err', 'Espera a que haya al menos 2 eventos capturados para simular manipulación.');
      return;
    }
    const targetIdx = Math.min(capturedEvents.length - 1, Math.floor(capturedEvents.length / 2));
    const updated = allEvents.map((ev, idx) =>
      idx === targetIdx
        ? {
            ...ev,
            actor: 'usuario-borrado-por-atacante',
            artifact: `${ev.artifact} [ALTERADO]`,
            tampered: true,
          }
        : ev
    );
    setAllEvents(updated);
    setHasTamperedEvent(true);
    setSelectedEventId(updated[targetIdx].id);
    const res = await verifyEventChain(updated.slice(0, capturedCount));
    setIntegrityResult(res);
    showToast('err', `Se alteró el evento ${updated[targetIdx].id}. ¡Observa cómo se rompió la cadena SHA-256!`);
  };

  const handleRestoreEvidence = async () => {
    setAllEvents(originalBackup);
    setHasTamperedEvent(false);
    const res = await verifyEventChain(originalBackup.slice(0, capturedCount));
    setIntegrityResult(res);
    showToast('ok', 'Evidencia original restaurada e integridad SHA-256 verificada.');
  };

  const handleExportJsonl = () => {
    const jsonl = eventsToJsonl(capturedEvents);
    const blob = new Blob([jsonl], { type: 'application/x-ndjson;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `retroforensics-${scenarioId}.jsonl`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('ok', `Exportados ${capturedEvents.length} eventos en retroforensics-${scenarioId}.jsonl`);
  };

  const handleImportJsonl = async (file: File) => {
    try {
      const text = await file.text();
      const { events, error } = parseJsonlToEvents(text);
      if (error) {
        showToast('err', error);
        return;
      }
      setIsPlaying(false);
      setAllEvents(events);
      setOriginalBackup(events);
      setCapturedCount(events.length);
      setSelectedEventId(events[0]?.id ?? null);
      setScrubberRatio(1);
      const res = await verifyEventChain(events);
      setIntegrityResult(res);
      setHasTamperedEvent(!res.isIntact);
      setActiveMode('integrity');
      showToast(
        res.isIntact ? 'ok' : 'err',
        res.isIntact
          ? `Importados ${events.length} eventos (.jsonl): cadena SHA-256 ÍNTEGRA.`
          : `Importados ${events.length} eventos (.jsonl): ¡ALERTA! Cadena rota en ${res.brokenAtId}.`
      );
    } catch {
      showToast('err', 'No se pudo leer el archivo .jsonl seleccionado.');
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar
        scenarioId={scenarioId}
        onSelectScenario={(id) => setScenarioId(id)}
        isPlaying={isPlaying}
        onTogglePlay={handleTogglePlay}
        speed={speed}
        onChangeSpeed={setSpeed}
        onReset={handleReset}
        onExportJsonl={handleExportJsonl}
        onImportJsonl={handleImportJsonl}
        integrityStatus={integrityResult}
        onOpenIntegrityTab={() => setActiveMode('integrity')}
        onOpenHypothesis={() => setIsHypothesisOpen(true)}
        capturedCount={capturedCount}
        totalCount={allEvents.length}
        hasPatientZeroMark={Boolean(patientZeroGuessId)}
      />

      {/* Toast Feedback */}
      {toast && (
        <div
          className={`fixed bottom-4 right-4 z-50 flex items-center gap-2.5 rounded-2xl border-2 px-4 py-3 text-xs font-bold backdrop-blur-md transition ${
            toast.type === 'ok'
              ? 'border-emerald-400/70 bg-[#071820]/95 text-emerald-100 shadow-[4px_4px_0_rgba(16,185,129,0.28)]'
              : 'border-rose-400/70 bg-[#1e0c18]/95 text-rose-100 shadow-[4px_4px_0_rgba(244,63,94,0.28)]'
          }`}
        >
          {toast.type === 'ok' ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-3 p-3 lg:p-4">
        {/* Anime HQ Hero Banner */}
        <section className="relative overflow-hidden rounded-2xl border-2 border-cyan-400/50 bg-[#070d1c] shadow-[5px_5px_0_rgba(34,211,238,0.24)]">
          {/* Background illustration */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/game/hq-banner.jpg"
            alt="Kira — Cuartel General Forense Anime"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-85"
          />
          {/* Left-to-right midnight gradient overlay for crisp text readability */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#060a14] via-[#060a14]/92 to-[#060a14]/25" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060a14]/80 via-transparent to-cyan-500/5" />

          <div className="relative z-10 flex flex-col justify-between gap-4 p-4 sm:p-5 lg:flex-row lg:items-end">
            <div className="max-w-3xl space-y-2.5">
              {/* Top pill badges */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="anime-badge border-cyan-300/70 bg-cyan-500/20 text-cyan-200">
                  <Sparkles className="h-3 w-3 text-amber-300" />
                  MODO ANIME 2026
                </span>
                <span className="anime-badge border-violet-400/60 bg-violet-500/20 text-violet-200">
                  {scenario.kidEmoji} {scenario.shortName}
                </span>
                <span className="anime-badge border-amber-400/60 bg-amber-500/15 text-amber-200">
                  Nivel: {scenario.difficulty}
                </span>
              </div>

              {/* Hero Title */}
              <div>
                <h1 className="text-xl font-black tracking-tight text-white drop-shadow-[0_2px_10px_rgba(34,211,238,0.35)] sm:text-2xl lg:text-3xl">
                  Cuartel General Forense
                </h1>
                <p className="mt-1 text-xs font-semibold text-cyan-100/95 sm:text-sm">
                  {scenario.title}
                </p>
                <p className="mt-1 max-w-2xl text-[11px] leading-relaxed text-slate-300 sm:text-xs">
                  {scenario.description}
                </p>
              </div>

              {/* Quick Hint Chip */}
              <div className="inline-flex max-w-2xl items-start gap-2 rounded-xl border-2 border-amber-400/50 bg-[#141522]/85 px-3 py-1.5 text-[11px] text-amber-100 shadow-[3px_3px_0_rgba(245,158,11,0.2)] backdrop-blur-sm">
                <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                <span>
                  <strong className="text-amber-300">Pista:</strong> {scenario.alertHint}
                </span>
              </div>

              {/* Energetic Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <Link
                  href="/game"
                  className="anime-btn inline-flex items-center gap-2 rounded-xl border-2 border-cyan-300 bg-gradient-to-r from-cyan-400 via-sky-400 to-violet-400 px-4 py-2 text-xs font-black uppercase tracking-wide text-slate-950"
                >
                  <Gamepad2 className="h-4 w-4" />
                  Jugar Episodios (/game)
                </Link>
                <button
                  type="button"
                  onClick={() => setIsHypothesisOpen(true)}
                  className="anime-btn inline-flex items-center gap-2 rounded-xl border-2 border-amber-300/80 bg-amber-400/20 px-4 py-2 text-xs font-black uppercase tracking-wide text-amber-100 backdrop-blur-sm hover:bg-amber-400/30"
                >
                  <Target className="h-4 w-4 text-amber-300" />
                  ¡Adivina el inicio!
                </button>
              </div>
            </div>

            {/* Compact Anime Stat Chips */}
            <div className="flex flex-wrap items-center gap-2 lg:flex-col lg:items-end">
              <div className="inline-flex items-center gap-2 rounded-xl border-2 border-cyan-400/45 bg-[#091224]/90 px-3 py-1.5 text-[11px] font-bold text-cyan-100 shadow-[3px_3px_0_rgba(34,211,238,0.2)] backdrop-blur-sm">
                <span className="font-mono text-cyan-300">
                  {capturedCount}/{allEvents.length}
                </span>
                <span className="text-slate-300">pistas capturadas</span>
              </div>
              <div className="inline-flex items-center gap-2 rounded-xl border-2 border-violet-400/45 bg-[#0e1228]/90 px-3 py-1.5 text-[11px] font-bold text-violet-100 shadow-[3px_3px_0_rgba(167,139,250,0.2)] backdrop-blur-sm">
                <span className="text-violet-300">Escenario</span>
                <span className="font-mono text-white">{scenario.difficulty}</span>
              </div>
              <div
                className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-[11px] font-bold backdrop-blur-sm ${
                  integrityResult?.isIntact !== false
                    ? 'border-emerald-400/50 bg-[#071820]/90 text-emerald-200 shadow-[3px_3px_0_rgba(16,185,129,0.2)]'
                    : 'border-rose-400/60 bg-[#1e0c18]/90 text-rose-200 shadow-[3px_3px_0_rgba(244,63,94,0.24)]'
                }`}
              >
                {integrityResult?.isIntact !== false ? (
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />
                )}
                <span>
                  SHA-256: {integrityResult?.isIntact !== false ? 'Íntegro' : '¡Alterado!'}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Kid-friendly Visual Attack Storyboard (12+) */}
        <AttackStoryMap
          scenario={scenario}
          allEvents={allEvents}
          capturedCount={capturedCount}
          selectedEventId={selectedEventId}
          onJumpToEvent={handleSelectEvent}
        />

        {/* Data Analytics & ML Playbook for active scenario */}
        <MlPlaybookCard scenario={scenario} />

        {/* 3-Column SOC Workspace */}
        <div className="grid flex-1 grid-cols-1 gap-3 lg:grid-cols-[310px_minmax(0,1fr)_330px]">
          {/* Left Panel: 5 Forensic Investigation Modes */}
          <div className="lg:max-h-[calc(100vh-170px)] lg:sticky lg:top-[76px]">
            <InvestigationPanel
              activeMode={activeMode}
              onChangeMode={setActiveMode}
              scenario={scenario}
              iocQuery={iocQuery}
              onChangeIocQuery={setIocQuery}
              iocStats={iocStats}
              onJumpToEvent={handleSelectEvent}
              pivotActive={pivotActive}
              onTogglePivot={setPivotActive}
              pivotEvent={pivotEvent}
              pivotWindowMs={pivotWindowMs}
              onChangePivotWindow={setPivotWindowMs}
              onClearPivot={() => {
                setPivotActive(false);
                setPivotEventId(null);
              }}
              pivotCount={pivotEvents.length}
              cadence={cadenceAnalysis}
              selectedTactic={selectedTactic}
              onChangeTactic={setSelectedTactic}
              activeRuleIds={activeRuleIds}
              onToggleRule={handleToggleRule}
              sigmaCount={sigmaEvents.length}
              integrityResult={integrityResult}
              onVerifyIntegrity={handleVerifyIntegrity}
              onSimulateTamper={handleSimulateTamper}
              onRestoreEvidence={handleRestoreEvidence}
              hasTamperedEvent={hasTamperedEvent}
            />
          </div>

          {/* Center Column: Multi-Track Timeline + Event Table */}
          <div className="flex flex-col gap-3 min-w-0">
            <TimelineView
              events={capturedEvents}
              highlightedIds={highlightedIds}
              isFilterActive={isFilterActive}
              selectedEventId={selectedEventId}
              onSelectEvent={handleSelectEvent}
              pivotEvent={pivotEvent}
              pivotWindowMs={pivotWindowMs}
              pivotActive={pivotActive}
              patientZeroGuessId={patientZeroGuessId}
              scrubberRatio={scrubberRatio}
              onChangeScrubber={(ratio) => setScrubberRatio(ratio)}
            />

            <EventTable
              events={filteredEvents}
              allCapturedEvents={capturedEvents}
              selectedEventId={selectedEventId}
              onSelectEvent={handleSelectEvent}
              pivotEventId={pivotEventId}
              pivotActive={pivotActive}
              patientZeroGuessId={patientZeroGuessId}
            />
          </div>

          {/* Right Panel: OCSF Inspector & Educational Mode */}
          <div className="lg:max-h-[calc(100vh-170px)] lg:sticky lg:top-[76px]">
            <InspectorPanel
              event={selectedEvent}
              isPivot={pivotActive && selectedEvent?.id === pivotEventId}
              onUseAsPivot={handleUseAsPivot}
              isPatientZeroGuess={selectedEvent?.id === patientZeroGuessId}
              onTogglePatientZeroGuess={handleTogglePatientZeroGuess}
              revealGroundTruth={Boolean(lastEvaluation)}
            />
          </div>
        </div>
      </main>

      {/* Hypothesis Evaluation Modal */}
      <HypothesisModal
        isOpen={isHypothesisOpen}
        onClose={() => setIsHypothesisOpen(false)}
        scenario={scenario}
        allEvents={allEvents}
        patientZeroGuessId={patientZeroGuessId}
        onChangePatientZeroGuess={setPatientZeroGuessId}
        onEvaluated={(res) => setLastEvaluation(res)}
      />
    </div>
  );
}
