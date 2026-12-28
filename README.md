# RetroForensics 2026

Plataforma web educativa e interactiva de **DFIR (Digital Forensics and Incident Response)** diseñada para simular telemetría de ciberataques modernos (era 2026) y practicar **análisis forense retrospectivo (_Time-Travel Forensics_)**.

Arquitectura **100% Frontend + Edge API Route** optimizada para desplegarse en **Vercel a costo \$0/mes**.

---

## Características principales

### 1. Simulador de telemetría en vivo (OCSF simplificado)
Incluye **5 escenarios deterministas de 2026** mezclados con tráfico legítimo de ruido:
1. **Agente Ofensivo Autónomo (Machine Speed):** ráfagas de reconocimiento, escalada y movimiento lateral con intervalos sub-segundo (`Δt < 250 ms`).
2. **Abuso de Identidad / Token OAuth (Malware-Free):** consentimiento ilícito y pivote cloud vía API sin dejar binarios en disco.
3. **Secuestro de Agente IA / Servidor MCP (Prompt Injection):** lectura no autorizada de `.env.production` y exfiltración por goteo HTTP.
4. **Abuso de Herramienta Legítima (RMM / Living-off-the-Land):** instalación fuera de horario de software firmado y persistencia con `schtasks.exe`.
5. **Extorsión Silenciosa (Exfiltration-First):** enumeración y descarga masiva desde buckets cloud sin cifrado tipo ransomware.

### 2. Línea de Tiempo Multipista Interactiva
Visualización propia en React + SVG (sin librerías pesadas) con 4 carriles:
- `Identidad`
- `Procesos / RMM`
- `Agentes IA / MCP`
- `Red / Exfiltración`

Incluye cabezal interactivo (*scrubber*), banda de ventana temporal (`t0 ± Δt`) y gráfico de barras de cadencia (`Δt`).

### 3. Los 5 Motores Forenses Retrospectivos
1. **Retro-IOC:** busca IPs, tokens, rutas o hashes descubiertos tardíamente y calcula su `dwell time`.
2. **Pivoting Temporal (`t0`):** selecciona cualquier evento y filtra automáticamente una ventana ajustable `[-Δt, +Δt]`.
3. **Detección de Cadencia Sintética (AI-Fingerprint):** calcula `Δt` entre eventos consecutivos y un *AI-Fingerprint Score* para distinguir humanos de agentes autónomos.
4. **Búsqueda por Comportamiento / TTP (estilo Sigma):** filtra por táctica MITRE ATT&CK y reglas Sigma conductuales (con vista YAML).
5. **Verificador de Integridad (Cadena de Custodia SHA-256):** recalcula la cadena de hashes con **Web Crypto API**, permite exportar/importar `.jsonl` e incluye el botón educativo **"Simular manipulación de evidencia"**.

### 4. Módulo "Evaluar Hipótesis"
Permite al estudiante marcar el **Paciente Cero** y el **Vector Inicial**, recibiendo puntuación inmediata junto al **Breakout Time** y **Dwell Time** reales.

---

## Estructura del proyecto

```text
retrospectiva/
├── app/
│   ├── api/scenarios/route.ts   # Edge API Route (catálogo de escenarios y reglas Sigma)
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                 # Dashboard interactivo single-page
├── components/
│   ├── EventTable.tsx           # Flujo de eventos preservados
│   ├── HypothesisModal.tsx      # Evaluación de Paciente Cero y Vector Inicial
│   ├── InspectorPanel.tsx       # Detalle OCSF + Modo Educativo DFIR
│   ├── InvestigationPanel.tsx   # Los 5 motores de búsqueda retrospectiva
│   ├── TimelineView.tsx         # Línea de tiempo multipista + scrubber + cadencia
│   └── TopBar.tsx               # Controles de reproducción, .jsonl e integridad
├── lib/
│   ├── crypto.ts                # Cadena SHA-256 (Web Crypto API) y export/import .jsonl
│   ├── forensics.ts             # Lógica de los 5 motores forenses y evaluación
│   ├── scenarios.ts             # Generadores deterministas de los 5 escenarios 2026
│   └── types.ts                 # Esquema OCSF simplificado y tipos TypeScript
├── next.config.mjs
├── package.json
├── tailwind.config.ts
└── tsconfig.json
```

---

## Probar en local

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

## Subir a GitHub y desplegar en Vercel (\$0/mes)

1. Inicializa Git y sube el repositorio a GitHub:
   ```bash
   git init
   git add .
   git commit -m "feat: RetroForensics 2026 MVP"
   git branch -M main
   git remote add origin https://github.com/<tu-usuario>/retroforensics-2026.git
   git push -u origin main
   ```
2. Entra a [vercel.com](https://vercel.com), inicia sesión con GitHub y haz clic en **Add New Project**.
3. Selecciona tu repositorio `retroforensics-2026`. Vercel detectará automáticamente **Next.js**.
4. Haz clic en **Deploy** (no se requieren variables de entorno ni bases de datos).
