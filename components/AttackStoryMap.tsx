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
  { card: string; badge: string; vuln: string; num: string; shadow: string }
> = {
  sky: {
    card: 'border-sky-400/70 bg-gradient-to-b from-sky-500/20 to-[#081020]/95 hover:border-sky-300',
    badge: 'bg-sky-500/25 text-sky-100 border-sky-300/60',
    vuln: 'text-sky-200',
    num: 'bg-sky-400 text-slate-950',
    shadow: 'shadow-[3px_3px_0_rgba(56,189,248,0.28)]',
  },
  amber: {
    card: 'border-amber-400/70 bg-gradient-to-b from-amber-500/20 to-[#081020]/95 hover:border-amber-300',
    badge: 'bg-amber-500/25 text-amber-100 border-amber-300/60',
    vuln: 'text-amber-200',
    num: 'bg-amber-400 text-slate-950',
    shadow: 'shadow-[3px_3px_0_rgba(251,191,36,0.28)]',
  },
  violet: {
    card: 'border-violet-400/70 bg-gradient-to-b from-violet-500/20 to-[#081020]/95 hover:border-violet-300',
    badge: 'bg-violet-500/25 text-violet-100 border-violet-300/60',
    vuln: 'text-violet-200',
    num: 'bg-violet-400 text-slate-950',
    shadow: 'shadow-[3px_3px_0_rgba(167,139,250,0.3)]',
  },
  rose: {
    card: 'border-rose-400/80 bg-gradient-to-b from-rose-500/25 to-[#081020]/95 hover:border-rose-300',
    badge: 'bg-rose-500/30 text-rose-50 border-rose-300/70',
    vuln: 'text-rose-200',
    num: 'bg-rose-400 text-slate-950',
    shadow: 'shadow-[3px_3px_0_rgba(244,63,94,0.32)]',
  },
  cyan: {
    card: 'border-cyan-400/70 bg-gradient-to-b from-cyan-500/20 to-[#081020]/95 hover:border-cyan-300',
    badge: 'bg-cyan-500/25 text-cyan-100 border-cyan-300/60',
    vuln: 'text-cyan-200',
    num: 'bg-cyan-400 text-slate-950',
    shadow: 'shadow-[3px_3px_0_rgba(34,211,238,0.28)]',
  },
  emerald: {
    card: 'border-emerald-400/70 bg-gradient-to-b from-emerald-500/20 to-[#081020]/95 hover:border-emerald-300',
    badge: 'bg-emerald-500/25 text-emerald-100 border-emerald-300/60',
    vuln: 'text-emerald-200',
    num: 'bg-emerald-400 text-slate-950',
    shadow: 'shadow-[3px_3px_0_rgba(16,185,129,0.28)]',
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
    <section className="anime-panel-cyan rounded-2xl border-2 border-cyan-400/55 bg-gradient-to-r from-[#091224]/95 via-sky-950/35 to-[#091224]/95 overflow-hidden">
      {/* Header */}
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full flex-wrap items-center justify-between gap-2 px-4 py-3 text-left transition hover:bg-cyan-500/10"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border-2 border-cyan-300/60 bg-cyan-500/20 text-xl shadow-[2px_2px_0_rgba(34,211,238,0.3)]">
            {scenario.kidEmoji}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="anime-badge rounded-full border-2 border-cyan-300/60 bg-cyan-400/20 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-cyan-100">
                CAPÍTULO VISUAL
              </span>
              <span className="text-xs sm:text-sm font-black tracking-wide text-white flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                ¡Así entró y se coló el atacante!
              </span>
              <span className="anime-badge rounded-full border border-amber-300/60 bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-100">
                Manga-Tech (12+)
              </span>
            </div>
            <p className="mt-1 text-[11px] sm:text-xs text-cyan-50/90 leading-snug">
              {scenario.kidAnalogy}
            </p>
          </div>
        </div>

        <span className="anime-btn flex items-center gap-1 rounded-full border-2 border-cyan-400/45 bg-soc-bg/90 px-3 py-1 text-[10px] font-bold text-cyan-200 shadow-[2px_2px_0_rgba(34,211,238,0.2)]">
          {expanded ? (
            <>
              Ocultar capítulo <ChevronUp className="h-3.5 w-3.5" />
            </>
          ) : (
            <>
              Ver capítulo <ChevronDown className="h-3.5 w-3.5" />
            </>
          )}
        </span>
      </button>

      {/* Visual Storyboard */}
      {expanded && (
        <div className="border-t-2 border-cyan-400/25 px-4 py-3.5 space-y-3">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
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
                    className={`group flex w-full flex-col gap-2 rounded-2xl border-2 p-3 text-left transition-all duration-150 ${style.card} ${style.shadow} ${
                      isSelected ? 'ring-2 ring-white scale-[1.02]' : ''
                    } ${!isCaptured ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:-translate-y-1'}`}
                    title={
                      isCaptured && targetEvent
                        ? `Haz clic para ver el evento ${targetEvent.id} en la línea de tiempo`
                        : 'Espera a que el stream llegue a este paso…'
                    }
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-black shadow-sm ${style.num}`}
                        >
                          {step.step}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide ${style.badge}`}
                        >
                          Escena {step.step}
                        </span>
                      </div>
                      <span className="text-2xl leading-none drop-shadow" aria-hidden="true">
                        {step.emoji}
                      </span>
                    </div>

                    <div className="text-xs sm:text-[13px] font-black text-white leading-tight">
                      {step.title}
                    </div>
                    <p className="text-[11px] leading-snug text-slate-200/90">
                      {step.caption}
                    </p>

                    <div className="mt-auto pt-2 border-t border-white/15 flex items-center justify-between gap-1 text-[10px]">
                      <span className={`font-bold truncate ${style.vuln}`}>
                        ⚠️ {step.vulnerability}
                      </span>
                      {targetEvent && isCaptured && (
                        <span className="shrink-0 rounded bg-black/40 px-1.5 py-0.5 font-mono text-[9px] font-bold text-cyan-200 group-hover:text-white">
                          {targetEvent.id}
                        </span>
                      )}
                    </div>
                  </button>

                  {idx < scenario.storySteps.length - 1 && (
                    <ArrowRight
                      className="hidden md:block absolute -right-3 top-1/2 z-10 h-5 w-5 -translate-y-1/2 text-cyan-300 drop-shadow-[0_0_6px_rgba(34,211,238,0.8)]"
                      aria-hidden="true"
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* Why it broke (Phantom-X) & How to defend (Kira) */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="flex items-start gap-3 rounded-2xl border-2 border-rose-400/55 bg-gradient-to-r from-rose-500/15 to-amber-500/10 p-3 text-[11px] text-amber-50 shadow-[3px_3px_0_rgba(244,63,94,0.22)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/game/boss-phantom.jpg"
                alt="Phantom-X"
                className="h-10 w-10 shrink-0 rounded-full border-2 border-rose-300/80 object-cover shadow"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[11px] font-black text-rose-200">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                  <span>¿Por qué falló la seguridad?</span>
                  <span className="rounded-full bg-rose-500/25 px-1.5 py-0.5 text-[9px] font-bold text-rose-100">
                    Phantom-X
                  </span>
                </div>
                <p className="mt-0.5 leading-snug text-amber-50/95">{scenario.kidHowItBreaks}</p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border-2 border-emerald-400/55 bg-gradient-to-r from-emerald-500/15 to-cyan-500/10 p-3 text-[11px] text-emerald-50 shadow-[3px_3px_0_rgba(16,185,129,0.22)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/game/hero-detective.jpg"
                alt="Kira"
                className="h-10 w-10 shrink-0 rounded-full border-2 border-cyan-300/80 object-cover shadow"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[11px] font-black text-emerald-200">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                  <span>¿Cómo nos protegemos?</span>
                  <span className="rounded-full bg-cyan-500/25 px-1.5 py-0.5 text-[9px] font-bold text-cyan-100">
                    Kira
                  </span>
                </div>
                <p className="mt-0.5 leading-snug text-emerald-50/95">{scenario.kidDefense}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
