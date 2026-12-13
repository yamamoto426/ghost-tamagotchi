const RARITIES = {
  madera:    { id: 'madera',    name: 'Madera',    color: '#a16207', accent: '#ca8a04', mult: 1.0, price: 0 },
  cobre:     { id: 'cobre',     name: 'Cobre',     color: '#c2410c', accent: '#fb923c', mult: 1.15, price: 80 },
  bronce:    { id: 'bronce',    name: 'Bronce',    color: '#92400e', accent: '#d97706', mult: 1.3, price: 150 },
  plata:     { id: 'plata',     name: 'Plata',     color: '#64748b', accent: '#e2e8f0', mult: 1.5, price: 260 },
  esmeralda: { id: 'esmeralda', name: 'Esmeralda', color: '#047857', accent: '#34d399', mult: 1.8, price: 420 },
  golden:    { id: 'golden',    name: 'Golden',    color: '#b45309', accent: '#facc15', mult: 2.2, price: 650 }
};

const EVOLUTION_NAMES = [
  'Fase 1: Cría',
  'Fase 2: Juvenil',
  'Fase 3: Guerrero',
  'Fase 4: Guardián',
  'Fase 5: Titán Ancestral'
];

const SPECIES_LIST = [
  { id: 'leopardo',   name: 'Leopardo',        primary: '#f59e0b', secondary: '#78350f', belly: '#fef3c7', ear: 'cat',    price: 0 },
  { id: 'capibara',   name: 'Capibara',        primary: '#92400e', secondary: '#451a03', belly: '#d6d3d1', ear: 'round',  price: 60 },
  { id: 'pitbull',    name: 'Perro Pitbull',   primary: '#475569', secondary: '#1e293b', belly: '#f8fafc', ear: 'point',  price: 100 },
  { id: 'guacamaya',  name: 'Guacamaya Roja',  primary: '#dc2626', secondary: '#2563eb', belly: '#facc15', ear: 'crest',  price: 140 },
  { id: 'loro',       name: 'Loro Verde',      primary: '#16a34a', secondary: '#15803d', belly: '#fde047', ear: 'crest',  price: 120 },
  { id: 'conejo',     name: 'Conejo Rosado',   primary: '#f472b6', secondary: '#db2777', belly: '#fce7f3', ear: 'bunny',  price: 160 },
  { id: 'condor',     name: 'Cóndor Andino',   primary: '#1e293b', secondary: '#ffffff', belly: '#ef4444', ear: 'crest',  price: 220 },
  { id: 'oso',        name: 'Oso de Anteojos', primary: '#18181b', secondary: '#facc15', belly: '#52525b', ear: 'bear',   price: 250 },
  { id: 'titi',       name: 'Mono Tití',       primary: '#ea580c', secondary: '#ffffff', belly: '#fed7aa', ear: 'tuft',   price: 200 },
  { id: 'pinscher',   name: 'Perro Pinscher',  primary: '#1c1917', secondary: '#b45309', belly: '#d97706', ear: 'tall',   price: 180 }
];

