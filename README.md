<div align="center">

<img src="./public/game/hq-banner.jpg" alt="RetroForensics 2026 — Cuartel General Forense Modo Anime" width="100%" />

# RetroForensics 2026 · Modo Anime

**Plataforma educativa interactiva de DFIR (*Digital Forensics and Incident Response*) 100% en estética Anime / Manga-Tech para simular ciberataques de 2026, practicar _Time-Travel Forensics_, aplicar Analítica de Datos y Machine Learning, y jugar la campaña _CyberQuest 2026_.**

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-14_App_Router-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 14" />
  <img src="https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Deploy-Vercel_$0%2Fmes-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel $0/mes" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/DFIR-Time--Travel_Forensics-22D3EE?style=flat-square&logo=security&logoColor=060A10" alt="DFIR" />
  <img src="https://img.shields.io/badge/Schema-OCSF_Simplified-A78BFA?style=flat-square" alt="OCSF" />
  <img src="https://img.shields.io/badge/Integrity-SHA--256_Web_Crypto-10B981?style=flat-square&logo=shieldsdotio&logoColor=white" alt="SHA-256" />
  <img src="https://img.shields.io/badge/Framework-MITRE_ATT%26CK-F43F5E?style=flat-square" alt="MITRE ATT&CK" />
  <img src="https://img.shields.io/badge/Data_Science-ML_Playbook_Included-F59E0B?style=flat-square&logo=scikitlearn&logoColor=060A10" alt="ML Playbook" />
  <img src="https://img.shields.io/badge/Runtime-Edge_API_Route-38BDF8?style=flat-square" alt="Edge API" />
  <img src="https://img.shields.io/badge/Game_Mode-Anime_%2F_CyberQuest-EC4899?style=flat-square" alt="Game Mode / Anime" />
  <img src="https://img.shields.io/badge/UI_Style-Full_Manga--Tech-8B5CF6?style=flat-square" alt="Full Manga-Tech UI" />
</p>

