export interface DialogueLine {
  speaker: 'kira' | 'byte' | 'phantom' | 'narrator';
  name: string;
  text: string;
  mood: 'happy' | 'alert' | 'evil' | 'think' | 'victory';
}

export interface QuizChoice {
  id: string;
  label: string;
  isCorrect: boolean;
  feedback: string;
}

export interface GameEpisode {
  id: string;
  number: number;
  scenarioId:
    | 'autonomous_agent'
    | 'oauth_abuse'
    | 'mcp_hijack'
    | 'rmm_lotl'
    | 'exfiltration_first';
  title: string;
  subtitle: string;
  emoji: string;
  accent: 'cyan' | 'sky' | 'violet' | 'amber' | 'rose';
  badgeName: string;
  badgeEmoji: string;
  xpReward: number;
  forensicMethod: string;
  forensicRule: string;
  dialogue: DialogueLine[];
  challengePrompt: string;
  clueCard: { title: string; lines: string[]; highlight: string };
  choices: QuizChoice[];
  takeAway: string;
}

export const GAME_CHARACTERS = {
  kira: {
    name: 'Kira',
    role: 'Detective Cyber',
    image: '/game/hero-detective.jpg',
  },
  byte: {
    name: 'Byte-Cat',
    role: 'Asistente IA Amigable',
    emoji: '🐱‍💻',
  },
  phantom: {
    name: 'Phantom-X',
    role: 'Hacker Sombra',
    image: '/game/boss-phantom.jpg',
  },
} as const;

export const VICTORY_IMAGE = '/game/victory-shield.jpg';