// Generador vectorial Cel-Shaded con contornos y equipamiento
function buildMonsterSVG(speciesId, rarityId, stage = 1, mood = 'normal', skin = 'clasica') {
  const sp = SPECIES_LIST.find(s => s.id === speciesId) || SPECIES_LIST[0];
  const rar = RARITIES[rarityId] || RARITIES.madera;

  let bodyColor = sp.primary;
  let shadowColor = applyDarken(sp.primary, 25);
  let faceColor = sp.belly;
  let gearColor = rar.color;
  let trimColor = rar.accent;

  if (skin === 'neon') {
    bodyColor = '#06b6d4';
    shadowColor = '#0e7490';
  } else if (skin === 'sombra') {
    bodyColor = '#312e81';
    shadowColor = '#1e1b4b';
  }

  if (mood === 'enfermo') {
    bodyColor = '#65a30d';
    shadowColor = '#4d7c0f';
  } else if (mood === 'furioso') {
    bodyColor = '#b91c1c';
    shadowColor = '#7f1d1d';
  }

  // Orejas vectoriales
  let earsPath = '';
  if (sp.ear === 'bunny') {
    earsPath = `<path d="M7 2 C7 -2, 5 -2, 5 3 L6 10 Z M17 2 C17 -2, 19 -2, 19 3 L18 10 Z" fill="${bodyColor}" stroke="#000" stroke-width="1.2"/>`;
  } else if (sp.ear === 'crest') {
    earsPath = `<path d="M9 1 L12 -3 L15 1 Z" fill="${trimColor}" stroke="#000" stroke-width="1"/>`;
  } else {
    earsPath = `<ellipse cx="6" cy="5" rx="3" ry="3" fill="${bodyColor}" stroke="#000" stroke-width="1"/>
                <ellipse cx="18" cy="5" rx="3" ry="3" fill="${bodyColor}" stroke="#000" stroke-width="1"/>`;
  }

  // Expresiones faciales estilizadas
  let eyesPath = `
    <circle cx="8" cy="8" r="1.5" fill="#000"/>
    <circle cx="16" cy="8" r="1.5" fill="#000"/>
  `;
  if (mood === 'feliz') {
    eyesPath = `<path d="M6 8 Q8 6 10 8 M14 8 Q16 6 18 8" fill="none" stroke="#000" stroke-width="1.5"/>`;
  } else if (mood === 'triste') {
    eyesPath = `<circle cx="8" cy="9" r="1.5" fill="#38bdf8"/> <circle cx="16" cy="9" r="1.5" fill="#38bdf8"/>`;
  } else if (mood === 'enojado' || mood === 'furioso') {
    eyesPath = `<path d="M6 7 L9 8 M18 7 L15 8" stroke="#000" stroke-width="1.5"/>
                <circle cx="8" cy="9" r="1.2" fill="${mood === 'furioso' ? '#facc15' : '#ef4444'}"/>
                <circle cx="16" cy="9" r="1.2" fill="${mood === 'furioso' ? '#facc15' : '#ef4444'}"/>`;
  }

  // Equipamiento (Escudo y Lanza/Palito) según etapa
  let gearPath = '';
  if (stage >= 3) {
    // Escudo en mano izquierda
    gearPath += `<path d="M19 12 L22 13 L22 17 L19 19 L16 17 L16 13 Z" fill="${gearColor}" stroke="#000" stroke-width="1.2"/>
                 <circle cx="19" cy="15.5" r="2" fill="${trimColor}"/>`;
  }
  if (stage >= 4) {
    // Palito/Lanza en mano derecha
    gearPath += `<path d="M2 22 L5 10" stroke="#78350f" stroke-width="1.5"/>
                 <circle cx="5" cy="9" r="1.5" fill="#facc15" stroke="#000" stroke-width="0.8"/>`;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
    ${earsPath}
    <!-- Cuerpo Base Vectorial -->
    <path d="M6 11 C6 7, 18 7, 18 11 L19 19 C19 21, 5 21, 5 19 Z" fill="${bodyColor}" stroke="#000" stroke-width="1.2"/>
    <!-- Cel Shading (Sombra interna) -->
    <path d="M12 7 C15 7, 17 9, 17 12 L16 18 C15 19, 12 18, 12 14 Z" fill="${shadowColor}" opacity="0.35"/>
    <!-- Vientre -->
    <path d="M9 13 C9 11, 15 11, 15 18 C15 20, 9 20, 9 18 Z" fill="${faceColor}"/>
    <!-- Ojos y Boca -->
    ${eyesPath}
    <path d="M11 10 Q12 11 13 10" fill="none" stroke="#000" stroke-width="1"/>
    <!-- Brazo Izquierdo -->
    <ellipse cx="4" cy="16" rx="1.5" ry="3" fill="${bodyColor}" stroke="#000" stroke-width="1"/>
    <!-- Brazo Derecho -->
    <ellipse cx="20" cy="16" rx="1.5" ry="3" fill="${bodyColor}" stroke="#000" stroke-width="1"/>
    <!-- Piernas -->
    <rect x="8" y="20" width="3" height="3" rx="1" fill="${bodyColor}" stroke="#000" stroke-width="1"/>
    <rect x="13" y="19" width="3" height="3" rx="1" fill="${bodyColor}" stroke="#000" stroke-width="1"/>
    <!-- Accesorios Avanzados -->
    ${gearPath}
  </svg>`;

  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

function applyDarken(hex, percent) {
  let num = parseInt(hex.replace('#', ''), 16),
      amt = Math.round(2.55 * percent),
      R = (num >> 16) - amt,
      G = (num >> 8 & 0x00FF) - amt,
      B = (num & 0x0000FF) - amt;
  return `#${(1 << 24 | (R<0?0:R<255?R:255)<<16 | (G<0?0:G<255?G:255)<<8 | (B<0?0:B<255?B:255)).toString(16).slice(1)}`;
}

window.MonsterCatalog = {
  RARITIES,
  SPECIES_LIST,
  EVOLUTION_NAMES,
  buildMonsterSVG
};
