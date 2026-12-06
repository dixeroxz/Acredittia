export type Lang = "es" | "en";

export const COPY = {
  es: {
    navAgentes: "Agentes IA",
    navRed: "Red Autorizada",
    navSectores: "Sectores",
    navPlataforma: "La Plataforma",
    navLogin: "Iniciar sesión",
    navCta: "Empezar gratis →",
    heroTag: "↖ AGENTES IA · TODAS TUS PLATAFORMAS · MINERÍA CHILE",
    heroH1a: "TU ACREDITACIÓN,",
    heroH1b: "EN UN SOLO LUGAR",
    heroDesc:
      "Monitorea todas tus acreditaciones —sin importar la plataforma del mandante— desde un mismo panel. Nuestros Agentes IA hacen el seguimiento por WhatsApp y llamada con cada trabajador, para que tu equipo deje de perseguir documentos.",
    heroDescAccent: "Agentes IA",
    lbl1: "¿Dónde quieres acreditar?",
    selFaena: "Selecciona la faena o proyecto",
    lbl2: "¿Qué quieres acreditar?",
    tipo0: "Personas o Equipos",
    tipo1: "👷 Personas",
    tipo2: "🚛 Equipos",
    tipo3: "🏢 Empresa (documentos)",
    tipo4: "📋 Todo (empresa + personas + equipos)",
    heroBtn: "Empezar →",
    stat1: "faenas integradas actualmente",
    stat2: "Visibilidad de tus acreditaciones activas",
    stat3: "Reducción del equipo de acreditación",
    stat4: "Monitoreo automático de vencimientos",
    sofiaName: "Sofía · Asistente IA",
    sofiaTxt:
      "¡Hola! 👋 Soy Sofía. Te enseño a acreditar paso a paso en cualquier faena integrada.",
    whoLabel: "PARA QUIÉN ES ACREDITTIA",
    whoH2: "Una plataforma, dos lados de la acreditación resueltos.",
    whoP:
      "Trabajamos para que a la faena nunca se le atrase la operación, y para que la empresa proveedora nunca pierda tiempo ni plata persiguiendo documentos.",
    faenaTag: "PARA LA FAENA / MANDANTE",
    faenaTitle: "Que tus proveedores acrediten rápido — y no se te atrase la operación.",
    faenaBullets: [
      "Tus empresas proveedoras acreditan más rápido y con muchos menos rechazos.",
      "Monitoreo automático de vencimientos — nadie llega a garita con un documento caducado.",
      "Un Agente IA guía a cada proveedor paso a paso, sin que tu equipo tenga que explicar lo mismo mil veces.",
      "Libera horas-hombre del área de prevención de riesgos, que hoy se van en perseguir papeles.",
    ],
    provTag: "PARA LA EMPRESA PROVEEDORA",
    provTitle: "Acredítate rápido, fluido y sin sorpresas — en todas tus faenas a la vez.",
    provBullets: [
      "Acreditación más rápida y fluida, sin idas y vueltas con el mandante.",
      "Revisión automática de vencimientos, para que ningún documento te caduque sin avisar.",
      "Sabes exactamente qué requisitos específicos exige cada faena — sin adivinar ni llamar a preguntar.",
      "Te conectas directo con la plataforma de cada mandante — SIGA, Workmate, Metacontratas y más.",
      "Gestiona varias acreditaciones, en distintas faenas y distintas plataformas, desde un solo lugar.",
    ],
    footer: "© ACREDITTIA · Acreditación para faenas mineras y energéticas",
  },
  en: {
    navAgentes: "AI Agents",
    navRed: "Authorized Network",
    navSectores: "Sectors",
    navPlataforma: "The Platform",
    navLogin: "Log in",
    navCta: "Start free →",
    heroTag: "↖ AI AGENTS · ALL YOUR PLATFORMS · MINING CHILE",
    heroH1a: "YOUR ACCREDITATION,",
    heroH1b: "ALL IN ONE PLACE",
    heroDesc:
      "Monitor every accreditation — no matter the client's platform — from a single panel. Our AI Agents follow up with each worker by WhatsApp and phone, so your team stops chasing paperwork.",
    heroDescAccent: "AI Agents",
    lbl1: "Where do you want to get accredited?",
    selFaena: "Select the worksite or project",
    lbl2: "What do you want to accredit?",
    tipo0: "People or Equipment",
    tipo1: "👷 People",
    tipo2: "🚛 Equipment",
    tipo3: "🏢 Company (documents)",
    tipo4: "📋 Everything (company + people + equipment)",
    heroBtn: "Get started →",
    stat1: "worksites currently integrated",
    stat2: "Visibility of your active accreditations",
    stat3: "Reduction in accreditation staff",
    stat4: "Automatic expiration monitoring",
    sofiaName: "Sofía · AI Assistant",
    sofiaTxt:
      "Hi! 👋 I'm Sofía. I'll walk you through accrediting step by step at any integrated worksite.",
    whoLabel: "WHO ACREDITTIA IS FOR",
    whoH2: "One platform, both sides of accreditation solved.",
    whoP:
      "We keep worksite operations on schedule, and we stop contractor teams from wasting time and money chasing paperwork.",
    faenaTag: "FOR THE WORKSITE / CLIENT",
    faenaTitle: "Get suppliers accredited fast — without delaying operations.",
    faenaBullets: [
      "Your contractors accredit faster, with far fewer rejections.",
      "Automatic expiration monitoring — nobody reaches the gate with an expired document.",
      "An AI Agent guides each supplier step by step, so your team stops repeating the same explanation.",
      "Free up HSE / compliance hours that today go into chasing paperwork.",
    ],
    provTag: "FOR THE CONTRACTOR",
    provTitle: "Get accredited fast, smoothly, and without surprises — across all your worksites.",
    provBullets: [
      "Faster, smoother accreditation — fewer back-and-forth cycles with the client.",
      "Automatic expiration reviews so nothing lapses without warning.",
      "Know exactly what each worksite requires — no guessing, no phone calls.",
      "Connect directly to each client's platform — SIGA, Workmate, Metacontratas and more.",
      "Manage multiple accreditations across worksites and platforms from one place.",
    ],
    footer: "© ACREDITTIA · Accreditation for mining and energy worksites",
  },
} as const;