[Explorar Características](#-características-principales) · [Modo Anime (`/game`)](#-cyberquest-2026--modo-videojuego--anime-game) · [Escenarios & ML](#-los-5-escenarios-2026-y-técnicas-ml-asociadas) · [Probar en Local](#-probar-en-local) · [Desplegar en Vercel](#-subir-a-github-y-desplegar-en-vercel-0mes)

</div>

---

## ✨ Rediseño Total en Modo Anime / Manga-Tech

Toda la aplicación —tanto el **Cuartel General Forense (`/`)** como el **Modo Historia (`/game`)**— comparte una identidad visual anime cel-shaded pensada para estudiantes desde 12 años, familias, colegios y equipos SOC:

- **Estética Manga-Tech:** fondo cibernético con trama *halftone*, bordes definidos, sombras offset de color (`.anime-panel`, `.anime-panel-cyan`, `.anime-panel-violet`, `.anime-panel-amber`) y botones presionables (`.anime-btn`).
- **Hero Banner del Cuartel General:** **Kira** y **Byte-Cat** reciben al usuario con el caso activo, pistas rápidas y acceso directo al modo historia (`/game`) y al duelo forense.
- **Paneles con personalidad propia:**
  - **Capítulo Visual (`AttackStoryMap`):** storyboard estilo cómic en 4 pasos con avatares de **Phantom-X** (*¿Por qué falló?*) y **Kira** (*¿Cómo nos protegemos?*).
  - **Academia IA de Byte-Cat (`MlPlaybookCard`):** guía visual de técnicas estadísticas y de Machine Learning por ataque para hallar el *Paciente Cero*.
  - **Escáner Temporal Anime (`TimelineView`):** línea de tiempo multipista con 4 carriles amigables (`🔑 Llaves`, `💻 Programas`, `🤖 Robots IA`, `🌐 Internet`), haz *scrubber* brillante y gráfico SVG de cadencia `Δt`.
  - **Caja de Herramientas de Detective (`InvestigationPanel`):** los 5 motores forenses intactos (Retro-IOC, Pivote `t0`, Cadencia IA, Sigma/TTP e Integridad SHA-256).
  - **Lupa de Kira (`InspectorPanel`):** explicación sencilla + JSON OCSF copiable.
  - **Bitácora de Pistas Capturadas (`EventTable`):** tabla interactiva con chips coloridos.
  - **¡Duelo Forense: Kira vs Phantom-X! (`HypothesisModal`):** modal de veredicto con ambos retratos enfrentados, puntuación, *Breakout Time* y *Dwell Time*.

---

## 🚀 Características principales

### 1. Simulador de telemetría en vivo (OCSF simplificado)
Generador determinista de eventos normalizados bajo el esquema:

```text
id · ts · scenario · track · severity · actor · host · action · artifact · mitre_tactic · is_malicious · prev_hash · integrity_sha256
```

Incluye controles **Play / Pause / Velocidad (`0.5x–4x`) / Reiniciar / Exportar `.jsonl` / Importar `.jsonl`**.

### 2. Línea de Tiempo Multipista Interactiva
Visualización propia en **React + SVG** (sin dependencias pesadas) con 4 carriles de telemetría, cabezal (*scrubber*) interactivo, banda de ventana temporal (`t0 ± Δt`) y gráfico de barras de cadencia (`Δt`):

| Carril | Telemetría simulada |
| :--- | :--- |
| ![Identidad](https://img.shields.io/badge/-Identidad-0EA5E9?style=flat-square) | Logins SSO/MFA, tokens de servicio, consentimientos y replay OAuth |
| ![Procesos](https://img.shields.io/badge/-Procesos_%2F_RMM-F59E0B?style=flat-square) | Shells, scripts efímeros, agentes RMM firmados, `schtasks`, PowerShell |
| ![Agentes IA](https://img.shields.io/badge/-Agentes_IA_%2F_MCP-A78BFA?style=flat-square) | Servidores MCP, *tool calls*, *prompt injection* indirecta, lectura de `.env` |
| ![Red](https://img.shields.io/badge/-Red_%2F_Exfiltraci%C3%B3n-22D3EE?style=flat-square) | Escaneos laterales, goteo HTTP, relays externos y extracción masiva cloud |

### 3. Los 5 Motores Forenses Retrospectivos
| # | Motor Forense | Propósito |
| :---: | :--- | :--- |
| **1** | **Retro-IOC** | Busca hashes, IPs, tokens o rutas descubiertas tardíamente y calcula su `dwell time`. |
| **2** | **Pivoting Temporal (`t0`)** | Selecciona cualquier alerta y filtra automáticamente eventos en `[-Δt, +Δt]`. |
| **3** | **Cadencia Sintética (AI-Fingerprint)** | Calcula `Δt` entre eventos consecutivos y un *score* (`0–100`) para distinguir humanos de agentes IA. |
| **4** | **Comportamiento / TTP (Sigma)** | Filtra por táctica **MITRE ATT&CK** y reglas conductuales estilo Sigma (con vista YAML). |
| **5** | **Integridad (Cadena SHA-256)** | Recalcula la cadena de hashes con **Web Crypto API** e incluye **"Simular manipulación de evidencia"**. |

### 4. Módulo "Evaluar Hipótesis"
Permite al estudiante marcar el **Paciente Cero** y el **Vector Inicial**, devolviendo puntuación inmediata, retroalimentación pedagógica y el cálculo real de **Breakout Time** y **Dwell Time**.

---

## 🎮 CyberQuest 2026 — Modo Videojuego / Anime (`/game`)

Además del dashboard profesional DFIR, **RetroForensics 2026** incluye **CyberQuest 2026: Detectives Forenses**, una experiencia interactiva estilo anime/novela visual accesible desde el botón **🎮 Modo Anime** en la barra superior (ruta `/game`).

> **Enfoque EduTech comercializable:** diseñado para **colegios (12+)**, **familias** y **equipos de empresas** que quieran enseñar ciberseguridad defensiva, pensamiento forense y detección de amenazas 2026 de forma visual, divertida y sin fricción técnica.

### ✨ ¿Qué incluye?
- **Mapa de 5 Episodios jugables:** desbloqueo progresivo, recompensas XP, sistema de vidas (corazones), rachas (*combos*), insignias y efectos de sonido sintetizados con **Web Audio API** (cero archivos externos).
- **Cutscenes estilo Novela Visual:** diálogos interactivos con retratos anime, indicador de estado de ánimo y controles de avance / saltar intro.
- **Misiones de Detective con pistas forenses:** cada episodio presenta una tarjeta de evidencia real y 3 decisiones para atrapar al villano **Phantom-X** usando técnicas DFIR reales.
- **Diploma imprimible:** al completar la campaña, el jugador obtiene un certificado personalizable listo para imprimir o guardar en PDF (`window.print()`).

### 🗺️ Los 5 Episodios Jugables
1. **Episodio 1 — El Reloj Imposible:** Agente ofensivo autónomo (`AI-SPEED 2026`) y detección de cadencia sintética (`Δt`).
2. **Episodio 2 — La Llave Fantasma:** Abuso de identidad y replay de token OAuth (`ZERO-MALWARE`).
3. **Episodio 3 — El Robot Confundido:** Secuestro de agente IA / servidor MCP (`MCP / PROMPT-INJ`).
4. **Episodio 4 — El Disfraz del Técnico:** Abuso de herramienta legítima RMM/LOTL (`LOTL / RMM`).
5. **Episodio 5 — La Fuga Silenciosa:** Extorsión silenciosa *exfiltration-first* (`NO-ENCRYPT EXTORT`).

### 🎨 Personajes y Arte Anime

| Kira (Detective Cyber) | Byte-Cat (Mascota IA) | Phantom-X (Rival Hacker) | Escudo de Victoria |
| :---: | :---: | :---: | :---: |
| <img src="./public/game/hero-detective.jpg" alt="Kira — Detective Cyber" width="180" /> | <img src="./public/game/lab-byte-cat.jpg" alt="Byte-Cat — Mascota IA" width="180" /> | <img src="./public/game/boss-phantom.jpg" alt="Phantom-X — Rival Hacker" width="180" /> | <img src="./public/game/victory-shield.jpg" alt="Escudo de Victoria CyberQuest" width="220" /> |
| Protagonista y guía forense | Guía de la Academia IA & ML | Antagonista estilo shonen | Recompensa al graduarse |

---

## 🧠 Los 5 Escenarios 2026 y Técnicas ML Asociadas

Cada escenario integra una tarjeta desplegable (**Guía de Analítica de Datos y ML**) que orienta al analista sobre qué técnicas aplicar para rastrear el **punto inicial crítico (Paciente Cero)**:

| Escenario 2026 | Etiqueta | Técnicas Estadísticas / ML recomendadas |
| :--- | :--- | :--- |
| **1. Agente Ofensivo Autónomo** | `AI-SPEED 2026` | Inter-Arrival Time (`Δt`) & Burstiness · DBSCAN/HDBSCAN Temporal · Cadenas de Markov |
| **2. Abuso de Identidad / Token OAuth** | `ZERO-MALWARE` | Isolation Forest (UEBA) · Grafo Bipartito Usuario ↔ App ↔ IP · Z-score Robusto (MAD) |
| **3. Secuestro de Agente IA / MCP** | `MCP / PROMPT-INJ` | Entropía de Shannon + N-gramas · Embeddings Semánticos · Grafo Causal MCP → Archivo → Red |
| **4. Abuso de Herramienta Legítima (RMM/LOTL)** | `LOTL / RMM` | Score de Rareza Temporal · Local Outlier Factor (LOF) · Random Forest / LightGBM + SHAP |
| **5. Extorsión Silenciosa (Exfiltration-First)** | `NO-ENCRYPT EXTORT` | Z-score Robusto / IQR de Volumen · Isolation Forest por Sesión IAM · Change-Point (CUSUM/PELT) |

---

## 🗂️ Estructura del proyecto

```text
retrospectiva/
├── app/
│   ├── api/scenarios/route.ts    # Edge API Route (catálogo de escenarios y reglas Sigma)
│   ├── game/
│   │   └── page.tsx              # Ruta del Modo Videojuego / Anime (/game)
│   ├── globals.css               # Sistema visual Anime / Manga-Tech (.anime-panel, .anime-btn)
│   ├── layout.tsx
│   └── page.tsx                  # Cuartel General Forense con Hero Banner Anime
├── components/
│   ├── game/
│   │   ├── CyberGameApp.tsx      # HUD, Mapa de Episodios, Novela Visual, Misiones y Diploma
│   │   └── PitchBanner.tsx       # Propuesta EduTech (Colegios, Familias y Empresas)
│   ├── AttackStoryMap.tsx        # Capítulo Visual estilo cómic (Kira & Phantom-X)
│   ├── EventTable.tsx            # Bitácora de Pistas Capturadas con Δt y hash
│   ├── HypothesisModal.tsx       # ¡Duelo Forense: Kira vs Phantom-X!
│   ├── InspectorPanel.tsx        # Lupa de Kira · Detalle OCSF + explicación fácil
│   ├── InvestigationPanel.tsx    # Caja de Herramientas de Detective (5 motores)
│   ├── MlPlaybookCard.tsx        # Academia IA de Byte-Cat (ML y estadística por ataque)
│   ├── TimelineView.tsx          # Escáner Temporal Anime + scrubber + cadencia SVG
│   └── TopBar.tsx                # Cabecera Cyber-Anime, .jsonl, SHA-256 y enlace /game
├── lib/
│   ├── crypto.ts                 # Cadena SHA-256 (Web Crypto API) y export/import .jsonl
│   ├── forensics.ts              # Lógica de los 5 motores forenses y evaluación
│   ├── game-data.ts              # Personajes, 5 episodios, diálogos y pilares EduTech
│   ├── scenarios.ts              # 5 escenarios deterministas + Playbooks ML
│   └── types.ts                  # Esquema OCSF simplificado y tipos TypeScript
├── public/
│   ├── game/
│   │   ├── boss-phantom.jpg      # Retrato anime de Phantom-X
│   │   ├── hero-detective.jpg    # Retrato anime de Kira
│   │   ├── hq-banner.jpg         # Hero Banner panorámico del Cuartel General Forense
│   │   ├── lab-byte-cat.jpg      # Avatar mascota de Byte-Cat (Academia IA)
│   │   └── victory-shield.jpg    # Banner anime de victoria / diploma
│   └── retroforensics-banner.jpg # Banner futurista alternativo del proyecto
├── next.config.mjs
├── package.json
├── tailwind.config.ts
└── tsconfig.json
```

---

## 💻 Probar en local

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

Verificación de tipos, linting y build de producción:

```bash
npm run typecheck
npm run lint
npm run build
```

---

## ☁️ Subir a GitHub y desplegar en Vercel (\$0/mes)

```bash
git init
git add .
git commit -m "feat: RetroForensics 2026"
git branch -M main
git remote add origin https://github.com/AngelTroncoso/forence.git
git push -u origin main
```

1. Entra a [vercel.com](https://vercel.com) → **Add New Project**.
2. Selecciona `AngelTroncoso/forence`. Vercel detectará **Next.js** automáticamente.
3. Haz clic en **Deploy** (sin variables de entorno ni bases de datos requeridas).

---

<div align="center">
  <sub>Construido con enfoque educativo para analistas DFIR, SOC y científicos de datos en ciberseguridad.</sub>
</div>