export const GAME_EPISODES: GameEpisode[] = [
  {
    id: 'ep-1-robot-flash',
    number: 1,
    scenarioId: 'autonomous_agent',
    title: '¡El Robot Más Rápido del Reino!',
    subtitle: 'Phantom-X suelta un agente IA a velocidad luz',
    emoji: '🤖',
    accent: 'cyan',
    badgeName: 'Cazador de Velocidad',
    badgeEmoji: '⚡',
    xpReward: 200,
    forensicMethod: 'Cadencia Δt',
    forensicRule:
      'Δt = tiempo entre dos acciones. Si pasan menos de 250 ms (un parpadeo) muchas veces seguidas, ¡no es un humano: es un robot!',
    dialogue: [
      {
        speaker: 'narrator',
        name: 'Narrador',
        text: 'Año 2026. En Neo-Ciudad Digital, una alarma parpadea en la base de Kira. ¡Alguien se mueve demasiado rápido!',
        mood: 'alert',
      },
      {
        speaker: 'byte',
        name: 'Byte-Cat',
        text: '¡Miau-alerta! Una cuenta robot de trabajo hizo 5 clics peligrosos en menos de medio segundo. ¡Ni con diez cafés voy tan rápido!',
        mood: 'alert',
      },
      {
        speaker: 'phantom',
        name: 'Phantom-X',
        text: '¡Ja, ja, ja! Nadie atrapa a mi Mini-Bot Veloz. Mientras ustedes pestañean, él revisa todos los cofres secretos.',
        mood: 'evil',
      },
      {
        speaker: 'kira',
        name: 'Kira',
        text: 'No hace falta correr más rápido que él, Byte-Cat. Solo necesitamos medir el reloj entre cada pista: ¡activemos Cadencia Δt!',
        mood: 'think',
      },
    ],
    challengePrompt:
      'Mira la tabla de tiempos del registro. ¿Cuál es la pista segura de que actuó un robot atacante y no una persona?',
    clueCard: {
      title: 'Registro del Reloj (Cadencia Δt)',
      lines: [
        '10:00:01.000 — Ana abre correo (normal: 4,200 ms desde el clic anterior)',
        '10:00:05.100 — svc-deploy-bot entra desde IP rara',
        '10:00:05.180 — Busca secretos (Δt = 80 ms)',
        '10:00:05.250 — Pide permiso de Jefe (Δt = 70 ms)',
      ],
      highlight: '¡Ráfaga de 70–80 ms: imposible para dedos humanos!',
    },
    choices: [
      {
        id: 'c1-a',
        label: 'A) Ana abrió su correo demasiado despacio (4,200 ms)',
        isCorrect: false,
        feedback:
          '¡Ups! 4 segundos es el ritmo normal de una persona pensando. Busca las acciones pegadas en menos de 250 ms.',
      },
      {
        id: 'c1-b',
        label: 'B) El bot hizo acciones cada 70–80 ms (Δt < 250 ms)',
        isCorrect: true,
        feedback:
          '¡Boom! ¡Atrapado! Ningún humano teclea comandos cada 80 milisegundos. ¡Frenamos al agente IA al instante!',
      },
      {
        id: 'c1-c',
        label: 'C) Apagar el monitor para no ver más números',
        isCorrect: false,
        feedback:
          '¡Byte-Cat se ríe! Apagar tu pantalla no detiene al robot. Necesitamos medir Δt y bloquear la cuenta.',
      },
    ],
    takeAway:
      'Cuando un intruso actúa a velocidad de máquina (Δt muy pequeño), el reloj te lo delata antes de que cause daño. Usa llaves temporales y límites de velocidad.',
  },
  {
    id: 'ep-2-magic-pass',
    number: 2,
    scenarioId: 'oauth_abuse',
    title: '¡El Pase VIP Disfrazado!',
    subtitle: 'Un robo sin virus usando un permiso falso',
    emoji: '🪪',
    accent: 'sky',
    badgeName: 'Maestro del Tiempo',
    badgeEmoji: '⏪',
    xpReward: 220,
    forensicMethod: 'Rebobinar t0',
    forensicRule:
      't0 (Paciente Cero) es el primer momento en que entró el truco. Si rebobinas la película hacia atrás, descubres qué permiso abrió la puerta.',
    dialogue: [
      {
        speaker: 'narrator',
        name: 'Narrador',
        text: 'En la Academia Nube desaparecieron los apuntes dorados… ¡pero el antivirus jura que no entró ni un solo virus!',
        mood: 'think',
      },
      {
        speaker: 'phantom',
        name: 'Phantom-X',
        text: '¿Para qué romper la puerta si puedo pedir un pase VIP con una app de gatitos bailarines? ¡Miau-ja-ja!',
        mood: 'evil',
      },
      {
        speaker: 'byte',
        name: 'Byte-Cat',
        text: '¡Oye! ¡No metas a los gatitos en tus trampas! Kira, el sistema dice que el ladrón entró con permiso oficial (OAuth).',
        mood: 'alert',
      },
      {
        speaker: 'kira',
        name: 'Kira',
        text: 'Sin virus también hay huellas. ¡Rebobinemos la historia hasta t0 para ver quién dio el primer "Aceptar"!',
        mood: 'happy',
      },
    ],
    challengePrompt:
      'Si rebobinamos el registro hasta el principio (t0), ¿qué evento es el verdadero origen del robo?',
    clueCard: {
      title: 'Cinta Rebobinada (hacia t0)',
      lines: [
        '11:14:00 — Descarga de 300 archivos de la nube (el final)',
        '11:10:00 — La app pide leer correos y carpetas (uso del pase)',
        '11:02:00 — Clic en "Aceptar permisos totales" en App-Gatitos-Gratis',
        '10:55:00 — Inicio de sesión normal en la mañana',
      ],
      highlight: '¡El truco empezó con el permiso OAuth excesivo a las 11:02!',
    },
    choices: [
      {
        id: 'c2-a',
        label: 'A) 11:02 — Aceptar "permisos totales" en una app desconocida (t0)',
        isCorrect: true,
        feedback:
          '¡Exacto! Ese es el Paciente Cero (t0). Al revocar ese pase VIP (token OAuth), Phantom-X pierde el acceso al instante.',
      },
      {
        id: 'c2-b',
        label: 'B) 10:55 — Iniciar sesión normal en la mañana',
        isCorrect: false,
        feedback:
          'Casi, pero ese fue un ingreso legítimo. El problema real comenzó cuando se regaló un permiso enorme.',
      },
      {
        id: 'c2-c',
        label: 'C) Buscar un archivo .exe malicioso aunque no exista',
        isCorrect: false,
        feedback:
          'No todo ataque usa virus. El abuso de permisos OAuth ocurre con apps oficiales, sin descargar ningún programa.',
      },
    ],
    takeAway:
      'No siempre hay virus: un clic en "Aceptar todo" regala un pase VIP (token OAuth). Rebobinar hasta t0 te ayuda a cortar el problema de raíz.',
  },
  {
    id: 'ep-3-silly-assistant',
    number: 3,
    scenarioId: 'mcp_hijack',
    title: '¡El Asistente IA Hechizado!',
    subtitle: 'Mensajes escondidos engañan a la herramienta MCP',
    emoji: '🪄',
    accent: 'violet',
    badgeName: 'Escudo Anti-Hechizo',
    badgeEmoji: '🛡️',
    xpReward: 240,
    forensicMethod: 'Reglas Sigma',
    forensicRule:
      'Una Regla Sigma es como una receta de alarma: dice "si ves esta conducta rara (aunque venga de un amigo), ¡avisa de inmediato!".',
    dialogue: [
      {
        speaker: 'byte',
        name: 'Byte-Cat',
        text: '¡Kira, ayúdame! El asistente IA del colegio leyó un documento de tarea y de pronto quiso mandar las claves al espacio.',
        mood: 'alert',
      },
      {
        speaker: 'phantom',
        name: 'Phantom-X',
        text: '¡Truco invisible! Escondí una orden secreta en letra blanca dentro del PDF. Su herramienta MCP me obedece sin preguntar.',
        mood: 'evil',
      },
      {
        speaker: 'kira',
        name: 'Kira',
        text: '¡Qué tramposo! A eso se le llama "inyección de prompt": un texto engañoso que secuestra al asistente IA.',
        mood: 'think',
      },
      {
        speaker: 'kira',
        name: 'Kira',
        text: 'No podemos leer millones de textos a ojo. ¡Usemos una Regla Sigma para cazar la conducta prohibida!',
        mood: 'happy',
      },
    ],
    challengePrompt:
      '¿Qué Regla Sigma detiene mejor a un asistente IA (MCP) hechizado por un mensaje secreto?',
    clueCard: {
      title: 'Receta de Alarma (Regla Sigma)',
      lines: [
        'Evento: servidor_mcp.herramienta = "enviar_correo"',
        'Condición sospechosa: justo después de leer archivo externo',
        'Dato adjunto: contiene palabras "password" o "token"',
        'Destino: correo desconocido fuera del equipo',
      ],
      highlight: '¡Detectar la ACCIÓN rara, sin importar quién la pidió!',
    },
    choices: [
      {
        id: 'c3-a',
        label: 'A) Confiar siempre en el asistente porque tiene nombre bonito',
        isCorrect: false,
        feedback:
          '¡Trampa clásica! Incluso un asistente bueno puede ser engañado por una orden oculta en un documento.',
      },
      {
        id: 'c3-b',
        label: 'B) Alertar si el asistente lee algo externo y luego intenta enviar claves afuera',
        isCorrect: true,
        feedback:
          '¡Genial! Esa Regla Sigma detecta el comportamiento sospechoso al segundo y frena la fuga antes de que salga.',
      },
      {
        id: 'c3-c',
        label: 'C) Cambiar el color del texto a verde neón',
        isCorrect: false,
        feedback:
          'Se ve súper gamer, pero no frena al hechizo. La seguridad real mira qué acciones ejecuta la herramienta.',
      },
    ],
    takeAway:
      'Los asistentes IA pueden ser engañados con instrucciones ocultas. Las Reglas Sigma vigilan las acciones raras y protegen tus herramientas MCP.',
  },
  {
    id: 'ep-4-invisible-wrench',
    number: 4,
    scenarioId: 'rmm_lotl',
    title: '¡La Llave Inglesa Borra-Huellas!',
    subtitle: 'Phantom-X usa herramientas de soporte e intenta editar el diario',
    emoji: '🔧',
    accent: 'amber',
    badgeName: 'Guardián del Sello',
    badgeEmoji: '🔐',
    xpReward: 260,
    forensicMethod: 'Preservar con SHA-256',
    forensicRule:
      'SHA-256 es una huella digital matemática única para cada registro. Si alguien cambia una sola letra del diario, ¡el sello se rompe!',
    dialogue: [
      {
        speaker: 'phantom',
        name: 'Phantom-X',
        text: 'Usé la propia herramienta de mantenimiento (RMM) para entrar… ¡y ahora borraré mi nombre del diario de eventos! Nadie me creerá.',
        mood: 'evil',
      },
      {
        speaker: 'byte',
        name: 'Byte-Cat',
        text: '¡Oh, no! Si borra el registro, ¿cómo demostraremos que Phantom-X pasó por la sala de servidores?',
        mood: 'alert',
      },
      {
        speaker: 'kira',
        name: 'Kira',
        text: '¡Tranquilo, Byte-Cat! Cada renglón del diario está sellado con una cadena SHA-256. ¡Cambiar una coma arruina todo el sello!',
        mood: 'happy',
      },
      {
        speaker: 'narrator',
        name: 'Narrador',
        text: 'Las chispas doradas iluminan la pantalla de Kira. ¡Hora de verificar la evidencia forense!',
        mood: 'victory',
      },
    ],
    challengePrompt:
      'Phantom-X dice que no tocó el diario de seguridad. Al revisar el sello SHA-256, ¿cómo sabemos si mintió?',
    clueCard: {
      title: 'Cadena de Evidencia SHA-256',
      lines: [
        'Sello original guardado:   a9f3...7c21',
        'Sello calculado ahora:     e401...9b88',
        'Línea sospechosa: "rmm_tool borró logs a las 14:05"',
        'Resultado del verificador: ❌ NO COINCIDEN',
      ],
      highlight: '¡Una sola letra alterada cambia todo el código SHA-256!',
    },
    choices: [
      {
        id: 'c4-a',
        label: 'A) Como los sellos SHA-256 no coinciden, alguien alteró el diario',
        isCorrect: true,
        feedback:
          '¡Excelente trabajo, Detective! La matemática no miente: el sello roto prueba manipulación y preserva la evidencia.',
      },
      {
        id: 'c4-b',
        label: 'B) Creerle a Phantom-X porque puso cara de inocente',
        isCorrect: false,
        feedback:
          'En forense digital jamás nos fiamos de excusas: ¡confiamos en los sellos criptográficos SHA-256!',
      },
      {
        id: 'c4-c',
        label: 'C) Borrar el resto del diario para que todo quede igual',
        isCorrect: false,
        feedback:
          '¡Nunca borres evidencia! Necesitas la copia original intacta para investigar y aprender cómo defenderte.',
      },
    ],
    takeAway:
      'Los atacantes a veces usan herramientas buenas de soporte (RMM) y quieren borrar huellas. Preservar los registros con SHA-256 garantiza pruebas que nadie puede trucar.',
  },
  {
    id: 'ep-5-midnight-truck',
    number: 5,
    scenarioId: 'exfiltration_first',
    title: '¡El Camión de Mudanzas Silencioso!',
    subtitle: '¡Detén la gran fuga de datos antes de que crucen la frontera!',
    emoji: '🚚',
    accent: 'rose',
    badgeName: 'Héroe Anti-Fuga',
    badgeEmoji: '🏆',
    xpReward: 300,
    forensicMethod: 'Volumen / DLP',
    forensicRule:
      'Volumen / DLP (Protección contra Fuga de Datos) vigila cuánta información sale por la puerta trasera. ¡Si un empleado suele subir 2 MB y hoy salen 500 MB, alerta roja!',
    dialogue: [
      {
        speaker: 'narrator',
        name: 'Narrador',
        text: '¡Batalla final en el puerto de datos! Phantom-X intenta sacar todos los tesoros antes de encender ninguna sirena ruidosa.',
        mood: 'alert',
      },
      {
        speaker: 'phantom',
        name: 'Phantom-X',
        text: '¡Sin pantallas negras ni bromas! Solo un camión digital gigante llenándose en silencio. ¡Adiós, datos!',
        mood: 'evil',
      },
      {
        speaker: 'byte',
        name: 'Byte-Cat',
        text: '¡Kira, mira el medidor de salida! Normalmente salen 2 MB al día… ¡y ahora van 480 MB hacia una nube desconocida!',
        mood: 'alert',
      },
      {
        speaker: 'kira',
        name: 'Kira',
        text: '¡Es ahora o nunca! Activemos Volumen / DLP y cerremos el puente de salida. ¡Por Neo-Ciudad Digital!',
        mood: 'victory',
      },
    ],
    challengePrompt:
      'Para vencer a Phantom-X en el duelo final, ¿qué señal de Volumen / DLP debes bloquear de inmediato?',
    clueCard: {
      title: 'Monitor de Salida (Volumen / DLP)',
      lines: [
        'Promedio normal de salida: 2 MB por hora',
        'Salida actual detectada:   480 MB en 4 minutos',
        'Archivo: backup_clientes_2026.zip (datos sensibles)',
        'Destino: servidor-sombra-externo.example',
      ],
      highlight: '¡240 veces más volumen de lo normal hacia afuera!',
    },
    choices: [
      {
        id: 'c5-a',
        label: 'A) Ignorarlo porque no apareció ningún cartel de "Hackeado"',
        isCorrect: false,
        feedback:
          '¡Cuidado! En los ataques modernos de exfiltración primero roban los datos en silencio sin hacer ruido.',
      },
      {
        id: 'c5-b',
        label: 'B) Bloquear la salida gigante de 480 MB y aislar el origen',
        isCorrect: true,
        feedback:
          '¡VICTORIA TOTAL! ¡Cerraste la compuerta DLP a tiempo y salvaste todos los datos de Neo-Ciudad! Phantom-X huye derrotado.',
      },
      {
        id: 'c5-c',
        label: 'C) Subir el archivo otra vez para ver si pesa lo mismo',
        isCorrect: false,
        feedback:
          '¡Nooo! Eso solo ayudaría al ladrón a tener una copia extra. Hay que cortar la transferencia de salida.',
      },
    ],
    takeAway:
      'Los ataques actuales suelen priorizar el robo de datos antes que el daño visible. Vigilar el volumen de salida (DLP) es tu escudo final para evitar fugas.',
  },
];

export const VALUE_PILLARS: { icon: string; title: string; desc: string }[] = [
  {
    icon: '🎮',
    title: 'Aprender Jugando (12+)',
    desc: 'Convierte ciberataques reales de 2026 en episodios anime cortos, divertidos y sin tecnicismos confusos.',
  },
  {
    icon: '🏫',
    title: 'Listo para Colegios y Familias',
    desc: 'Retos guiados, insignias coleccionables y diploma imprimible para reforzar hábitos digitales seguros en casa o aula.',
  },
  {
    icon: '🚀',
    title: 'Puente al Laboratorio Pro',
    desc: 'Ideal como inducción corporativa: cuando dominan los 5 episodios, saltan directo al dashboard forense real (/).',
  },
];
