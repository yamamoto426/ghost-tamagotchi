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
  { id: 'leopardo',   name: 'Leopardo',        primary: '#f59e0b', secondary: '#78350f', belly: '#fef3c7', ear: 'cat',    spots: true,  price: 0 },
  { id: 'capibara',   name: 'Capibara',        primary: '#92400e', secondary: '#451a03', belly: '#d6d3d1', ear: 'round',  spots: false, price: 60 },
  { id: 'pitbull',    name: 'Perro Pitbull',   primary: '#475569', secondary: '#1e293b', belly: '#f8fafc', ear: 'point',  spots: false, price: 100 },
  { id: 'guacamaya',  name: 'Guacamaya Roja',  primary: '#dc2626', secondary: '#2563eb', belly: '#facc15', ear: 'crest',  spots: false, price: 140 },
  { id: 'loro',       name: 'Loro Verde',      primary: '#16a34a', secondary: '#15803d', belly: '#fde047', ear: 'crest',  spots: false, price: 120 },
  { id: 'conejo',     name: 'Conejo Rosado',   primary: '#f472b6', secondary: '#db2777', belly: '#fce7f3', ear: 'bunny',  spots: false, price: 160 },
  { id: 'condor',     name: 'Cóndor Andino',   primary: '#1e293b', secondary: '#ffffff', belly: '#ef4444', ear: 'crest',  spots: false, price: 220 },
  { id: 'oso',        name: 'Oso de Anteojos', primary: '#18181b', secondary: '#facc15', belly: '#52525b', ear: 'bear',   spots: false, price: 250 },
  { id: 'titi',       name: 'Mono Tití',       primary: '#ea580c', secondary: '#ffffff', belly: '#fed7aa', ear: 'tuft',   spots: false, price: 200 },
  { id: 'pinscher',   name: 'Perro Pinscher',  primary: '#1c1917', secondary: '#b45309', belly: '#d97706', ear: 'tall',   spots: false, price: 180 }
];

