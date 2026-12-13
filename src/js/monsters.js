const RARITIES = {
  madera:    { id: 'madera',    name: 'Madera',    color: '#a16207', accent: '#ca8a04', mult: 1.0,  price: 0 },
  cobre:     { id: 'cobre',     name: 'Cobre',     color: '#c2410c', accent: '#fb923c', mult: 1.15, price: 80 },
  bronce:    { id: 'bronce',    name: 'Bronce',    color: '#92400e', accent: '#d97706', mult: 1.3,  price: 150 },
  plata:     { id: 'plata',     name: 'Plata',     color: '#64748b', accent: '#e2e8f0', mult: 1.5,  price: 260 },
  esmeralda: { id: 'esmeralda', name: 'Esmeralda', color: '#047857', accent: '#34d399', mult: 1.8,  price: 420 },
  golden:    { id: 'golden',    name: 'Golden',    color: '#eab308', accent: '#fef08a', mult: 2.2,  price: 650 }
};

const EVOLUTION_NAMES = [
  'Fase 1: Cría',
  'Fase 2: Juvenil',
  'Fase 3: Guerrero',
  'Fase 4: Guardián',
  'Fase 5: Titán Ancestral'
];

const SPECIES_LIST = [
  { id: 'leopardo',   name: 'Leopardo',        primary: '#f59e0b', secondary: '#78350f', belly: '#fef3c7', type: 'feline',   price: 0 },
  { id: 'capibara',   name: 'Capibara',        primary: '#92400e', secondary: '#451a03', belly: '#d6d3d1', type: 'capy',     price: 60 },
  { id: 'pitbull',    name: 'Perro Pitbull',   primary: '#64748b', secondary: '#1e293b', belly: '#f8fafc', type: 'pitbull',  price: 100 },
  { id: 'guacamaya',  name: 'Guacamaya Roja',  primary: '#dc2626', secondary: '#2563eb', belly: '#facc15', type: 'macaw',    price: 140 },
  { id: 'loro',       name: 'Loro Verde',      primary: '#16a34a', secondary: '#15803d', belly: '#fde047', type: 'parrot',   price: 120 },
  { id: 'conejo',     name: 'Conejo Rosado',   primary: '#f472b6', secondary: '#db2777', belly: '#fce7f3', type: 'bunny',    price: 160 },
  { id: 'condor',     name: 'Cóndor Andino',   primary: '#1e293b', secondary: '#ffffff', belly: '#dc2626', type: 'condor',   price: 220 },
  { id: 'oso',        name: 'Oso de Anteojos', primary: '#18181b', secondary: '#facc15', belly: '#52525b', type: 'bear',     price: 250 },
  { id: 'titi',       name: 'Mono Tití',       primary: '#ea580c', secondary: '#ffffff', belly: '#fed7aa', type: 'monkey',   price: 200 },
  { id: 'pinscher',   name: 'Perro Pinscher',  primary: '#1c1917', secondary: '#b45309', belly: '#d97706', type: 'pinscher', price: 180 }
];

const SVG_CACHE = new Map();

