import Link from 'next/link';
import { ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { VALUE_PILLARS } from '@/lib/game-data';

const PILLAR_STYLES = [
  {
    border: 'border-cyan-400/30 hover:border-cyan-300/60',
    glow: 'from-cyan-500/15 via-cyan-500/5 to-transparent',
    badge: 'bg-cyan-500/15 text-cyan-200 border-cyan-400/30',
  },
  {
    border: 'border-violet-400/30 hover:border-violet-300/60',
    glow: 'from-violet-500/15 via-violet-500/5 to-transparent',
    badge: 'bg-violet-500/15 text-violet-200 border-violet-400/30',
  },
  {
    border: 'border-amber-400/30 hover:border-amber-300/60',
    glow: 'from-amber-500/15 via-amber-500/5 to-transparent',
    badge: 'bg-amber-500/15 text-amber-200 border-amber-400/30',
  },
] as const;

export function PitchBanner() {
  return (
    <section
      aria-labelledby="pitch-banner-title"
      className="relative overflow-hidden rounded-3xl border border-cyan-400/25 bg-gradient-to-br from-[#0c1626] via-[#0a1220] to-[#13112a] p-6 shadow-2xl shadow-cyan-950/30 sm:p-8 print:hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-violet-500/10 blur-3xl"
      />

      <div className="relative flex flex-col gap-6">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <div className="max-w-2xl space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-200">
              <Sparkles className="h-3.5 w-3.5" />
              Educación Cyber 2026
            </span>
            <h2
              id="pitch-banner-title"
              className="text-2xl font-black tracking-tight text-white sm:text-3xl"
            >
              Ideal para Colegios, Familias y Empresas
            </h2>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              CyberQuest 2026 convierte conceptos reales de ciberseguridad y análisis forense en una
              aventura anime interactiva. Juega para entender el problema y da el salto al
              laboratorio técnico real en un solo clic.
            </p>
          </div>

          <Link
            href="/"
            className="group inline-flex shrink-0 items-center gap-2 rounded-2xl border border-cyan-300/50 bg-gradient-to-r from-cyan-500 to-sky-500 px-5 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-cyan-500/25 transition hover:-translate-y-0.5 hover:from-cyan-400 hover:to-sky-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>Explorar DFIR Pro Lab</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {VALUE_PILLARS.map((pillar, index) => {
            const style = PILLAR_STYLES[index % PILLAR_STYLES.length];
            return (
              <div
                key={pillar.title}
                className={`rounded-2xl border bg-gradient-to-br p-4 transition-colors ${style.border} ${style.glow}`}
              >
                <div className="mb-3 flex items-center gap-2.5">
                  <span
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border text-xl ${style.badge}`}
                    aria-hidden="true"
                  >
                    {pillar.icon}
                  </span>
                  <h3 className="text-base font-extrabold text-white">{pillar.title}</h3>
                </div>
                <p className="text-sm leading-relaxed text-slate-300">{pillar.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