export type LandingCopy = (typeof COPY)["es"];

export const FAENAS = [
  { group: "── GRAN MINERÍA ──", items: [
    "Minera Centinela (Antofagasta Minerals)",
    "Minera Escondida (BHP)",
    "Doña Inés de Collahuasi",
    "Los Pelambres (Antofagasta Minerals)",
    "El Teniente (Codelco)",
    "Chuquicamata (Codelco)",
    "Radomiro Tomic (Codelco)",
    "Los Bronces (Anglo American)",
    "Minera Candelaria (Lundin Mining)",
    "Quebrada Blanca (Teck)",
  ]},
  { group: "── ENERGÍA EÓLICA ──", items: [
    "Parque Eólico Nordex",
    "Parque Eólico Los Cururos (Mainstream)",
    "Parque Eólico Valle de los Vientos (Enel)",
  ]},
  { group: "── ENERGÍA SOLAR ──", items: [
    "Planta Solar Quilapayún (EDF)",
    "Planta Solar El Romero (Acciona)",
    "Planta Solar Capricornio (Enel)",
  ]},
  { group: "── OTRO ──", items: ["Otro proyecto / faena"] },
];

export const HERO_SLIDES = [
  {
    url: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=1600&q=80",
    label: "⛏️ Gran Minería",
  },
  {
    url: "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=1600&q=80",
    label: "🏗️ Construcción",
  },
  {
    url: "https://images.unsplash.com/photo-1466611653911-95081537e5b7?auto=format&fit=crop&w=1600&q=80",
    label: "💨 Energía eólica",
  },
  {
    url: "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1600&q=80",
    label: "☀️ Energía solar",
  },
  {
    url: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=1600&q=80",
    label: "🏭 Industria",
  },
];
