'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronRight,
  FastForward,
  Flame,
  Heart,
  Lock,
  Play,
  Printer,
  RotateCcw,
  Shield,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import {
  GAME_CHARACTERS,
  GAME_EPISODES,
  VICTORY_IMAGE,
  type DialogueLine,
  type GameEpisode,
  type QuizChoice,
} from '@/lib/game-data';
import { PitchBanner } from '@/components/game/PitchBanner';

type Screen = 'map' | 'cutscene' | 'mission' | 'victory';
type SfxKind = 'click' | 'blip' | 'correct' | 'wrong' | 'victory' | 'start';

interface AccentTheme {
  card: string;
  cardHover: string;
  badge: string;
  pill: string;
  button: string;
  ring: string;
  glow: string;
  bar: string;
}

const ACCENT_THEMES: Record<GameEpisode['accent'], AccentTheme> = {
  cyan: {
    card: 'border-cyan-400/35 from-cyan-950/55 via-[#0c1624] to-[#0a121d]',
    cardHover: 'hover:border-cyan-300/75 hover:shadow-cyan-500/20',
    badge: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/40',
    pill: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/30',
    button: 'from-cyan-400 to-sky-400 text-slate-950 hover:from-cyan-300 hover:to-sky-300',
    ring: 'ring-cyan-400/60',
    glow: 'shadow-cyan-500/30',
    bar: 'bg-cyan-400',
  },
  sky: {
    card: 'border-sky-400/35 from-sky-950/55 via-[#0c1624] to-[#0a121d]',
    cardHover: 'hover:border-sky-300/75 hover:shadow-sky-500/20',
    badge: 'bg-sky-500/20 text-sky-200 border-sky-400/40',
    pill: 'bg-sky-500/15 text-sky-300 border-sky-400/30',
    button: 'from-sky-400 to-blue-400 text-slate-950 hover:from-sky-300 hover:to-blue-300',
    ring: 'ring-sky-400/60',
    glow: 'shadow-sky-500/30',
    bar: 'bg-sky-400',
  },
  violet: {
    card: 'border-violet-400/35 from-violet-950/55 via-[#111326] to-[#0a121d]',
    cardHover: 'hover:border-violet-300/75 hover:shadow-violet-500/20',
    badge: 'bg-violet-500/20 text-violet-200 border-violet-400/40',
    pill: 'bg-violet-500/15 text-violet-300 border-violet-400/30',
    button: 'from-violet-400 to-fuchsia-400 text-slate-950 hover:from-violet-300 hover:to-fuchsia-300',
    ring: 'ring-violet-400/60',
    glow: 'shadow-violet-500/30',
    bar: 'bg-violet-400',
  },
  amber: {
    card: 'border-amber-400/35 from-amber-950/50 via-[#151520] to-[#0a121d]',
    cardHover: 'hover:border-amber-300/75 hover:shadow-amber-500/20',
    badge: 'bg-amber-500/20 text-amber-200 border-amber-400/40',
    pill: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
    button: 'from-amber-400 to-orange-400 text-slate-950 hover:from-amber-300 hover:to-orange-300',
    ring: 'ring-amber-400/60',
    glow: 'shadow-amber-500/30',
    bar: 'bg-amber-400',
  },
  rose: {
    card: 'border-rose-400/35 from-rose-950/55 via-[#181122] to-[#0a121d]',
    cardHover: 'hover:border-rose-300/75 hover:shadow-rose-500/20',
    badge: 'bg-rose-500/20 text-rose-200 border-rose-400/40',
    pill: 'bg-rose-500/15 text-rose-300 border-rose-400/30',
    button: 'from-rose-400 to-pink-400 text-slate-950 hover:from-rose-300 hover:to-pink-300',
    ring: 'ring-rose-400/60',
    glow: 'shadow-rose-500/30',
    bar: 'bg-rose-400',
  },
};

const MOOD_META: Record<
  DialogueLine['mood'],
  { label: string; emoji: string; className: string }
> = {
  happy: {
    label: 'Listo para actuar',
    emoji: '😄',
    className: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200',
  },
  alert: {
    label: '¡Alerta!',
    emoji: '🚨',
    className: 'border-amber-400/45 bg-amber-500/20 text-amber-200',
  },
  evil: {
    label: 'Plan maligno',
    emoji: '😈',
    className: 'border-rose-400/45 bg-rose-500/20 text-rose-200',
  },
  think: {
    label: 'Analizando pistas',
    emoji: '🧐',
    className: 'border-cyan-400/40 bg-cyan-500/15 text-cyan-200',
  },
  victory: {
    label: '¡Victoria!',
    emoji: '🎉',
    className: 'border-yellow-400/45 bg-yellow-500/20 text-yellow-200',
  },
};

const CHOICE_BADGES = ['A', 'B', 'C'] as const;
const CHOICE_COLORS = [
  'border-cyan-400/40 bg-cyan-950/35 hover:border-cyan-300 hover:bg-cyan-900/45',
  'border-violet-400/40 bg-violet-950/35 hover:border-violet-300 hover:bg-violet-900/45',
  'border-amber-400/40 bg-amber-950/35 hover:border-amber-300 hover:bg-amber-900/45',
] as const;

const MAX_HP = 3;
const XP_PER_LEVEL = 250;

function useSfx(enabled: boolean) {
  const ctxRef = useRef<AudioContext | null>(null);

  return useCallback(
    (kind: SfxKind) => {
      if (!enabled || typeof window === 'undefined') return;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        if (!ctxRef.current) {
          ctxRef.current = new AudioCtx();
        }
        const ctx = ctxRef.current;
        if (ctx.state === 'suspended') {
          void ctx.resume();
        }

        const playTone = (
          freq: number,
          duration: number,
          type: OscillatorType,
          volume: number,
          delay = 0
        ) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
          gain.gain.setValueAtTime(0.0001, ctx.currentTime + delay);
          gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + delay + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + duration);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(ctx.currentTime + delay);
          osc.stop(ctx.currentTime + delay + duration + 0.02);
        };

        switch (kind) {
          case 'click':
            playTone(540, 0.07, 'triangle', 0.08);
            break;
          case 'blip':
            playTone(680, 0.045, 'sine', 0.04);
            break;
          case 'start':
            playTone(392, 0.09, 'triangle', 0.08, 0);
            playTone(523.25, 0.09, 'triangle', 0.09, 0.08);
            playTone(659.25, 0.14, 'triangle', 0.1, 0.16);
            break;
          case 'correct':
            playTone(523.25, 0.12, 'triangle', 0.1, 0);
            playTone(659.25, 0.12, 'triangle', 0.1, 0.09);
            playTone(783.99, 0.14, 'triangle', 0.11, 0.18);
            playTone(1046.5, 0.28, 'sine', 0.12, 0.27);
            break;
          case 'wrong':
            playTone(240, 0.16, 'sawtooth', 0.06, 0);
            playTone(185, 0.24, 'sawtooth', 0.06, 0.13);
            break;
          case 'victory':
            playTone(523.25, 0.12, 'triangle', 0.1, 0);
            playTone(659.25, 0.12, 'triangle', 0.1, 0.1);
            playTone(783.99, 0.12, 'triangle', 0.1, 0.2);
            playTone(1046.5, 0.18, 'triangle', 0.12, 0.32);
            playTone(1318.5, 0.4, 'sine', 0.12, 0.46);
            break;
        }
      } catch {
        // Ignore audio errors on restricted devices
      }
    },
    [enabled]
  );
}

