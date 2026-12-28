'use client';

import React, { useState } from 'react';
import { ArrowRight, ShieldCheck, AlertCircle, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';
import type { OCSFEvent, ScenarioDefinition, StoryStep } from '@/lib/types';

interface AttackStoryMapProps {
  scenario: ScenarioDefinition;
  allEvents: OCSFEvent[];
  capturedCount: number;
  selectedEventId: string | null;
  onJumpToEvent: (ev: OCSFEvent) => void;
}

const STEP_STYLES: Record<
  StoryStep['color'],
  { card: string; badge: string; vuln: string }
> = {
  sky: {
    card: 'border-sky-500/40 bg-gradient-to-b from-sky-500/15 to-soc-bg/95 hover:border-sky-400',
    badge: 'bg-sky-500/25 text-sky-200 border-sky-400/50',
    vuln: 'text-sky-300',
  },
  amber: {
    card: 'border-amber-500/40 bg-gradient-to-b from-amber-500/15 to-soc-bg/95 hover:border-amber-400',
    badge: 'bg-amber-500/25 text-amber-200 border-amber-400/50',
    vuln: 'text-amber-300',
  },
  violet: {
    card: 'border-violet-500/40 bg-gradient-to-b from-violet-500/15 to-soc-bg/95 hover:border-violet-400',
    badge: 'bg-violet-500/25 text-violet-200 border-violet-400/50',
    vuln: 'text-violet-300',
  },
  rose: {
    card: 'border-rose-500/50 bg-gradient-to-b from-rose-500/20 to-soc-bg/95 hover:border-rose-400',
    badge: 'bg-rose-500/30 text-rose-100 border-rose-400/60',
    vuln: 'text-rose-300',
  },
  cyan: {
    card: 'border-cyan-500/40 bg-gradient-to-b from-cyan-500/15 to-soc-bg/95 hover:border-cyan-400',
    badge: 'bg-cyan-500/25 text-cyan-200 border-cyan-400/50',
    vuln: 'text-cyan-300',
  },
  emerald: {
    card: 'border-emerald-500/40 bg-gradient-to-b from-emerald-500/15 to-soc-bg/95 hover:border-emerald-400',
    badge: 'bg-emerald-500/25 text-emerald-200 border-emerald-400/50',
    vuln: 'text-emerald-300',
  },
};

export function AttackStoryMap({
  scenario,
  allEvents,
  capturedCount,
  selectedEventId,
  onJumpToEvent,
}: AttackStoryMapProps) {
  const [expanded, setExpanded] = useState<boolean>(true);

  return (
    <section className="rounded-xl border border-cyan-500/35 bg-gradient-to-r from-soc-panel via-sky-950/20 to-soc-panel overflow-hidden shadow-[0_0_24px_rgba(34,211,238,0.06)]">
      {/* Header */}
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-left transition hover:bg-cyan-500/5"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-cyan-400/40 bg-cyan-500/15 text-lg">
            {scenario.kidEmoji}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold tracking-wide text-cyan-200 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                Historia Visual: ¡Así entró y se coló el atacante!
              </span>
              <span className="rounded-full border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                Explicación fácil (12+)
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-soc-text/85 leading-snug">
              {scenario.kidAnalogy}
            </p>
          </div>
        </div>

        <span className="flex items-center gap-1 rounded-full border border-soc-borderStrong bg-soc-bg/80 px-2.5 py-1 text-[10px] font-medium text-soc-muted">
          {expanded ? (
            <>
              Ocultar mapa <ChevronUp className="h-3.5 w-3.5" />
            </>
          ) : (
            <>
              Ver mapa <ChevronDown className="h-3.5 w-3.5" />
            </>
          )}
        </span>
      </button>

      {/* Visual Storyboard */}
      {expanded && (
        <div className="border-t border-cyan-500/20 px-4 py-3 space-y-3">
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-4">
            {scenario.storySteps.map((step, idx) => {
              const style = STEP_STYLES[step.color];
              const targetEvent = allEvents[step.eventIndex];
              const isCaptured = step.eventIndex < capturedCount;
              const isSelected = targetEvent && selectedEventId === targetEvent.id;

              return (
                <div key={step.step} className="relative flex items-stretch">
                  <button
                    type="button"
                    disabled={!targetEvent || !isCaptured}
                    onClick={() => {
                      if (targetEvent && isCaptured) onJumpToEvent(targetEvent);
                    }}
                    className={`group flex w-full flex-col gap-1.5 rounded-xl border p-3 text-left transition-all duration-150 ${style.card} ${
                      isSelected ? 'ring-2 ring-white scale-[1.01]' : ''
                    } ${!isCaptured ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:-translate-y-0.5'}`}
                    title={
                      isCaptured && targetEvent
                        ? `Haz clic para ver el evento ${targetEvent.id} en la línea de tiempo`
                        : 'Espera a que el stream llegue a este paso…'
                    }
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${style.badge}`}
                      >
                        Paso {step.step}
                      </span>
                      <span className="text-xl leading-none" aria-hidden="true">
                        {step.emoji}
                      </span>
                    </div>

                    <div className="text-xs font-bold text-soc-text group-hover:text-white">
                      {step.title}
                    </div>
                    <p className="text-[11px] leading-snug text-soc-text/80">
                      {step.caption}
                    </p>

                    <div className="mt-auto pt-1.5 border-t border-white/10 flex items-center justify-between gap-1 text-[10px]">
                      <span className={`font-semibold truncate ${style.vuln}`}>
                        ⚠️ {step.vulnerability}
                      </span>
                      {targetEvent && isCaptured && (
                        <span className="shrink-0 font-mono text-[9px] text-soc-muted group-hover:text-cyan-300">
                          {targetEvent.id}
                        </span>
                      )}
                    </div>
                  </button>

                  {idx < scenario.storySteps.length - 1 && (
                    <ArrowRight
                      className="hidden md:block absolute -right-2.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-cyan-300/70"
                      aria-hidden="true"
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* Why it broke & How to defend */}
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
            <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-100">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-300" />
              <span>
                <strong className="text-amber-300">¿Por qué falló la seguridad?</strong>{' '}
                {scenario.kidHowItBreaks}
              </span>
            </div>
            <div className="flex items-start gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-[11px] text-emerald-100">
              <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-emerald-300" />
              <span>
                <strong className="text-emerald-300">¿Cómo nos protegemos?</strong>{' '}
                {scenario.kidDefense}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
