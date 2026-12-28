'use client';

import React, { useState } from 'react';
import { BrainCircuit, ChevronDown, ChevronUp, Sparkles, Compass, Database } from 'lucide-react';
import type { MlTechniqueSpec, ScenarioDefinition } from '@/lib/types';

interface MlPlaybookCardProps {
  scenario: ScenarioDefinition;
}

const CATEGORY_STYLES: Record<MlTechniqueSpec['category'], string> = {
  Estadística: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300',
  'ML No Supervisado': 'border-violet-500/40 bg-violet-500/10 text-violet-300',
  'Secuencias / Grafos': 'border-amber-500/40 bg-amber-500/10 text-amber-300',
  'NLP / Embeddings': 'border-rose-500/40 bg-rose-500/10 text-rose-300',
  'ML Supervisado': 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
};

export function MlPlaybookCard({ scenario }: MlPlaybookCardProps) {
  const [expanded, setExpanded] = useState<boolean>(true);

  return (
    <section className="rounded-lg border border-violet-500/30 bg-gradient-to-r from-soc-panel via-violet-950/15 to-soc-panel overflow-hidden">
      {/* Header Toggle */}
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full flex-wrap items-center justify-between gap-2 px-3.5 py-2 text-left transition hover:bg-violet-500/5"
      >
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded border border-violet-500/40 bg-violet-500/15 text-violet-300">
            <BrainCircuit className="h-3.5 w-3.5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-violet-200">
                Guía de Analítica de Datos y ML para hallar el Paciente Cero
              </span>
              <span className="rounded border border-violet-500/30 bg-violet-500/10 px-1.5 py-0.5 font-mono text-[9px] text-violet-300">
                {scenario.mlTechniques.length} técnicas recomendadas
              </span>
            </div>
            <p className="truncate text-[11px] text-soc-muted">{scenario.mlSummary}</p>
          </div>
        </div>

        <span className="flex items-center gap-1 rounded border border-soc-border bg-soc-bg/70 px-2 py-0.5 text-[10px] font-medium text-soc-muted">
          {expanded ? (
            <>
              Ocultar <ChevronUp className="h-3.5 w-3.5" />
            </>
          ) : (
            <>
              Ver técnicas ML <ChevronDown className="h-3.5 w-3.5" />
            </>
          )}
        </span>
      </button>

      {/* Expandable Cards Grid */}
      {expanded && (
        <div className="grid grid-cols-1 gap-2.5 border-t border-violet-500/20 p-3 md:grid-cols-3">
          {scenario.mlTechniques.map((tech) => (
            <div
              key={tech.name}
              className="flex flex-col gap-2 rounded-md border border-soc-border bg-soc-bg/85 p-2.5 text-[11px]"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-soc-text leading-snug">{tech.name}</h3>
                <span
                  className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[9px] font-medium ${CATEGORY_STYLES[tech.category]}`}
                >
                  {tech.category}
                </span>
              </div>

              <div className="flex items-start gap-1.5 text-[10px] leading-relaxed text-soc-text/90">
                <Compass className="h-3.5 w-3.5 shrink-0 mt-0.5 text-cyan-400" />
                <span>
                  <strong className="text-cyan-300">Hacia el punto inicial:</strong>{' '}
                  {tech.howToFindPatientZero}
                </span>
              </div>

              <div className="flex items-start gap-1.5 text-[10px] leading-relaxed text-soc-muted">
                <Sparkles className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-300" />
                <span>
                  <strong className="text-amber-200">Señal clave:</strong> {tech.signal}
                </span>
              </div>

              <div className="mt-auto space-y-1.5 pt-1 border-t border-soc-border/70">
                <div className="flex flex-wrap gap-1">
                  {tech.features.map((feat) => (
                    <span
                      key={feat}
                      className="rounded border border-soc-borderStrong bg-soc-panel px-1.5 py-0.5 font-mono text-[9px] text-slate-300"
                    >
                      {feat}
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-1 font-mono text-[9px] text-soc-muted">
                  <Database className="h-3 w-3 text-violet-400" />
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
