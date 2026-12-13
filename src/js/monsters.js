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
  { id: 'condor',     name: 'Cóndor Andino',   primary: '#1e293b', secondary: '#ffffff', belly: '#ef4444', ear: 'beak',   price: 220 },
  { id: 'oso',        name: 'Oso de Anteojos', primary: '#18181b', secondary: '#facc15', belly: '#52525b', ear: 'bear',   price: 250 },
  { id: 'titi',       name: 'Mono Tití',       primary: '#ea580c', secondary: '#ffffff', belly: '#fed7aa', ear: 'tuft',   price: 200 },
  { id: 'pinscher',   name: 'Perro Pinscher',  primary: '#1c1917', secondary: '#b45309', belly: '#d97706', ear: 'tall',   price: 180 }
];

function buildMonsterSVG(speciesId, rarityId, stage = 1, mood = 'normal', skin = 'clasica') {
  const sp = SPECIES_LIST.find(s => s.id === speciesId) || SPECIES_LIST[0];
  const rar = RARITIES[rarityId] || RARITIES.madera;

  let bodyColor = sp.primary;
  let faceColor = sp.belly;
  let gearColor = rar.color;
  let trimColor = rar.accent;

  if (skin === 'neon') {
    bodyColor = '#06b6d4';
  } else if (skin === 'sombra') {
    bodyColor = '#312e81';
  }

  if (mood === 'enfermo') bodyColor = '#65a30d';
  if (mood === 'furioso') bodyColor = '#b91c1c';

  // Geometría distintiva por especie
  let headShape = `<rect x="5" y="4" width="14" height="9" rx="2" fill="${bodyColor}" stroke="#000" stroke-width="1.2"/>`;
  let earPath = '';
  let beakOrMouth = '';
  let bodyMarkings = '';

  if (sp.ear === 'bunny') {
    earPath = `<rect x="6" y="-3" width="2" height="7" rx="1" fill="${bodyColor}" stroke="#000" stroke-width="1.2"/>
               <rect x="16" y="-3" width="2" height="7" rx="1" fill="${bodyColor}" stroke="#000" stroke-width="1.2"/>`;
    headShape = `<ellipse cx="12" cy="8" rx="8" ry="6" fill="${bodyColor}" stroke="#000" stroke-width="1.2"/>`;
    beakOrMouth = `<path d="M10 11 Q12 13 14 11" fill="none" stroke="#000" stroke-width="1"/>`;
  } else if (sp.ear === 'cat' || sp.ear === 'point' || sp.ear === 'tall') {
    earPath = `<polygon points="5,5 8,1 10,6" fill="${bodyColor}" stroke="#000" stroke-width="1.2"/>
               <polygon points="19,5 16,1 14,6" fill="${bodyColor}" stroke="#000" stroke-width="1.2"/>`;
    if (sp.id === 'leopardo') {
      bodyMarkings = `<circle cx="9" cy="15" r="1.5" fill="${sp.secondary}"/><circle cx="15" cy="14" r="1.2" fill="${sp.secondary}"/>`;
    }
  } else if (sp.ear === 'beak' || sp.ear === 'crest') {
    headShape = `<ellipse cx="12" cy="8" rx="7" ry="6" fill="${bodyColor}" stroke="#000" stroke-width="1.2"/>`;
    beakOrMouth = `<polygon points="12,12 10,8 14,8" fill="#facc15" stroke="#000" stroke-width="1"/>`;
    if (sp.ear === 'crest') {
      earPath = `<polygon points="12,2 8,6 16,6" fill="#dc2626" stroke="#000" stroke-width="1"/>`;
    }
  } else if (sp.ear === 'bear') {
    earPath = `<circle cx="5" cy="4" r="2.5" fill="${bodyColor}" stroke="#000" stroke-width="1"/>
               <circle cx="19" cy="4" r="2.5" fill="${bodyColor}" stroke="#000" stroke-width="1"/>`;
  } else if (sp.ear === 'tuft') {
    earPath = `<path d="M9 3 Q12 0 15 3" stroke="${sp.primary}" stroke-width="2"/>`;
  }

  let eyes = `<circle cx="9" cy="7" r="1" fill="${mood === 'furioso' ? '#facc15' : '#000'}"/>
              <circle cx="15" cy="7" r="1" fill="${mood === 'furioso' ? '#facc15' : '#000'}"/>`;
  if (mood === 'feliz') {
    eyes = `<path d="M7 7 Q9 5 11 7" fill="none" stroke="#000" stroke-width="1.2"/>
            <path d="M13 7 Q15 5 17 7" fill="none" stroke="#000" stroke-width="1.2"/>`;
  }

  // Equipamiento
  let gear = '';
  if (stage >= 3) {
    gear += `<rect x="18" y="13" width="4" height="6" rx="1" fill="${gearColor}" stroke="#000" stroke-width="1"/>`;
  }
  if (stage >= 4) {
    gear += `<line x1="2" y1="20" x2="6" y2="10" stroke="#78350f" stroke-width="1.5"/>
             <circle cx="6" cy="9" r="1.5" fill="${trimColor}" stroke="#000" stroke-width="0.8"/>`;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
    ${earPath}
    ${headShape}
    ${eyes}
    ${beakOrMouth}
    <ellipse cx="12" cy="11" rx="4" ry="2.5" fill="${faceColor}"/>
    <!-- Cuerpo -->
    <path d="M6 13 L18 13 L20 20 L4 20 Z" fill="${bodyColor}" stroke="#000" stroke-width="1.2"/>
    ${bodyMarkings}
    <rect x="9" y="14" width="6" height="3" fill="${faceColor}"/>
    <!-- Brazos -->
    <rect x="3" y="14" width="2" height="5" rx="1" fill="${bodyColor}" stroke="#000" stroke-width="1"/>
    <rect x="19" y="14" width="2" height="5" rx="1" fill="${bodyColor}" stroke="#000" stroke-width="1"/>
    <!-- Patas -->
    <rect x="7" y="20" width="3" height="2" rx="1" fill="${bodyColor}" stroke="#000" stroke-width="1"/>
    <rect x="14" y="20" width="3" height="2" rx="1" fill="${bodyColor}" stroke="#000" stroke-width="1"/>
    ${gear}
  </svg>`;

  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

window.MonsterCatalog = {
  RARITIES,
  SPECIES_LIST,
  EVOLUTION_NAMES,
  buildMonsterSVG
};
