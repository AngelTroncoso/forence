import type { Metadata } from 'next';
import { CyberGameApp } from '@/components/game/CyberGameApp';

export const metadata: Metadata = {
  title: 'CyberQuest 2026: Detectives Forenses — Modo Anime Interactivo',
  description:
    'Aventura educativa estilo anime para descubrir ciberseguridad 2026 y análisis forense retrospectivo con Kira, Byte-Cat y Phantom-X. Ideal para colegios, familias y empresas.',
};

export default function GamePage() {
  return <CyberGameApp />;
}