// Generador SVG Pixel Art 24x24 definido (extremidades, ropa, evolución y estado emocional)
function buildMonsterSVG(speciesId, rarityId, stage = 1, mood = 'normal', skin = 'clasica') {
  const sp = SPECIES_LIST.find(s => s.id === speciesId) || SPECIES_LIST[0];
  const rar = RARITIES[rarityId] || RARITIES.madera;

  let bodyColor = sp.primary;
  let subColor = sp.secondary;
  let tunicColor = rar.color;
  let trimColor = rar.accent;

  if (skin === 'neon') {
    bodyColor = '#06b6d4';
    subColor = '#ec4899';
  } else if (skin === 'sombra') {
    bodyColor = '#312e81';
    subColor = '#a855f7';
  }

  if (mood === 'enfermo') {
    bodyColor = '#65a30d';
  } else if (mood === 'furioso') {
    bodyColor = '#b91c1c';
  }

  // Orejas / Cresta según especie
  let earsSvg = '';
  if (sp.ear === 'bunny') {
    earsSvg = `<rect x="6" y="0" width="2" height="5" fill="${bodyColor}"/><rect x="16" y="0" width="2" height="5" fill="${bodyColor}"/>`;
  } else if (sp.ear === 'tall' || sp.ear === 'point') {
    earsSvg = `<rect x="5" y="1" width="3" height="4" fill="${subColor}"/><rect x="16" y="1" width="3" height="4" fill="${subColor}"/>`;
  } else if (sp.ear === 'crest') {
    earsSvg = `<rect x="9" y="1" width="6" height="3" fill="${trimColor}"/><rect x="10" y="0" width="4" height="2" fill="${subColor}"/>`;
  } else if (sp.ear === 'tuft') {
    earsSvg = `<rect x="4" y="3" width="3" height="4" fill="#ffffff"/><rect x="17" y="3" width="3" height="4" fill="#ffffff"/>`;
  } else {
    earsSvg = `<rect x="5" y="2" width="3" height="3" fill="${subColor}"/><rect x="16" y="2" width="3" height="3" fill="${subColor}"/>`;
  }

  // Corona o cuernos de evolución (Fases 2 a 5)
  let evoCrown = '';
  if (stage >= 2) {
    evoCrown += `<rect x="8" y="3" width="8" height="1" fill="${trimColor}"/>`;
  }
  if (stage >= 3) {
    evoCrown += `<rect x="4" y="2" width="1" height="3" fill="${trimColor}"/><rect x="19" y="2" width="1" height="3" fill="${trimColor}"/>`;
  }
  if (stage >= 4) {
    evoCrown += `<rect x="2" y="11" width="2" height="3" fill="${trimColor}"/><rect x="20" y="11" width="2" height="3" fill="${trimColor}"/>`;
  }
  if (stage >= 5) {
    evoCrown += `<rect x="10" y="1" width="4" height="2" fill="#facc15"/><rect x="3" y="9" width="18" height="1" fill="${trimColor}" opacity="0.65"/>`;
  }

  // Expresión facial según estado emocional
  let faceSvg = '';
  if (mood === 'feliz') {
    faceSvg = `
      <rect x="7" y="7" width="3" height="1" fill="#0f172a"/><rect x="8" y="6" width="1" height="1" fill="#0f172a"/>
      <rect x="14" y="7" width="3" height="1" fill="#0f172a"/><rect x="15" y="6" width="1" height="1" fill="#0f172a"/>
      <rect x="6" y="9" width="2" height="1" fill="#f472b6"/><rect x="16" y="9" width="2" height="1" fill="#f472b6"/>
      <rect x="10" y="10" width="4" height="1" fill="#0f172a"/>
    `;
  } else if (mood === 'triste') {
    faceSvg = `
      <rect x="7" y="8" width="3" height="2" fill="#0f172a"/><rect x="7" y="10" width="1" height="2" fill="#38bdf8"/>
      <rect x="14" y="8" width="3" height="2" fill="#0f172a"/><rect x="16" y="10" width="1" height="2" fill="#38bdf8"/>
      <rect x="10" y="11" width="4" height="1" fill="#0f172a"/>
    `;
  } else if (mood === 'enojado' || mood === 'furioso') {
    const eyeGlow = mood === 'furioso' ? '#facc15' : '#ef4444';
    faceSvg = `
      <rect x="7" y="6" width="3" height="1" fill="#0f172a"/><rect x="14" y="6" width="3" height="1" fill="#0f172a"/>
      <rect x="7" y="7" width="3" height="2" fill="${eyeGlow}"/><rect x="14" y="7" width="3" height="2" fill="${eyeGlow}"/>
      <rect x="9" y="10" width="6" height="1" fill="#ffffff"/>
    `;
  } else if (mood === 'enfermo') {
    faceSvg = `
      <rect x="7" y="7" width="1" height="1" fill="#0f172a"/><rect x="9" y="9" width="1" height="1" fill="#0f172a"/>
      <rect x="9" y="7" width="1" height="1" fill="#0f172a"/><rect x="7" y="9" width="1" height="1" fill="#0f172a"/>
      <rect x="14" y="7" width="1" height="1" fill="#0f172a"/><rect x="16" y="9" width="1" height="1" fill="#0f172a"/>
      <rect x="16" y="7" width="1" height="1" fill="#0f172a"/><rect x="14" y="9" width="1" height="1" fill="#0f172a"/>
      <rect x="10" y="10" width="4" height="1" fill="#365314"/>
    `;
  } else {
    // Normal definido estilo Zelda
    faceSvg = `
      <rect x="7" y="7" width="3" height="3" fill="#0f172a"/><rect x="8" y="7" width="1" height="1" fill="#ffffff"/>
      <rect x="14" y="7" width="3" height="3" fill="#0f172a"/><rect x="15" y="7" width="1" height="1" fill="#ffffff"/>
      <rect x="10" y="10" width="4" height="1" fill="#0f172a"/>
    `;
  }

  // Anteojos especiales si es Oso de Anteojos
  const glassesSvg = sp.id === 'oso'
    ? `<rect x="6" y="6" width="5" height="4" fill="none" stroke="#facc15" stroke-width="1"/><rect x="13" y="6" width="5" height="4" fill="none" stroke="#facc15" stroke-width="1"/>`
    : '';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" shape-rendering="crispEdges">
    ${earsSvg}
    ${evoCrown}
    <!-- Cabeza -->
    <rect x="5" y="4" width="14" height="8" fill="${bodyColor}"/>
    <rect x="6" y="4" width="12" height="1" fill="${subColor}"/>
    ${faceSvg}
    ${glassesSvg}
    <!-- Cuerpo / Túnica definida -->
    <rect x="6" y="12" width="12" height="6" fill="${tunicColor}"/>
    <rect x="9" y="12" width="6" height="5" fill="${sp.belly}"/>
    <rect x="6" y="15" width="12" height="1" fill="${trimColor}"/>
    <rect x="11" y="15" width="2" height="2" fill="#ffffff"/>
    <!-- Brazos y Manos -->
    <rect x="3" y="12" width="3" height="4" fill="${bodyColor}"/>
    <rect x="3" y="15" width="2" height="2" fill="${sp.belly}"/>
    <rect x="18" y="12" width="3" height="4" fill="${bodyColor}"/>
    <rect x="19" y="15" width="2" height="2" fill="${sp.belly}"/>
    <!-- Piernas y Botas -->
    <rect x="7" y="18" width="4" height="3" fill="${subColor}"/>
    <rect x="13" y="18" width="4" height="3" fill="${subColor}"/>
    <rect x="6" y="21" width="5" height="2" fill="${trimColor}"/>
    <rect x="13" y="21" width="5" height="2" fill="${trimColor}"/>
  </svg>`;

  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

window.MonsterCatalog = {
  RARITIES,
  SPECIES_LIST,
  EVOLUTION_NAMES,
  buildMonsterSVG
};
