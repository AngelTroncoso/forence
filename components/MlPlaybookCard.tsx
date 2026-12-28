'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Sparkles, Compass, Database } from 'lucide-react';
import type { MlTechniqueSpec, ScenarioDefinition } from '@/lib/types';

interface MlPlaybookCardProps {
  scenario: ScenarioDefinition;
}

const CATEGORY_STYLES: Record<MlTechniqueSpec['category'], string> = {
  Estadística: 'border-cyan-300/70 bg-cyan-500/20 text-cyan-100',
  'ML No Supervisado': 'border-violet-300/70 bg-violet-500/20 text-violet-100',
  'Secuencias / Grafos': 'border-amber-300/70 bg-amber-500/20 text-amber-100',
  'NLP / Embeddings': 'border-rose-300/70 bg-rose-500/20 text-rose-100',
  'ML Supervisado': 'border-emerald-300/70 bg-emerald-500/20 text-emerald-100',
};

export function MlPlaybookCard({ scenario }: MlPlaybookCardProps) {
  const [expanded, setExpanded] = useState<boolean>(true);
  const [avatarError, setAvatarError] = useState<boolean>(false);

  return (
    <section className="anime-panel-violet rounded-2xl border-2 border-violet-400/55 bg-gradient-to-r from-[#0e0a24]/95 via-violet-950/30 to-[#0e0a24]/95 overflow-hidden">
      {/* Header Toggle */}
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full flex-wrap items-center justify-between gap-2 px-4 py-3 text-left transition hover:bg-violet-500/10"
      >
        <div className="flex items-center gap-3 min-w-0">
          {!avatarError ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src="/game/lab-byte-cat.jpg"
              alt="Byte-Cat"
              onError={() => setAvatarError(true)}
              className="h-10 w-10 shrink-0 rounded-full border-2 border-violet-300/80 object-cover shadow-[2px_2px_0_rgba(167,139,250,0.35)]"
            />
          ) : (
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-violet-300/80 bg-violet-500/25 text-xl shadow-[2px_2px_0_rgba(167,139,250,0.35)]"
              aria-hidden="true"
            >
              🐱‍💻
            </span>
          )}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs sm:text-sm font-black tracking-wide text-violet-100">
                Academia IA de Byte-Cat · Poderes de Datos y ML
              </span>
              <span className="anime-badge rounded-full border border-violet-300/60 bg-violet-500/20 px-2 py-0.5 font-mono text-[9px] font-bold text-violet-100">
                {scenario.mlTechniques.length} técnicas
              </span>
            </div>
            <p className="mt-0.5 truncate text-[11px] text-violet-200/85">{scenario.mlSummary}</p>
          </div>
        </div>

        <span className="anime-btn flex items-center gap-1 rounded-full border-2 border-violet-400/50 bg-soc-bg/90 px-3 py-1 text-[10px] font-bold text-violet-200 shadow-[2px_2px_0_rgba(167,139,250,0.22)]">
          {expanded ? (
            <>
              Ocultar <ChevronUp className="h-3.5 w-3.5" />
            </>
          ) : (
            <>
              Ver poderes ML <ChevronDown className="h-3.5 w-3.5" />
            </>
          )}
        </span>
      </button>

      {/* Expandable Cards Grid */}
      {expanded && (
        <div className="grid grid-cols-1 gap-3 border-t-2 border-violet-400/25 p-3.5 md:grid-cols-3">
          {scenario.mlTechniques.map((tech, idx) => (
            <div
              key={tech.name}
              className="flex flex-col gap-2.5 rounded-2xl border-2 border-violet-400/40 bg-[#080d1a]/90 p-3 text-[11px] shadow-[3px_3px_0_rgba(167,139,250,0.22)] transition-transform duration-150 hover:-translate-y-1 hover:border-violet-300/80"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violet-400 text-[10px] font-black text-slate-950">
                    {idx + 1}
                  </span>
                  <h3 className="font-black text-white leading-snug">{tech.name}</h3>
                </div>
                <span
                  className={`shrink-0 rounded-full border px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide ${CATEGORY_STYLES[tech.category]}`}
                >
                  {tech.category}
                </span>
              </div>

              <div className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-slate-100/95">
                <Compass className="h-3.5 w-3.5 shrink-0 mt-0.5 text-cyan-300" />
                <span>
                  <strong className="text-cyan-300">Hacia el punto inicial:</strong>{' '}
                  {tech.howToFindPatientZero}
                </span>
              </div>

              <div className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-violet-100/85">
                <Sparkles className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-300" />
                <span>
                  <strong className="text-amber-200">Señal clave:</strong> {tech.signal}
                </span>
              </div>

              <div className="mt-auto space-y-1.5 pt-2 border-t border-white/10">
                <div className="flex flex-wrap gap-1">
                  {tech.features.map((feat) => (
                    <span
                      key={feat}
                      className="rounded-full border border-violet-300/35 bg-violet-500/10 px-2 py-0.5 font-mono text-[9px] font-semibold text-violet-100"
                    >
                      {feat}
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-1.5 font-mono text-[9.5px] text-slate-300">
                  <Database className="h-3 w-3 text-violet-300" />
                  <span>{tech.library}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
