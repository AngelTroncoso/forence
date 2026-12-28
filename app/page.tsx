'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Info, CheckCircle2, AlertCircle } from 'lucide-react';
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
        <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-xs font-medium shadow-xl backdrop-blur-md transition bg-soc-panel/95 border-soc-borderStrong">
          {toast.type === 'ok' ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 text-red-400 shrink-0" />
          )}
          <span className="text-soc-text">{toast.message}</span>
        </div>
      )}

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-3 p-3 lg:p-4">
        {/* Scenario Context Banner */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-soc-border bg-soc-panel/90 px-4 py-2.5">
          <div className="flex items-start gap-2.5 max-w-4xl">
            <Info className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-soc-text">{scenario.title}</span>
                <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] text-cyan-300">
                  Nivel: {scenario.difficulty}
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-soc-muted">{scenario.description}</p>
            </div>
          </div>
          <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-1.5 text-[10px] text-amber-200 max-w-xs">
            <strong>💡 Pista:</strong> {scenario.alertHint}
          </div>
        </div>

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