function buildMonsterSVG(speciesId, rarityId, stage = 1, mood = 'normal', skin = 'clasica') {
  const cacheKey = `${speciesId}_${rarityId}_${stage}_${mood}_${skin}`;
  if (SVG_CACHE.has(cacheKey)) return SVG_CACHE.get(cacheKey);

  const sp = SPECIES_LIST.find(s => s.id === speciesId) || SPECIES_LIST[0];
  const rar = RARITIES[rarityId] || RARITIES.madera;
  const isGolden = rarityId === 'golden';

  let body = sp.primary;
  let sec = sp.secondary;
  let belly = sp.belly;
  let strokeCol = isGolden ? '#fef08a' : '#0f172a';
  let strokeW = isGolden ? '2.6' : '2.2';

  if (skin === 'neon' && !isGolden) { body = '#06b6d4'; sec = '#0e7490'; }
  if (skin === 'sombra' && !isGolden) { body = '#312e81'; sec = '#1e1b4b'; }
  if (mood === 'enfermo') body = '#65a30d';
  if (mood === 'furioso') body = '#b91c1c';

  const metalFill = isGolden ? 'url(#goldGrad)' : rar.color;
  const trimFill = isGolden ? '#fef08a' : rar.accent;

  // 1. Capa trasera: Alas Golden, Colas y Alas de Aves
  let backLayer = '';
  if (isGolden) {
    backLayer += `<circle cx="60" cy="60" r="48" fill="url(#auraGrad)" opacity="0.55"/>`;
    if (stage >= 3) {
      backLayer += `
        <path d="M35 55 C5 30, 2 65, 30 75 Z" fill="url(#goldGrad)" stroke="#b45309" stroke-width="2"/>
        <path d="M85 55 C115 30, 118 65, 90 75 Z" fill="url(#goldGrad)" stroke="#b45309" stroke-width="2"/>
      `;
    }
  }

  if (sp.type === 'feline') {
    backLayer += `<path d="M80 85 Q105 80 100 60" fill="none" stroke="${body}" stroke-width="7" stroke-linecap="round"/>
                  <path d="M80 85 Q105 80 100 60" fill="none" stroke="${strokeCol}" stroke-width="2" stroke-dasharray="4 6"/>`;
  } else if (sp.type === 'monkey') {
    backLayer += `<path d="M80 85 C108 85, 108 55, 92 58" fill="none" stroke="${body}" stroke-width="6" stroke-linecap="round"/>`;
  } else if (sp.type === 'macaw' || sp.type === 'parrot' || sp.type === 'condor') {
    backLayer += `
      <path d="M35 58 C12 52, 10 78, 34 82 Z" fill="${sec}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
      <path d="M85 58 C108 52, 110 78, 86 82 Z" fill="${sec}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
    `;
  }

  // 2. Cuerpo base (proporciones según arquetipo)
  let bodyLayer = '';
  if (sp.type === 'capy' || sp.type === 'bear') {
    bodyLayer = `
      <rect x="34" y="54" width="52" height="44" rx="20" fill="${body}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
      <ellipse cx="60" cy="78" rx="16" ry="15" fill="${belly}"/>
    `;
  } else {
    bodyLayer = `
      <path d="M38 56 C38 50, 82 50, 82 56 L86 94 C86 98, 34 98, 34 94 Z" fill="${body}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
      <ellipse cx="60" cy="78" rx="14" ry="15" fill="${belly}"/>
    `;
  }

  // Marcas distintivas del cuerpo
  if (sp.type === 'feline') {
    bodyLayer += `<circle cx="43" cy="68" r="3" fill="${sec}"/><circle cx="77" cy="68" r="3" fill="${sec}"/>
                  <circle cx="42" cy="82" r="2.5" fill="${sec}"/><circle cx="78" cy="82" r="2.5" fill="${sec}"/>`;
  } else if (sp.type === 'condor') {
    bodyLayer += `<path d="M36 56 Q60 68 84 56 Q78 66 60 66 Q42 66 36 56 Z" fill="#ffffff" stroke="${strokeCol}" stroke-width="1.5"/>`;
  }

  // 3. Armadura y equipamiento según Fase y Rareza
  let armorLayer = '';
  if (stage >= 2 || isGolden) {
    // Cinturón / Peto ligero
    armorLayer += `<rect x="37" y="72" width="46" height="8" rx="3" fill="${metalFill}" stroke="#0f172a" stroke-width="1.8"/>
                   <circle cx="60" cy="76" r="4" fill="${trimFill}" stroke="#0f172a" stroke-width="1.5"/>`;
  }
  if (isGolden) {
    // Hombreras titánicas Golden (no tapan la cara)
    armorLayer += `
      <path d="M26 56 C24 44, 40 44, 42 58 Z" fill="url(#goldGrad)" stroke="#78350f" stroke-width="2"/>
      <path d="M94 56 C96 44, 80 44, 78 58 Z" fill="url(#goldGrad)" stroke="#78350f" stroke-width="2"/>
    `;
  }

  // 4. Cabeza y rasgos anatómicos únicos por especie
  let headLayer = '';
  switch (sp.type) {
    case 'bunny':
      headLayer = `
        <rect x="42" y="4" width="10" height="28" rx="5" fill="${body}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
        <rect x="45" y="8" width="4" height="18" rx="2" fill="${belly}"/>
        <rect x="68" y="4" width="10" height="28" rx="5" fill="${body}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
        <rect x="71" y="8" width="4" height="18" rx="2" fill="${belly}"/>
        <ellipse cx="60" cy="42" rx="23" ry="18" fill="${body}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
        <ellipse cx="60" cy="48" rx="10" ry="6" fill="${belly}"/>
        <polygon points="57,45 63,45 60,48" fill="#db2777"/>
      `;
      break;
    case 'capy':
      headLayer = `
        <circle cx="40" cy="26" r="6" fill="${sec}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
        <circle cx="80" cy="26" r="6" fill="${sec}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
        <rect x="35" y="24" width="50" height="34" rx="15" fill="${body}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
        <rect x="46" y="40" width="28" height="16" rx="8" fill="${sec}"/>
        <circle cx="53" cy="45" r="2" fill="#0f172a"/><circle cx="67" cy="45" r="2" fill="#0f172a"/>
      `;
      break;
    case 'bear':
      headLayer = `
        <circle cx="38" cy="24" r="8" fill="${body}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
        <circle cx="82" cy="24" r="8" fill="${body}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
        <ellipse cx="60" cy="40" rx="24" ry="19" fill="${body}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
        <!-- Anteojos amarillos característicos -->
        <circle cx="49" cy="37" r="8" fill="none" stroke="${sec}" stroke-width="3.5"/>
        <circle cx="71" cy="37" r="8" fill="none" stroke="${sec}" stroke-width="3.5"/>
        <ellipse cx="60" cy="49" rx="10" ry="7" fill="${belly}"/>
        <ellipse cx="60" cy="46" rx="4" ry="2.5" fill="#0f172a"/>
      `;
      break;
    case 'macaw':
    case 'parrot':
      headLayer = `
        <path d="M52 22 Q60 10 68 22" fill="${sec}" stroke="${strokeCol}" stroke-width="2"/>
        <ellipse cx="60" cy="40" rx="21" ry="18" fill="${body}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
        <ellipse cx="60" cy="41" rx="15" ry="11" fill="#ffffff"/>
        <path d="M53 42 Q60 38 67 42 L60 55 Z" fill="#facc15" stroke="#0f172a" stroke-width="2"/>
      `;
      break;
    case 'condor':
      headLayer = `
        <path d="M54 22 C54 14, 66 14, 66 22 Z" fill="#dc2626" stroke="${strokeCol}" stroke-width="1.8"/>
        <ellipse cx="60" cy="40" rx="20" ry="17" fill="#dc2626" stroke="${strokeCol}" stroke-width="${strokeW}"/>
        <path d="M54 42 L66 42 L60 54 Z" fill="#fef08a" stroke="#0f172a" stroke-width="2"/>
      `;
      break;
    case 'monkey':
      headLayer = `
        <circle cx="34" cy="38" r="8" fill="${belly}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
        <circle cx="86" cy="38" r="8" fill="${belly}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
        <path d="M40 24 Q60 12 80 24" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>
        <ellipse cx="60" cy="40" rx="21" ry="18" fill="${body}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
        <ellipse cx="60" cy="43" rx="15" ry="12" fill="${belly}"/>
      `;
      break;
    case 'pitbull':
    case 'pinscher':
      const earH = sp.type === 'pinscher' ? 10 : 18;
      headLayer = `
        <polygon points="38,30 42,${earH} 50,26" fill="${body}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
        <polygon points="82,30 78,${earH} 70,26" fill="${body}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
        <rect x="37" y="24" width="46" height="33" rx="14" fill="${body}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
        <ellipse cx="60" cy="47" rx="13" ry="8" fill="${belly}"/>
        <ellipse cx="60" cy="44" rx="4.5" ry="3" fill="#0f172a"/>
      `;
      break;
    default: // Leopardo
      headLayer = `
        <circle cx="40" cy="24" r="7" fill="${body}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
        <circle cx="80" cy="24" r="7" fill="${body}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
        <ellipse cx="60" cy="40" rx="23" ry="18" fill="${body}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
        <circle cx="47" cy="29" r="2" fill="${sec}"/><circle cx="73" cy="29" r="2" fill="${sec}"/>
        <ellipse cx="60" cy="47" rx="11" ry="7" fill="${belly}"/>
        <polygon points="56,44 64,44 60,48" fill="#0f172a"/>
      `;
  }

  // 5. Expresión de ojos (ajustada para no tapar picos)
  const eyeY = (sp.type === 'macaw' || sp.type === 'parrot' || sp.type === 'condor') ? 34 : 36;
  let eyesLayer = `
    <circle cx="49" cy="${eyeY}" r="3.5" fill="#0f172a"/><circle cx="48" cy="${eyeY - 1}" r="1.2" fill="#ffffff"/>
    <circle cx="71" cy="${eyeY}" r="3.5" fill="#0f172a"/><circle cx="70" cy="${eyeY - 1}" r="1.2" fill="#ffffff"/>
  `;
  if (mood === 'feliz') {
    eyesLayer = `
      <path d="M44 ${eyeY} Q49 ${eyeY - 6} 54 ${eyeY}" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M66 ${eyeY} Q71 ${eyeY - 6} 76 ${eyeY}" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>
    `;
  } else if (mood === 'furioso' || mood === 'enojado') {
    eyesLayer = `
      <circle cx="49" cy="${eyeY}" r="3.5" fill="#ef4444"/><circle cx="71" cy="${eyeY}" r="3.5" fill="#ef4444"/>
      <line x1="43" y1="${eyeY - 5}" x2="54" y2="${eyeY - 2}" stroke="#0f172a" stroke-width="2.5"/>
      <line x1="77" y1="${eyeY - 5}" x2="66" y2="${eyeY - 2}" stroke="#0f172a" stroke-width="2.5"/>
    `;
  }

  // 6. Corona Suprema Golden + Escudo y Arma por Fase
  let foregroundLayer = '';
  if (isGolden) {
    foregroundLayer += `
      <polygon points="48,14 53,5 60,12 67,5 72,14" fill="url(#goldGrad)" stroke="#78350f" stroke-width="1.8"/>
    `;
  }

  // Patas y manos
  foregroundLayer += `
    <rect x="42" y="92" width="12" height="10" rx="4" fill="${body}" stroke="${strokeCol}" stroke-width="2"/>
    <rect x="66" y="92" width="12" height="10" rx="4" fill="${body}" stroke="${strokeCol}" stroke-width="2"/>
  `;

  if (stage >= 3 || isGolden) {
    // Escudo en brazo derecho
    foregroundLayer += `
      <path d="M82 62 L98 66 L96 84 L89 90 L82 84 Z" fill="${metalFill}" stroke="#0f172a" stroke-width="2"/>
      <circle cx="90" cy="75" r="4" fill="${trimFill}"/>
    `;
  }
  if (stage >= 4 || isGolden) {
    // Lanza / Báculo en brazo izquierdo
    foregroundLayer += `
      <line x1="24" y1="98" x2="32" y2="42" stroke="#78350f" stroke-width="3.5" stroke-linecap="round"/>
      <polygon points="32,32 26,45 38,45" fill="${trimFill}" stroke="#0f172a" stroke-width="1.8"/>
    `;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 110">
    <defs>
      <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fef08a"/>
        <stop offset="50%" stop-color="#eab308"/>
        <stop offset="100%" stop-color="#a16207"/>
      </linearGradient>
      <radialGradient id="auraGrad">
        <stop offset="20%" stop-color="#fef08a" stop-opacity="0.8"/>
        <stop offset="100%" stop-color="#eab308" stop-opacity="0"/>
      </radialGradient>
    </defs>
    ${backLayer}
    ${bodyLayer}
    ${armorLayer}
    ${headLayer}
    ${eyesLayer}
    ${foregroundLayer}
  </svg>`;

  const dataUri = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  SVG_CACHE.set(cacheKey, dataUri);
  return dataUri;
}

window.MonsterCatalog = {
  RARITIES,
  SPECIES_LIST,
  EVOLUTION_NAMES,
  buildMonsterSVG
};
