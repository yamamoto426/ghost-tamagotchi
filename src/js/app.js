

function getFallbackMonsterSVG(species, stage, rarity) {
  const sp = (species || 'leopardo').toLowerCase();
  const rarColors = {
    madera: '#d97706',
    cobre: '#ea580c',
    plata: '#cbd5e1',
    oro: '#facc15',
    golden: '#fef08a'
  };
  const accent = rarColors[(rarity || 'madera').toLowerCase()] || '#f59e0b';
  const sizeBoost = Math.min(1.25, 0.85 + ((stage || 1) * 0.1));

  // Cuerpo base estilizado segun especie colombiana
  let bodyColor = '#f59e0b'; // Leopardo / Capibara / Conejo
  let earShape = '<polygon points="28,34 34,18 44,30" fill="#d97706"/><polygon points="68,34 62,18 52,30" fill="#d97706"/>';
  let spots = '<circle cx="40" cy="54" r="3" fill="#451a03"/><circle cx="56" cy="56" r="3" fill="#451a03"/><circle cx="48" cy="64" r="2.5" fill="#451a03"/>';

  if (sp.includes('oso')) {
    bodyColor = '#1e293b';
    earShape = '<circle cx="32" cy="26" r="8" fill="#1e293b"/><circle cx="64" cy="26" r="8" fill="#1e293b"/>';
    spots = '<circle cx="40" cy="42" r="6" fill="none" stroke="#f8fafc" stroke-width="2.5"/><circle cx="56" cy="42" r="6" fill="none" stroke="#f8fafc" stroke-width="2.5"/>';
  } else if (sp.includes('condor')) {
    bodyColor = '#0f172a';
    earShape = '<path d="M14,48 Q30,32 36,48 Z" fill="#1e293b"/><path d="M82,48 Q66,32 60,48 Z" fill="#1e293b"/>';
    spots = '<path d="M36,52 Q48,58 60,52" stroke="#f8fafc" stroke-width="4" fill="none"/>';
  } else if (sp.includes('guacamaya') || sp.includes('loro')) {
    bodyColor = sp.includes('loro') ? '#16a34a' : '#dc2626';
    earShape = '<path d="M44,24 Q48,12 54,24 Z" fill="#facc15"/>';
    spots = '<polygon points="44,46 52,46 48,54" fill="#facc15"/>';
  } else if (sp.includes('capibara')) {
    bodyColor = '#92400e';
    earShape = '<circle cx="34" cy="28" r="5" fill="#78350f"/><circle cx="62" cy="28" r="5" fill="#78350f"/>';
    spots = '<ellipse cx="48" cy="48" rx="9" ry="6" fill="#78350f"/>';
  } else if (sp.includes('conejo')) {
    bodyColor = '#f472b6';
    earShape = '<rect x="36" y="10" width="6" height="20" rx="3" fill="#f472b6"/><rect x="54" y="10" width="6" height="20" rx="3" fill="#f472b6"/>';
    spots = '<circle cx="48" cy="47" r="2.5" fill="#be185d"/>';
  } else if (sp.includes('titi')) {
    bodyColor = '#78350f';
    earShape = '<circle cx="28" cy="38" r="7" fill="#f8fafc"/><circle cx="68" cy="38" r="7" fill="#f8fafc"/>';
    spots = '<ellipse cx="48" cy="44" rx="12" ry="9" fill="#fde68a"/>';
  } else if (sp.includes('pinscher') || sp.includes('pitbull')) {
    bodyColor = sp.includes('pitbull') ? '#64748b' : '#292524';
    earShape = '<polygon points="30,32 34,14 43,28" fill="#1c1917"/><polygon points="66,32 62,14 53,28" fill="#1c1917"/>';
    spots = '<circle cx="41" cy="48" r="2.5" fill="#d97706"/><circle cx="55" cy="48" r="2.5" fill="#d97706"/>';
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96">
    <g transform="translate(48,54) scale(${sizeBoost}) translate(-48,-54)">
      ${earShape}
      <rect x="28" y="28" width="40" height="44" rx="16" fill="${bodyColor}" stroke="${accent}" stroke-width="3"/>
      ${spots}
      <circle cx="40" cy="41" r="3.5" fill="#ffffff"/>
      <circle cx="56" cy="41" r="3.5" fill="#ffffff"/>
      <circle cx="41" cy="41" r="1.8" fill="#090d16"/>
      <circle cx="57" cy="41" r="1.8" fill="#090d16"/>
      <path d="M43,50 Q48,54 53,50" stroke="#090d16" stroke-width="2" fill="none" stroke-linecap="round"/>
      <rect x="33" y="68" width="10" height="8" rx="4" fill="${bodyColor}" stroke="${accent}" stroke-width="2"/>
      <rect x="53" y="68" width="10" height="8" rx="4" fill="${bodyColor}" stroke="${accent}" stroke-width="2"/>
    </g>
  </svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

function repairBrokenMonsterImg() {
  const img = document.querySelector('#pet-container img');
  if (img) {
    img.onerror = () => {
      img.src = getFallbackMonsterSVG(state.species, state.stage, state.rarity);
    };
    if (!img.getAttribute('src') || img.naturalWidth === 0) {
      img.src = getFallbackMonsterSVG(state.species, state.stage, state.rarity);
    }
  }
  if (typeof syncSpeciesBiome === 'function') syncSpeciesBiome();
  if (typeof evaluateStageProgression === 'function') evaluateStageProgression();
  if (typeof ensure3DShadow === 'function') ensure3DShadow();
}

document.addEventListener('DOMContentLoaded', () => setTimeout(repairBrokenMonsterImg, 120));
