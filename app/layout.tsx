import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'RetroForensics 2026 — Laboratorio DFIR de Telemetría y Time-Travel Forensics',
  description:
    'Plataforma educativa interactiva DFIR para simular ataques 2026 (IA ofensiva, OAuth abuse, MCP prompt injection, RMM/LOTL y Exfiltration-First) con análisis forense retrospectivo y cadena de custodia SHA-256.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="dark">
      <body className="min-h-screen bg-soc-bg font-sans text-soc-text antialiased selection:bg-cyan-500/30 selection:text-cyan-100">
        {children}
      </body>
    </html>
  );
}