interface PortraitProps {
  src: string;
  alt: string;
  fallbackEmoji: string;
  fallbackLabel: string;
  fallbackClass: string;
  imgClassName?: string;
}

function SafePortrait({
  src,
  alt,
  fallbackEmoji,
  fallbackLabel,
  fallbackClass,
  imgClassName = 'h-full w-full object-cover object-top',
}: PortraitProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center gap-1 p-3 text-center ${fallbackClass}`}
        role="img"
        aria-label={alt}
      >
        <span className="text-5xl leading-none" aria-hidden="true">
          {fallbackEmoji}
        </span>
        <span className="text-xs font-extrabold uppercase tracking-wider text-white/90">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={src}
      alt={alt}
      className={imgClassName}
      onError={() => setFailed(true)}
    />
  );
}

export function CyberGameApp() {
  const [screen, setScreen] = useState<Screen>('map');
  const [activeEpisodeIndex, setActiveEpisodeIndex] = useState(0);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [hp, setHp] = useState(MAX_HP);
  const [xp, setXp] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [playerName, setPlayerName] = useState('');

  // Cutscene state
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [typedLength, setTypedLength] = useState(0);

  // Mission state
  const [selectedChoice, setSelectedChoice] = useState<QuizChoice | null>(null);
  const [wrongChoiceIds, setWrongChoiceIds] = useState<string[]>([]);
  const [missionSolved, setMissionSolved] = useState(false);
  const [lastXpGain, setLastXpGain] = useState(0);
  const [shakeKey, setShakeKey] = useState(0);
  const [newlyUnlockedBadge, setNewlyUnlockedBadge] = useState(false);

  const playSfx = useSfx(soundEnabled);

  const activeEpisode = GAME_EPISODES[activeEpisodeIndex] ?? GAME_EPISODES[0];
  const activeTheme = ACCENT_THEMES[activeEpisode.accent];
  const activeLine = activeEpisode.dialogue[dialogueIndex] ?? activeEpisode.dialogue[0];

  const level = Math.floor(xp / XP_PER_LEVEL) + 1;
  const xpInLevel = xp % XP_PER_LEVEL;
  const xpPercent = Math.min(100, Math.round((xpInLevel / XP_PER_LEVEL) * 100));

  const earnedBadges = useMemo(
    () => GAME_EPISODES.filter((ep) => completedIds.includes(ep.id)),
    [completedIds]
  );

  const allCompleted = completedIds.length >= GAME_EPISODES.length;

  // Typewriter effect during cutscene
  useEffect(() => {
    if (screen !== 'cutscene') return;
    const fullLength = activeLine.text.length;
    setTypedLength(0);
    const interval = window.setInterval(() => {
      setTypedLength((prev) => {
        if (prev >= fullLength) {
          window.clearInterval(interval);
          return prev;
        }
        return prev + 2;
      });
    }, 18);
    return () => window.clearInterval(interval);
  }, [screen, activeEpisode.id, dialogueIndex, activeLine.text]);

  const isTypingDone = typedLength >= activeLine.text.length;
  const visibleText = activeLine.text.slice(0, typedLength);

  const startEpisode = (index: number) => {
    playSfx('start');
    setActiveEpisodeIndex(index);
    setDialogueIndex(0);
    setSelectedChoice(null);
    setWrongChoiceIds([]);
    setMissionSolved(false);
    setLastXpGain(0);
    setNewlyUnlockedBadge(false);
    if (hp <= 0) setHp(MAX_HP);
    setScreen('cutscene');
  };

  const handleNextDialogue = () => {
    if (!isTypingDone) {
      setTypedLength(activeLine.text.length);
      return;
    }
    if (dialogueIndex < activeEpisode.dialogue.length - 1) {
      playSfx('blip');
      setDialogueIndex((prev) => prev + 1);
    } else {
      playSfx('start');
      setScreen('mission');
    }
  };

  const handleSkipCutscene = () => {
    playSfx('click');
    setScreen('mission');
  };

  const handleChoose = (choice: QuizChoice) => {
    if (missionSolved || hp <= 0) return;
    setSelectedChoice(choice);

    if (choice.isCorrect) {
      const alreadyDone = completedIds.includes(activeEpisode.id);
      const nextStreak = streak + 1;
      const comboBonus = Math.min(100, (nextStreak - 1) * 25);
      const gained = alreadyDone ? 50 : activeEpisode.xpReward + comboBonus;

      setMissionSolved(true);
      setStreak(nextStreak);
      setMaxStreak((prev) => Math.max(prev, nextStreak));
      setXp((prev) => prev + gained);
      setLastXpGain(gained);
      setNewlyUnlockedBadge(!alreadyDone);

      if (!alreadyDone) {
        setCompletedIds((prev) => [...prev, activeEpisode.id]);
      }

      if (completedIds.length + (alreadyDone ? 0 : 1) >= GAME_EPISODES.length) {
        playSfx('victory');
      } else {
        playSfx('correct');
      }
    } else {
      playSfx('wrong');
      setStreak(0);
      setHp((prev) => Math.max(0, prev - 1));
      setShakeKey((prev) => prev + 1);
      setWrongChoiceIds((prev) => (prev.includes(choice.id) ? prev : [...prev, choice.id]));
    }
  };

  const handleRestoreHearts = () => {
    playSfx('click');
    setHp(MAX_HP);
    setSelectedChoice(null);
  };

  const handleAfterMission = () => {
    playSfx('click');
    const nextIdx = activeEpisodeIndex + 1;
    if (completedIds.length >= GAME_EPISODES.length) {
      setScreen('victory');
    } else if (nextIdx < GAME_EPISODES.length) {
      startEpisode(nextIdx);
    } else {
      setScreen('map');
    }
  };

  const handleResetGame = () => {
    playSfx('start');
    setCompletedIds([]);
    setHp(MAX_HP);
    setXp(0);
    setStreak(0);
    setMaxStreak(0);
    setSelectedChoice(null);
    setWrongChoiceIds([]);
    setMissionSolved(false);
    setActiveEpisodeIndex(0);
    setDialogueIndex(0);
    setScreen('map');
  };

  const displayName = playerName.trim() || 'Detective Cyber';

  const isEpisodeUnlocked = (index: number) => {
    if (index === 0) return true;
    const prevEpisode = GAME_EPISODES[index - 1];
    return completedIds.includes(prevEpisode.id);
  };

  return (
    <div className="min-h-screen bg-[#060a10] text-slate-100">
      <style>{`
        @keyframes cq-shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-8px); }
          40% { transform: translateX(8px); }
          60% { transform: translateX(-5px); }
          80% { transform: translateX(5px); }
        }
        @keyframes cq-pop {
          0% { transform: scale(0.95); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes cq-float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        .cq-shake { animation: cq-shake 0.36s ease-in-out; }
        .cq-pop { animation: cq-pop 0.28s cubic-bezier(0.22, 1, 0.36, 1); }
        .cq-float { animation: cq-float 3s ease-in-out infinite; }
      `}</style>

      {/* Ambient gaming backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden print:hidden"
      >
        <div className="absolute -left-32 top-16 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="absolute -right-24 top-40 h-96 w-96 rounded-full bg-violet-500/12 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-amber-500/10 blur-3xl" />
      </div>

      {/* Persistent Game HUD */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#070d16]/90 backdrop-blur-md print:hidden">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              onClick={() => playSfx('click')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/90 px-3 py-1.5 text-xs font-bold text-slate-200 transition hover:border-cyan-400/50 hover:text-cyan-200"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Pro Lab</span>
              <span className="sm:hidden">Lab</span>
            </Link>

            <button
              type="button"
              onClick={() => {
                playSfx('click');
                setScreen('map');
              }}
              className="flex items-center gap-2 text-left transition hover:opacity-90"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 via-sky-500 to-violet-500 text-base shadow-lg shadow-cyan-500/20">
                ⚡
              </span>
              <div className="leading-tight">
                <p className="text-sm font-black tracking-tight text-white">CyberQuest 2026</p>
                <p className="text-[11px] font-semibold text-cyan-300">Detectives Forenses</p>
              </div>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            {/* HP Hearts */}
            <div
              className="flex items-center gap-1 rounded-xl border border-rose-500/30 bg-rose-950/30 px-2.5 py-1.5"
              title={`Energía: ${hp} de ${MAX_HP} corazones`}
              aria-label={`${hp} de ${MAX_HP} corazones`}
            >
              {Array.from({ length: MAX_HP }).map((_, i) => (
                <Heart
                  key={i}
                  className={`h-4 w-4 transition-all duration-300 ${
                    i < hp
                      ? 'scale-100 fill-rose-500 text-rose-400 drop-shadow-[0_0_6px_rgba(244,63,94,0.8)]'
                      : 'scale-90 text-slate-600'
                  }`}
                />
              ))}
            </div>

            {/* XP & Level */}
            <div className="flex items-center gap-2 rounded-xl border border-cyan-500/30 bg-slate-900/90 px-3 py-1.5">
              <span className="rounded-md bg-cyan-500/20 px-1.5 py-0.5 text-[10px] font-black uppercase text-cyan-200">
                NV {level}
              </span>
              <div className="flex flex-col gap-0.5">
                <div className="flex items-center justify-between gap-2 text-[10px] font-bold leading-none text-slate-300">
                  <span>{xp} XP</span>
                  <span className="text-cyan-300">{xpPercent}%</span>
                </div>
                <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-800 sm:w-24">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-500"
                    style={{ width: `${xpPercent}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Streak Combo */}
            <div
              className={`flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-extrabold transition ${
                streak > 0
                  ? 'border-amber-400/50 bg-amber-500/20 text-amber-200 shadow-sm shadow-amber-500/20'
                  : 'border-slate-700/80 bg-slate-900/70 text-slate-400'
              }`}
              title="Racha de respuestas correctas"
            >
              <Flame className={`h-3.5 w-3.5 ${streak > 0 ? 'text-amber-400' : 'text-slate-500'}`} />
              <span>x{streak}</span>
            </div>

            {/* Sound FX toggle */}
            <button
              type="button"
              onClick={() => setSoundEnabled((prev) => !prev)}
              aria-label={soundEnabled ? 'Silenciar efectos de sonido' : 'Activar efectos de sonido'}
              title={soundEnabled ? 'Sonido activado' : 'Sonido silenciado'}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-xl border transition ${
                soundEnabled
                  ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                  : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200'
              }`}
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Earned Badges Strip */}
        <div className="border-t border-slate-800/70 bg-[#050a12]/80">
          <div className="mx-auto flex max-w-6xl items-center gap-2 overflow-x-auto px-4 py-1.5 sm:px-6">
            <span className="inline-flex shrink-0 items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <Award className="h-3 w-3 text-amber-400" />
              Insignias ({earnedBadges.length}/{GAME_EPISODES.length}):
            </span>
            {GAME_EPISODES.map((ep) => {
              const unlocked = completedIds.includes(ep.id);
              return (
                <span
                  key={ep.id}
                  title={unlocked ? ep.badgeName : `Bloqueada: ${ep.badgeName}`}
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-bold transition ${
                    unlocked
                      ? 'border-amber-400/45 bg-amber-500/15 text-amber-200'
                      : 'border-slate-800 bg-slate-900/60 text-slate-500'
                  }`}
                >
                  <span aria-hidden="true">{unlocked ? ep.badgeEmoji : '🔒'}</span>
                  <span className="hidden md:inline">{ep.badgeName}</span>
                </span>
              );
            })}
          </div>
        </div>
      </header>

      <main className="relative mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6 sm:py-8">
        {/* ================= SCREEN 1: WORLD MAP ================= */}
        {screen === 'map' && (
          <div className="cq-pop space-y-8">
            {/* Anime Hero Welcome Banner */}
            <section className="relative overflow-hidden rounded-3xl border border-cyan-400/30 bg-gradient-to-br from-[#0e1b30] via-[#0b1322] to-[#1a1030] p-6 shadow-2xl shadow-cyan-950/40 sm:p-8">
              <div className="grid items-center gap-6 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-7">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/40 bg-cyan-500/15 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-cyan-200">
                      <Sparkles className="h-3.5 w-3.5" />
                      Modo Aventura Anime · 12+
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/40 bg-violet-500/15 px-3 py-1 text-xs font-bold text-violet-200">
                      5 Misiones Forenses Reales
                    </span>
                  </div>

                  <h1 className="text-3xl font-black leading-tight tracking-tight text-white sm:text-5xl">
                    ¡Detén a{' '}
                    <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-rose-400 bg-clip-text text-transparent">
                      {GAME_CHARACTERS.phantom.name}
                    </span>{' '}
                    y domina el{' '}
                    <span className="bg-gradient-to-r from-cyan-300 to-emerald-300 bg-clip-text text-transparent">
                      Time-Travel Forense
                    </span>
                    !
                  </h1>

                  <p className="max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                    Únete a <strong className="text-cyan-200">{GAME_CHARACTERS.kira.name}</strong> y{' '}
                    <strong className="text-amber-200">
                      {GAME_CHARACTERS.byte.emoji} {GAME_CHARACTERS.byte.name}
                    </strong>{' '}
                    en 5 episodios interactivos. Lee las pistas digitales, vence al hacker sombra y
                    gana tu diploma oficial.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        const nextUnfinished = GAME_EPISODES.findIndex(
                          (ep) => !completedIds.includes(ep.id)
                        );
                        startEpisode(nextUnfinished >= 0 ? nextUnfinished : 0);
                      }}
                      className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-400 to-emerald-400 px-6 py-3 text-sm font-black text-slate-950 shadow-lg shadow-cyan-500/30 transition hover:-translate-y-0.5 hover:brightness-110"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      <span>
                        {completedIds.length === 0
                          ? '¡Empezar Episodio 1!'
                          : allCompleted
                            ? 'Rejugar Aventura'
                            : `Continuar Episodio ${
                                GAME_EPISODES.findIndex((ep) => !completedIds.includes(ep.id)) + 1
                              }`}
                      </span>
                    </button>

                    {allCompleted && (
                      <button
                        type="button"
                        onClick={() => {
                          playSfx('victory');
                          setScreen('victory');
                        }}
                        className="inline-flex items-center gap-2 rounded-2xl border border-amber-400/60 bg-amber-500/20 px-5 py-3 text-sm font-extrabold text-amber-200 transition hover:bg-amber-500/30"
                      >
                        <Trophy className="h-4 w-4" />
                        <span>Ver mi Diploma</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Characters showcase */}
                <div className="flex items-center justify-center gap-4 lg:col-span-5">
                  <div className="cq-float group relative w-36 overflow-hidden rounded-2xl border-2 border-cyan-400/70 bg-slate-900 shadow-xl shadow-cyan-500/25 sm:w-44">
                    <div className="aspect-[3/4] w-full">
                      <SafePortrait
                        src={GAME_CHARACTERS.kira.image}
                        alt={GAME_CHARACTERS.kira.name}
                        fallbackEmoji="🕵️‍♀️"
                        fallbackLabel={GAME_CHARACTERS.kira.name}
                        fallbackClass="bg-gradient-to-br from-cyan-900 to-slate-900"
                      />
                    </div>
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/85 to-transparent p-2.5 text-center">
                      <p className="text-xs font-black text-cyan-200">
                        {GAME_CHARACTERS.kira.name}
                      </p>
                      <p className="text-[10px] font-semibold text-slate-300">
                        {GAME_CHARACTERS.kira.role}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-center gap-1 text-center">
                    <span className="text-2xl font-black italic text-amber-300 drop-shadow-[0_0_8px_rgba(245,158,11,0.7)]">
                      VS
                    </span>
                    <span
                      className="rounded-full border border-slate-700 bg-slate-900/90 px-2 py-1 text-lg"
                      title={GAME_CHARACTERS.byte.name}
                    >
                      {GAME_CHARACTERS.byte.emoji}
                    </span>
                  </div>

                  <div className="relative w-36 overflow-hidden rounded-2xl border-2 border-violet-400/70 bg-slate-900 shadow-xl shadow-violet-500/25 sm:w-44">
                    <div className="aspect-[3/4] w-full">
                      <SafePortrait
                        src={GAME_CHARACTERS.phantom.image}
                        alt={GAME_CHARACTERS.phantom.name}
                        fallbackEmoji="👾"
                        fallbackLabel={GAME_CHARACTERS.phantom.name}
                        fallbackClass="bg-gradient-to-br from-violet-950 to-slate-900"
                      />
                    </div>
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/85 to-transparent p-2.5 text-center">
                      <p className="text-xs font-black text-violet-200">
                        {GAME_CHARACTERS.phantom.name}
                      </p>
                      <p className="text-[10px] font-semibold text-slate-300">
                        {GAME_CHARACTERS.phantom.role}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Episode Map Grid */}
            <section aria-labelledby="world-map-heading" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 id="world-map-heading" className="text-2xl font-black text-white">
                    🗺️ Mapa de Episodios
                  </h2>
                  <p className="text-sm text-slate-400">
                    Completa cada episodio en orden para desbloquear el siguiente y ganar tu diploma.
                  </p>
                </div>
                <span className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-bold text-slate-300">
                  Progreso: {completedIds.length} / {GAME_EPISODES.length}
                </span>
              </div>

              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {GAME_EPISODES.map((ep, index) => {
                  const theme = ACCENT_THEMES[ep.accent];
                  const unlocked = isEpisodeUnlocked(index);
                  const completed = completedIds.includes(ep.id);

                  return (
                    <article
                      key={ep.id}
                      className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border bg-gradient-to-br p-5 transition-all duration-200 ${
                        unlocked
                          ? `${theme.card} ${theme.cardHover} shadow-xl hover:-translate-y-1`
                          : 'border-slate-800/90 from-slate-900/70 to-[#080d14] opacity-75'
                      }`}
                    >
                      <div className="space-y-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl border text-2xl ${
                                unlocked
                                  ? theme.badge
                                  : 'border-slate-700 bg-slate-800/80 text-slate-500'
                              }`}
                              aria-hidden="true"
                            >
                              {unlocked ? ep.emoji : '🔒'}
                            </span>
                            <div>
                              <p className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                                Episodio {ep.number}
                              </p>
                              <h3 className="text-lg font-black leading-snug text-white">
                                {ep.title}
                              </h3>
                            </div>
                          </div>

                          {completed ? (
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-400/50 bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-black uppercase text-emerald-200">
                              <CheckCircle2 className="h-3 w-3" />
                              Completado
                            </span>
                          ) : unlocked ? (
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-cyan-400/40 bg-cyan-500/15 px-2.5 py-0.5 text-[10px] font-black uppercase text-cyan-200">
                              Disponible
                            </span>
                          ) : (
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-700 bg-slate-800 px-2.5 py-0.5 text-[10px] font-bold uppercase text-slate-400">
                              <Lock className="h-3 w-3" />
                              Bloqueado
                            </span>
                          )}
                        </div>

                        <p className="text-sm leading-relaxed text-slate-300">{ep.subtitle}</p>

                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                              unlocked
                                ? theme.pill
                                : 'border-slate-700 bg-slate-800/60 text-slate-400'
                            }`}
                          >
                            {ep.forensicMethod}
                          </span>
                          <span className="rounded-full border border-amber-400/35 bg-amber-500/10 px-2.5 py-1 text-[11px] font-extrabold text-amber-200">
                            +{ep.xpReward} XP
                          </span>
                          {completed && (
                            <span className="rounded-full border border-emerald-400/35 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-200">
                              {ep.badgeEmoji} {ep.badgeName}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-5">
                        {unlocked ? (
                          <button
                            type="button"
                            onClick={() => startEpisode(index)}
                            className={`inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r px-4 py-3 text-sm font-black shadow-md transition active:scale-[0.98] ${theme.button}`}
                          >
                            <Play className="h-4 w-4 fill-current" />
                            <span>{completed ? '▶ REJUGAR' : '▶ JUGAR'}</span>
                          </button>
                        ) : (
                          <div className="flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-800 bg-slate-900/80 px-4 py-3 text-xs font-bold text-slate-500">
                            <Lock className="h-3.5 w-3.5" />
                            <span>Completa el Episodio {ep.number - 1}</span>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* Sellable Value Section */}
            <PitchBanner />
          </div>
        )}

        {/* ================= SCREEN 2: ANIME CUTSCENE ================= */}
        {screen === 'cutscene' && (
          <section className="cq-pop space-y-5">
            {/* Top controls & progress */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    playSfx('click');
                    setScreen('map');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-200 hover:border-cyan-400/50"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Mapa</span>
                </button>
                <div>
                  <p className="text-[11px] font-black uppercase tracking-wider text-cyan-300">
                    Episodio {activeEpisode.number} · {activeEpisode.forensicMethod}
                  </p>
                  <h1 className="text-lg font-black text-white sm:text-xl">
                    {activeEpisode.emoji} {activeEpisode.title}
                  </h1>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSkipCutscene}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-1.5 text-xs font-bold text-slate-300 transition hover:border-amber-400/50 hover:text-amber-200"
              >
                <FastForward className="h-3.5 w-3.5" />
                <span>Saltar intro</span>
              </button>
            </div>

            {/* Cutscene progress bar */}
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-300 ${activeTheme.bar}`}
                style={{
                  width: `${Math.round(
                    ((dialogueIndex + 1) / Math.max(1, activeEpisode.dialogue.length)) * 100
                  )}%`,
                }}
              />
            </div>

            {/* Visual Novel Stage */}
            <div className="relative overflow-hidden rounded-3xl border border-slate-700/80 bg-gradient-to-b from-[#111d33] via-[#0b1322] to-[#080d16] p-5 shadow-2xl sm:p-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_25%_30%,rgba(34,211,238,0.12),transparent_45%),radial-gradient(circle_at_75%_30%,rgba(167,139,250,0.14),transparent_45%)]"
              />

              {/* Portraits Row */}
              <div className="relative mb-6 grid grid-cols-3 items-end gap-3 sm:gap-6">
                {/* Kira */}
                <div
                  className={`flex flex-col items-center transition-all duration-300 ${
                    activeLine.speaker === 'kira'
                      ? 'scale-105 opacity-100'
                      : 'scale-95 opacity-55 grayscale-[25%]'
                  }`}
                >
                  <div
                    className={`aspect-[3/4] w-24 overflow-hidden rounded-2xl border-2 sm:w-36 md:w-44 ${
                      activeLine.speaker === 'kira'
                        ? 'border-cyan-300 shadow-xl shadow-cyan-500/35 ring-4 ring-cyan-400/25'
                        : 'border-slate-700'
                    }`}
                  >
                    <SafePortrait
                      src={GAME_CHARACTERS.kira.image}
                      alt={GAME_CHARACTERS.kira.name}
                      fallbackEmoji="🕵️‍♀️"
                      fallbackLabel={GAME_CHARACTERS.kira.name}
                      fallbackClass="bg-gradient-to-br from-cyan-900 to-slate-900"
                    />
                  </div>
                  <span className="mt-2 rounded-full border border-cyan-400/40 bg-cyan-500/15 px-2.5 py-0.5 text-[11px] font-black text-cyan-200">
                    {GAME_CHARACTERS.kira.name}
                  </span>
                </div>

                {/* Byte-Cat (Center hologram) */}
                <div
                  className={`flex flex-col items-center justify-center transition-all duration-300 ${
                    activeLine.speaker === 'byte'
                      ? 'cq-float scale-110 opacity-100'
                      : activeLine.speaker === 'narrator'
                        ? 'scale-100 opacity-90'
                        : 'scale-90 opacity-50'
                  }`}
                >
                  <div
                    className={`flex h-20 w-20 flex-col items-center justify-center rounded-full border-2 bg-gradient-to-br from-emerald-500/25 via-cyan-500/20 to-sky-500/25 sm:h-28 sm:w-28 ${
                      activeLine.speaker === 'byte'
                        ? 'border-emerald-300 shadow-xl shadow-emerald-500/35 ring-4 ring-emerald-400/25'
                        : 'border-slate-700'
                    }`}
                  >
                    <span className="text-4xl sm:text-5xl" aria-hidden="true">
                      {activeLine.speaker === 'narrator' ? '📡' : GAME_CHARACTERS.byte.emoji}
                    </span>
                  </div>
                  <span className="mt-2 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-black text-emerald-200">
                    {activeLine.speaker === 'narrator' ? 'Narrador' : GAME_CHARACTERS.byte.name}
                  </span>
                </div>

                {/* Phantom-X */}
                <div
                  className={`flex flex-col items-center transition-all duration-300 ${
                    activeLine.speaker === 'phantom'
                      ? 'scale-105 opacity-100'
                      : 'scale-95 opacity-55 grayscale-[25%]'
                  }`}
                >
                  <div
                    className={`aspect-[3/4] w-24 overflow-hidden rounded-2xl border-2 sm:w-36 md:w-44 ${
                      activeLine.speaker === 'phantom'
                        ? 'border-violet-300 shadow-xl shadow-violet-500/35 ring-4 ring-violet-400/25'
                        : 'border-slate-700'
                    }`}
                  >
                    <SafePortrait
                      src={GAME_CHARACTERS.phantom.image}
                      alt={GAME_CHARACTERS.phantom.name}
                      fallbackEmoji="👾"
                      fallbackLabel={GAME_CHARACTERS.phantom.name}
                      fallbackClass="bg-gradient-to-br from-violet-950 to-slate-900"
                    />
                  </div>
                  <span className="mt-2 rounded-full border border-violet-400/40 bg-violet-500/15 px-2.5 py-0.5 text-[11px] font-black text-violet-200">
                    {GAME_CHARACTERS.phantom.name}
                  </span>
                </div>
              </div>

              {/* Dialogue Box */}
              <div
                onClick={handleNextDialogue}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleNextDialogue();
                  }
                }}
                className="relative cursor-pointer rounded-2xl border-2 border-cyan-400/40 bg-[#070d18]/95 p-5 shadow-xl transition hover:border-cyan-300/70 sm:p-6"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-white/10 px-2.5 py-1 text-xs font-black uppercase tracking-wide text-white">
                      {activeLine.name}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                        MOOD_META[activeLine.mood].className
                      }`}
                    >
                      <span aria-hidden="true">{MOOD_META[activeLine.mood].emoji}</span>
                      <span>{MOOD_META[activeLine.mood].label}</span>
                    </span>
                  </div>
                  <span className="font-mono text-xs text-slate-400">
                    {dialogueIndex + 1} / {activeEpisode.dialogue.length}
                  </span>
                </div>

                <p className="min-h-[4.5rem] text-base font-medium leading-relaxed text-slate-100 sm:text-lg">
                  {visibleText}
                  {!isTypingDone && (
                    <span className="ml-0.5 inline-block h-5 w-2 animate-pulse bg-cyan-400 align-middle" />
                  )}
                </p>

                <div className="mt-4 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-400">
                    {isTypingDone
                      ? 'Haz clic o pulsa Siguiente para continuar'
                      : 'Haz clic para mostrar todo el texto'}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleNextDialogue();
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r px-5 py-2.5 text-sm font-black shadow-lg transition hover:brightness-110 ${activeTheme.button}`}
                  >
                    <span>
                      {dialogueIndex < activeEpisode.dialogue.length - 1
                        ? 'Siguiente ▶'
                        : '⚔️ ¡Iniciar Misión!'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ================= SCREEN 3: BOSS CHALLENGE ================= */}
        {screen === 'mission' && (
          <section className="cq-pop space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    playSfx('click');
                    setScreen('map');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-200 hover:border-cyan-400/50"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Mapa</span>
                </button>
                <div>
                  <p className="text-[11px] font-black uppercase tracking-wider text-rose-300">
                    Desafío Final · Episodio {activeEpisode.number}
                  </p>
                  <h1 className="text-xl font-black text-white sm:text-2xl">
                    {activeEpisode.emoji} {activeEpisode.title}
                  </h1>
                </div>
              </div>

              <span className={`rounded-full border px-3 py-1 text-xs font-bold ${activeTheme.pill}`}>
                Regla: {activeEpisode.forensicRule}
              </span>
            </div>

            {/* Mission Card */}
            <div
              key={shakeKey}
              className={`rounded-3xl border border-slate-700/80 bg-gradient-to-br from-[#0f192d] via-[#0b1322] to-[#171129] p-5 shadow-2xl sm:p-8 ${
                shakeKey > 0 && selectedChoice && !selectedChoice.isCorrect ? 'cq-shake' : ''
              }`}
            >
              {/* Prompt + Phantom Mini Banner */}
              <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-2 border-violet-400/70 shadow-lg shadow-violet-500/25">
                  <SafePortrait
                    src={GAME_CHARACTERS.phantom.image}
                    alt={GAME_CHARACTERS.phantom.name}
                    fallbackEmoji="👾"
                    fallbackLabel="Phantom"
                    fallbackClass="bg-gradient-to-br from-violet-950 to-slate-900"
                  />
                </div>
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-200">
                    🧠 Misión del Detective
                  </span>
                  <h2 className="text-lg font-extrabold leading-snug text-white sm:text-xl">
                    {activeEpisode.challengePrompt}
                  </h2>
                </div>
              </div>

              {/* Clue Card (Forensic Evidence) */}
              <div className="mb-6 overflow-hidden rounded-2xl border-2 border-cyan-400/45 bg-[#050b14] shadow-inner shadow-cyan-950/60">
                <div className="flex items-center justify-between border-b border-cyan-500/25 bg-cyan-950/40 px-4 py-2.5">
                  <span className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-cyan-200">
                    <Shield className="h-4 w-4 text-cyan-400" />
                    {activeEpisode.clueCard.title}
                  </span>
                  <span className="rounded bg-cyan-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-cyan-300">
                    EVIDENCIA
                  </span>
                </div>
                <div className="space-y-2 p-4 font-mono text-xs text-slate-200 sm:text-sm">
                  {activeEpisode.clueCard.lines.map((line, i) => (
                    <div
                      key={i}
                      className="rounded-lg border border-slate-800/80 bg-slate-900/70 px-3 py-2 leading-relaxed"
                    >
                      {line}
                    </div>
                  ))}
                  <div className="mt-3 rounded-xl border border-amber-400/45 bg-amber-500/15 px-3.5 py-2.5 font-sans text-xs font-bold text-amber-200 sm:text-sm">
                    💡 Pista clave: {activeEpisode.clueCard.highlight}
                  </div>
                </div>
              </div>

              {/* Out of hearts recovery */}
              {hp <= 0 && !missionSolved ? (
                <div className="cq-pop rounded-2xl border-2 border-rose-400/50 bg-rose-950/45 p-6 text-center">
                  <p className="mb-1 text-3xl" aria-hidden="true">
                    💔
                  </p>
                  <h3 className="text-xl font-black text-white">¡Te quedaste sin corazones!</h3>
                  <p className="mx-auto mt-1 max-w-md text-sm text-rose-100/90">
                    No pasa nada: los verdaderos detectives aprenden probando de nuevo. Recarga tu
                    energía gratis y derrota a Phantom-X.
                  </p>
                  <button
                    type="button"
                    onClick={handleRestoreHearts}
                    className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-rose-400 to-amber-400 px-6 py-3 text-sm font-black text-slate-950 shadow-lg transition hover:brightness-110"
                  >
                    <Heart className="h-4 w-4 fill-current" />
                    <span>Recargar 3 Corazones y Reintentar</span>
                  </button>
                </div>
              ) : (
                /* 3 Big Decision Buttons */
                <div className="grid gap-3.5">
                  {activeEpisode.choices.map((choice, idx) => {
                    const isTriedWrong = wrongChoiceIds.includes(choice.id);
                    const isCorrectSelected = missionSolved && choice.isCorrect;

                    let stateClasses: string = CHOICE_COLORS[idx % CHOICE_COLORS.length];
                    if (isCorrectSelected) {
                      stateClasses =
                        'border-emerald-300 bg-emerald-500/25 shadow-lg shadow-emerald-500/25 ring-2 ring-emerald-400/60';
                    } else if (isTriedWrong) {
                      stateClasses = 'border-rose-500/45 bg-rose-950/35 opacity-75';
                    } else if (missionSolved) {
                      stateClasses = 'border-slate-800 bg-slate-900/50 opacity-50';
                    }

                    return (
                      <button
                        key={choice.id}
                        type="button"
                        disabled={missionSolved || isTriedWrong}
                        onClick={() => handleChoose(choice)}
                        className={`flex w-full items-center gap-3.5 rounded-2xl border-2 px-4 py-4 text-left transition-all duration-150 sm:px-5 ${stateClasses} ${
                          missionSolved || isTriedWrong
                            ? 'cursor-default'
                            : 'cursor-pointer active:scale-[0.99]'
                        }`}
                      >
                        <span
                          className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-black ${
                            isCorrectSelected
                              ? 'bg-emerald-400 text-slate-950'
                              : isTriedWrong
                                ? 'bg-rose-500/40 text-rose-100'
                                : 'bg-white/10 text-white'
                          }`}
                        >
                          {isCorrectSelected ? (
                            <CheckCircle2 className="h-5 w-5" />
                          ) : isTriedWrong ? (
                            <XCircle className="h-5 w-5" />
                          ) : (
                            CHOICE_BADGES[idx] ?? idx + 1
                          )}
                        </span>
                        <span className="text-sm font-bold leading-snug text-white sm:text-base">
                          {choice.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Wrong feedback hint */}
              {selectedChoice && !selectedChoice.isCorrect && hp > 0 && (
                <div className="cq-pop mt-5 rounded-2xl border border-amber-400/45 bg-amber-950/35 p-4">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl" aria-hidden="true">
                      {GAME_CHARACTERS.byte.emoji}
                    </span>
                    <div>
                      <p className="text-xs font-black uppercase tracking-wider text-amber-300">
                        ¡Uy, casi! Pista de Byte-Cat (-1 ❤️)
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-amber-100">
                        {selectedChoice.feedback}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Correct celebration + takeaway */}
              {missionSolved && selectedChoice && (
                <div className="cq-pop mt-6 space-y-4 rounded-2xl border-2 border-emerald-400/55 bg-gradient-to-br from-emerald-950/70 via-emerald-900/35 to-cyan-950/45 p-5 shadow-xl shadow-emerald-950/50">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="text-3xl" aria-hidden="true">
                        🎉
                      </span>
                      <div>
                        <p className="text-xs font-black uppercase tracking-wider text-emerald-300">
                          ¡Misión superada!
                        </p>
                        <h3 className="text-xl font-black text-white">
                          ¡Excelente trabajo, Detective!
                        </h3>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-emerald-400/50 bg-emerald-500/20 px-3 py-1 text-xs font-black text-emerald-100">
                        +{lastXpGain} XP
                      </span>
                      {newlyUnlockedBadge && (
                        <span className="rounded-full border border-amber-400/55 bg-amber-500/25 px-3 py-1 text-xs font-black text-amber-100">
                          {activeEpisode.badgeEmoji} ¡Insignia: {activeEpisode.badgeName}!
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed text-emerald-50 sm:text-base">
                    {selectedChoice.feedback}
                  </p>

                  <div className="rounded-xl border border-cyan-400/35 bg-[#07111e]/85 p-4">
                    <p className="mb-1 text-xs font-black uppercase tracking-wider text-cyan-300">
                      🎓 Lección Forense para tu vida digital
                    </p>
                    <p className="text-sm leading-relaxed text-slate-200">
                      {activeEpisode.takeAway}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={handleAfterMission}
                      className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-6 py-3 text-sm font-black text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:brightness-110"
                    >
                      {allCompleted ? (
                        <>
                          <Trophy className="h-4 w-4" />
                          <span>🏆 Ver mi Diploma</span>
                        </>
                      ) : (
                        <>
                          <span>Siguiente Episodio</span>
                          <ChevronRight className="h-4 w-4" />
                        </>
                      )}
                    </button>

                    <Link
                      href="/"
                      className="inline-flex items-center gap-2 rounded-2xl border border-cyan-400/40 bg-slate-900/90 px-4 py-3 text-xs font-extrabold text-cyan-200 transition hover:bg-slate-800"
                    >
                      <span>🔬 Abrir DFIR Pro Lab</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        playSfx('click');
                        setScreen('map');
                      }}
                      className="rounded-2xl border border-slate-700 bg-slate-900/70 px-4 py-3 text-xs font-bold text-slate-300 hover:text-white"
                    >
                      Volver al Mapa
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ================= SCREEN 4: VICTORY DIPLOMA ================= */}
        {screen === 'victory' && (
          <section className="cq-pop space-y-6">
            {/* Printable Diploma Card */}
            <div className="relative overflow-hidden rounded-3xl border-2 border-amber-400/60 bg-gradient-to-br from-[#0e1b2f] via-[#0a1322] to-[#122026] p-6 shadow-2xl shadow-amber-950/30 sm:p-10 print:border-slate-900 print:bg-white print:text-slate-900 print:shadow-none">
              <div className="mx-auto max-w-3xl space-y-6 text-center">
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/50 bg-emerald-500/20 px-4 py-1 text-xs font-black uppercase tracking-widest text-emerald-200 print:border-emerald-700 print:bg-emerald-50 print:text-emerald-800">
                  <Trophy className="h-4 w-4" />
                  Certificado Oficial CyberQuest 2026
                </div>

                {/* Victory Banner Illustration */}
                <div className="overflow-hidden rounded-2xl border-2 border-amber-400/40 shadow-xl shadow-emerald-500/15 print:shadow-none">
                  <div className="aspect-[16/9] w-full bg-slate-900">
                    <SafePortrait
                      src={VICTORY_IMAGE}
                      alt="Escudo de victoria CyberQuest 2026"
                      fallbackEmoji="🛡️🏆"
                      fallbackLabel="¡Escudo Forense Desbloqueado!"
                      fallbackClass="bg-gradient-to-br from-emerald-900 via-cyan-900 to-amber-900"
                      imgClassName="h-full w-full object-cover"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-bold uppercase tracking-widest text-amber-300 print:text-amber-700">
                    Diploma de Detective Cyber
                  </p>
                  <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl print:text-slate-950">
                    {displayName}
                  </h1>
                  <p className="mx-auto max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base print:text-slate-700">
                    Ha completado las 5 misiones forenses de{' '}
                    <strong>CyberQuest 2026: Detectives Forenses</strong>, derrotando a Phantom-X
                    con evidencia real, pensamiento crítico y custodia digital.
                  </p>
                </div>

                {/* Name Input (hidden when printing) */}
                <div className="mx-auto max-w-sm print:hidden">
                  <label
                    htmlFor="player-name-input"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-cyan-300"
                  >
                    ✍️ Escribe tu nombre para el diploma
                  </label>
                  <input
                    id="player-name-input"
                    type="text"
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    placeholder="Ej: Sofía, Mateo, Equipo SOC..."
                    maxLength={40}
                    className="w-full rounded-xl border border-cyan-400/40 bg-slate-950/90 px-4 py-2.5 text-center text-sm font-bold text-white placeholder:text-slate-500 focus:border-cyan-300 focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
                  />
                </div>

                {/* Stats Row */}
                <div className="grid grid-cols-3 gap-3 sm:gap-4">
                  <div className="rounded-2xl border border-cyan-400/35 bg-cyan-950/35 p-3.5 print:border-slate-300 print:bg-slate-50">
                    <p className="text-[11px] font-bold uppercase text-cyan-300 print:text-slate-600">
                      XP Total
                    </p>
                    <p className="text-2xl font-black text-white print:text-slate-900">{xp}</p>
                  </div>
                  <div className="rounded-2xl border border-amber-400/35 bg-amber-950/35 p-3.5 print:border-slate-300 print:bg-slate-50">
                    <p className="text-[11px] font-bold uppercase text-amber-300 print:text-slate-600">
                      Nivel
                    </p>
                    <p className="text-2xl font-black text-white print:text-slate-900">NV {level}</p>
                  </div>
                  <div className="rounded-2xl border border-emerald-400/35 bg-emerald-950/35 p-3.5 print:border-slate-300 print:bg-slate-50">
                    <p className="text-[11px] font-bold uppercase text-emerald-300 print:text-slate-600">
                      Mejor Racha
                    </p>
                    <p className="text-2xl font-black text-white print:text-slate-900">
                      x{maxStreak}
                    </p>
                  </div>
                </div>

                {/* Badges earned */}
                <div className="space-y-2">
                  <p className="text-xs font-black uppercase tracking-wider text-slate-400 print:text-slate-600">
                    Insignias Obtenidas ({earnedBadges.length}/{GAME_EPISODES.length})
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {GAME_EPISODES.map((ep) => {
                      const has = completedIds.includes(ep.id);
                      return (
                        <span
                          key={ep.id}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
                            has
                              ? 'border-amber-400/50 bg-amber-500/20 text-amber-100 print:border-amber-700 print:bg-amber-50 print:text-amber-900'
                              : 'border-slate-700 bg-slate-900 text-slate-500'
                          }`}
                        >
                          <span aria-hidden="true">{has ? ep.badgeEmoji : '🔒'}</span>
                          <span>{ep.badgeName}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* Forensic Checklist Mastered */}
                <div className="rounded-2xl border border-slate-700/80 bg-slate-950/70 p-4 text-left print:border-slate-300 print:bg-slate-50">
                  <p className="mb-3 text-center text-xs font-black uppercase tracking-wider text-emerald-300 print:text-emerald-800">
                    ✅ Lista de Poderes Forenses Dominados
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {GAME_EPISODES.map((ep) => {
                      const has = completedIds.includes(ep.id);
                      return (
                        <div
                          key={ep.id}
                          className="flex items-center gap-2 rounded-xl border border-slate-800/80 bg-slate-900/70 px-3 py-2 text-xs font-bold text-slate-200 print:border-slate-300 print:bg-white print:text-slate-800"
                        >
                          <CheckCircle2
                            className={`h-4 w-4 shrink-0 ${
                              has ? 'text-emerald-400 print:text-emerald-700' : 'text-slate-600'
                            }`}
                          />
                          <span>
                            Ep.{ep.number}: {ep.forensicMethod}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Diploma Actions (hidden when printing) */}
            <div className="flex flex-wrap items-center justify-center gap-3 print:hidden">
              <button
                type="button"
                onClick={() => {
                  playSfx('click');
                  window.print();
                }}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-400 px-6 py-3 text-sm font-black text-slate-950 shadow-lg shadow-amber-500/25 transition hover:-translate-y-0.5 hover:brightness-110"
              >
                <Printer className="h-4 w-4" />
                <span>🖨️ Imprimir / Guardar Diploma</span>
              </button>

              <button
                type="button"
                onClick={handleResetGame}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-600 bg-slate-900 px-5 py-3 text-sm font-extrabold text-slate-100 transition hover:border-cyan-400/50 hover:text-cyan-200"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Jugar de nuevo</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playSfx('click');
                  setScreen('map');
                }}
                className="rounded-2xl border border-slate-700 bg-slate-900/80 px-5 py-3 text-sm font-bold text-slate-300 transition hover:text-white"
              >
                🗺️ Volver al Mapa
              </button>

              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-2xl border border-cyan-400/45 bg-cyan-500/15 px-5 py-3 text-sm font-extrabold text-cyan-200 transition hover:bg-cyan-500/25"
              >
                <span>🔬 Abrir DFIR Pro Lab</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
