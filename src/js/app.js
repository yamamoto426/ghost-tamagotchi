/* Monster-CO v4.0 - Motor Reactivo Unificado */
(function() {
  const scp = String.fromCodePoint;
  const BULLET = scp(0x2022);

  const SPECIES_DATA = {
    leopardo:  { name: 'LEOPARDO',     biome: 'amazonia', biomeLabel: 'AMAZONIA', props: [scp(0x1F344), scp(0x1F33A), scp(0x1F33F)] },
    oso:       { name: 'OSO ANTEOJOS', biome: 'andina',   biomeLabel: 'ANDINA',   props: [scp(0x1FAA8), scp(0x1F3D4), scp(0x1F332)] },
    condor:    { name: 'CONDOR',       biome: 'andina',   biomeLabel: 'ANDINA',   props: [scp(0x1F3D4), scp(0x2601),  scp(0x1F985)] },
    guacamaya: { name: 'GUACAMAYA',    biome: 'caribe',   biomeLabel: 'CARIBE',   props: [scp(0x1F334), scp(0x2600),  scp(0x1F41A)] },
    capibara:  { name: 'CAPIBARA',     biome: 'caribe',   biomeLabel: 'CARIBE',   props: [scp(0x1F334), scp(0x1F33F), scp(0x1F4A7)] },
    loro:      { name: 'LORO',         biome: 'pacifica', biomeLabel: 'PACIFICA', props: [scp(0x1F33F), scp(0x1F327), scp(0x1FAB5)] },
    titi:      { name: 'TITI',         biome: 'amazonia', biomeLabel: 'AMAZONIA', props: [scp(0x1F33A), scp(0x1F34C), scp(0x1F33F)] },
    conejo:    { name: 'CONEJO',       biome: 'llanos',   biomeLabel: 'LLANOS',   props: [scp(0x1F33E), scp(0x1F305), scp(0x1F33B)] },
    pinscher:  { name: 'PINSCHER',     biome: 'andina',   biomeLabel: 'ANDINA',   props: [scp(0x1FAA8), scp(0x1F3E0), scp(0x1F332)] },
    pitbull:   { name: 'PITBULL',      biome: 'pacifica', biomeLabel: 'PACIFICA', props: [scp(0x1FAB5), scp(0x1F30A), scp(0x1F33F)] }
  };

  const STAGE_NAMES = ['FASE 1: CRIA', 'FASE 2: JUVENIL', 'FASE 3: ADULTO', 'FASE 4: APEX'];
  const RARITIES = ['MADERA', 'COBRE', 'PLATA', 'ORO', 'GOLDEN'];

  const DEFAULT_STATE = {
    species: 'leopardo',
    rarityIndex: 0,
    stage: 1,
    hp: 100,
    hunger: 85,
    xp: 0,
    coins: 150,
    mood: 'normal', // normal | happy | sad | angry
    sound: true
  };

  let state = loadState();
  let moodTimer = null;
  let audioCtx = null;

  function loadState() {
    try {
      const raw = localStorage.getItem('monster_co_v4_state');
      if (raw) {
        return Object.assign({}, DEFAULT_STATE, JSON.parse(raw));
      }
    } catch (e) {}
    return Object.assign({}, DEFAULT_STATE);
  }

  function saveState() {
    try {
      localStorage.setItem('monster_co_v4_state', JSON.stringify(state));
    } catch (e) {}
  }

  // --- AUDIO 8-BIT ---
  function unlockAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
  }

  function playTone(type) {
    if (!state.sound) return;
    unlockAudio();
    if (!audioCtx) return;

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    const patterns = {
      love:  { type: 'sine',     f1: 523, f2: 784, dur: 0.28 },
      train: { type: 'square',   f1: 220, f2: 440, dur: 0.22 },
      feed:  { type: 'triangle', f1: 340, f2: 510, dur: 0.24 },
      heal:  { type: 'sine',     f1: 440, f2: 880, dur: 0.34 },
      angry: { type: 'sawtooth', f1: 180, f2: 110, dur: 0.28 },
      evo:   { type: 'square',   f1: 330, f2: 990, dur: 0.50 },
      click: { type: 'square',   f1: 600, f2: 650, dur: 0.10 }
    };
    const p = patterns[type] || patterns.click;
    osc.type = p.type;
    osc.frequency.setValueAtTime(p.f1, now);
    osc.frequency.exponentialRampToValueAtTime(p.f2, now + p.dur * 0.85);
    gain.gain.setValueAtTime(0.13, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + p.dur);
    osc.start(now);
    osc.stop(now + p.dur + 0.02);
  }

  // --- GENERADOR DE SPRITES CON EXPRESIONES FACIALES Y EVOLUCION ---
  function buildMonsterSVG(speciesKey, stage, rarityIdx, mood) {
    const rarColors = ['#d97706', '#ea580c', '#cbd5e1', '#facc15', '#fef08a'];
    const accent = rarColors[rarityIdx] || '#d97706';
    const scale = 0.85 + (stage * 0.09);

    let bodyColor = '#f59e0b';
    let ears = '<polygon points="28,34 34,18 44,30" fill="#d97706"/><polygon points="68,34 62,18 52,30" fill="#d97706"/>';
    let detail = '<circle cx="40" cy="54" r="3" fill="#451a03"/><circle cx="56" cy="56" r="3" fill="#451a03"/><circle cx="48" cy="64" r="2.5" fill="#451a03"/>';

    if (speciesKey === 'oso') {
      bodyColor = '#1e293b';
      ears = '<circle cx="32" cy="26" r="8" fill="#1e293b"/><circle cx="64" cy="26" r="8" fill="#1e293b"/>';
      detail = '<circle cx="40" cy="42" r="6" fill="none" stroke="#f8fafc" stroke-width="2.5"/><circle cx="56" cy="42" r="6" fill="none" stroke="#f8fafc" stroke-width="2.5"/>';
    } else if (speciesKey === 'condor') {
      bodyColor = '#0f172a';
      ears = '<path d="M12,48 Q28,30 35,48 Z" fill="#1e293b"/><path d="M84,48 Q68,30 61,48 Z" fill="#1e293b"/>';
      detail = '<path d="M35,52 Q48,58 61,52" stroke="#f8fafc" stroke-width="4" fill="none"/>';
    } else if (speciesKey === 'guacamaya' || speciesKey === 'loro') {
      bodyColor = speciesKey === 'loro' ? '#16a34a' : '#dc2626';
      ears = '<path d="M44,24 Q48,12 54,24 Z" fill="#facc15"/>';
      detail = '<polygon points="44,46 52,46 48,54" fill="#facc15"/>';
    } else if (speciesKey === 'capibara') {
      bodyColor = '#92400e';
      ears = '<circle cx="34" cy="28" r="5" fill="#78350f"/><circle cx="62" cy="28" r="5" fill="#78350f"/>';
      detail = '<ellipse cx="48" cy="48" rx="9" ry="6" fill="#78350f"/>';
    } else if (speciesKey === 'conejo') {
      bodyColor = '#f472b6';
      ears = '<rect x="36" y="10" width="6" height="20" rx="3" fill="#f472b6"/><rect x="54" y="10" width="6" height="20" rx="3" fill="#f472b6"/>';
      detail = '<circle cx="48" cy="47" r="2.5" fill="#be185d"/>';
    } else if (speciesKey === 'titi') {
      bodyColor = '#78350f';
      ears = '<circle cx="28" cy="38" r="7" fill="#f8fafc"/><circle cx="68" cy="38" r="7" fill="#f8fafc"/>';
      detail = '<ellipse cx="48" cy="44" rx="12" ry="9" fill="#fde68a"/>';
    } else if (speciesKey === 'pinscher' || speciesKey === 'pitbull') {
      bodyColor = speciesKey === 'pitbull' ? '#64748b' : '#292524';
      ears = '<polygon points="30,32 34,14 43,28" fill="#1c1917"/><polygon points="66,32 62,14 53,28" fill="#1c1917"/>';
      detail = '<circle cx="41" cy="48" r="2.5" fill="#d97706"/><circle cx="55" cy="48" r="2.5" fill="#d97706"/>';
    }

    // Rasgos evolutivos en fase 3 y 4 (corona / aura)
    let crown = '';
    if (stage >= 3) {
      crown = '<polygon points="38,24 43,15 48,22 53,15 58,24" fill="#facc15" stroke="#ca8a04" stroke-width="1.5"/>';
    }

    // Expresiones faciales dinamicas: normal, happy, sad, angry
    let eyes = '<circle cx="40" cy="41" r="3.5" fill="#fff"/><circle cx="56" cy="41" r="3.5" fill="#fff"/><circle cx="41" cy="41" r="1.8" fill="#090d16"/><circle cx="57" cy="41" r="1.8" fill="#090d16"/>';
    let mouth = '<path d="M43,50 Q48,54 53,50" stroke="#090d16" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
    let brows = '';

    if (mood === 'happy') {
      eyes = '<path d="M36,42 Q40,36 44,42" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M52,42 Q56,36 60,42" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
      mouth = '<path d="M42,49 Q48,57 54,49 Z" fill="#ef4444" stroke="#090d16" stroke-width="1.8"/>';
    } else if (mood === 'sad') {
      brows = '<line x1="35" y1="37" x2="43" y2="34" stroke="#090d16" stroke-width="2"/><line x1="61" y1="37" x2="53" y2="34" stroke="#090d16" stroke-width="2"/>';
      mouth = '<path d="M43,53 Q48,48 53,53" stroke="#090d16" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
    } else if (mood === 'angry') {
      brows = '<line x1="35" y1="34" x2="44" y2="38" stroke="#ef4444" stroke-width="2.5"/><line x1="61" y1="34" x2="52" y2="38" stroke="#ef4444" stroke-width="2.5"/>';
      mouth = '<polygon points="43,52 46,49 49,52 52,49 54,52" fill="none" stroke="#090d16" stroke-width="2"/>';
    }

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="104" height="104">
      <ellipse cx="48" cy="85" rx="24" ry="6" fill="rgba(0,0,0,0.48)"/>
      <g transform="translate(48,50) scale(${scale}) translate(-48,-50)">
        ${ears}
        ${crown}
        <rect x="28" y="28" width="40" height="44" rx="16" fill="${bodyColor}" stroke="${accent}" stroke-width="3"/>
        ${detail}
        ${eyes}
        ${brows}
        ${mouth}
        <rect x="33" y="68" width="10" height="8" rx="4" fill="${bodyColor}" stroke="${accent}" stroke-width="2"/>
        <rect x="53" y="68" width="10" height="8" rx="4" fill="${bodyColor}" stroke="${accent}" stroke-width="2"/>
      </g>
    </svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  // --- SINCRONIZACION TOTAL DE INTERFAZ ---
  function setTemporaryMood(newMood, durationMs) {
    state.mood = newMood;
    if (moodTimer) clearTimeout(moodTimer);
    render();
    if (durationMs > 0) {
      moodTimer = setTimeout(() => {
        state.mood = computeBaseMood();
        render();
      }, durationMs);
    }
  }

  function computeBaseMood() {
    if (state.hp < 35 || state.hunger < 25) return 'sad';
    return 'normal';
  }

  function render() {
    const sp = SPECIES_DATA[state.species] || SPECIES_DATA.leopardo;
    const rarityName = RARITIES[state.rarityIndex] || 'MADERA';

    // Cabecera y monedas
    document.getElementById('ui-coins').textContent = state.coins;
    document.getElementById('ui-sound').textContent = state.sound ? scp(0x1F50A) : scp(0x1F507);
    document.getElementById('ui-species').textContent = sp.name + ' ' + BULLET + ' ' + rarityName;
    document.getElementById('ui-stage').textContent = STAGE_NAMES[state.stage - 1] || STAGE_NAMES[0];

    // Visor, Bioma y Evolucion de fondo
    const screen = document.getElementById('screen');
    screen.className = 'biome-' + sp.biome + ' stage-' + state.stage;
    document.getElementById('ui-biome').textContent = sp.biomeLabel;

    // Elementos ambientales evolutivos en el fondo
    const propsEl = document.getElementById('ui-props');
    const stageExtra = state.stage >= 4 ? scp(0x1F451) : (state.stage >= 3 ? scp(0x2728) : (state.stage >= 2 ? scp(0x1F331) : ''));
    propsEl.textContent = sp.props.join('   ') + (stageExtra ? '   ' + stageExtra : '');

    // HUD Superior
    const hp = Math.max(0, Math.min(100, Math.round(state.hp)));
    const fd = Math.max(0, Math.min(100, Math.round(state.hunger)));
    const xp = Math.max(0, Math.min(100, Math.round(state.xp)));

    const moodLabels = { normal: 'NORMAL', happy: 'FELIZ', sad: 'TRISTE', angry: 'ENOJADO' };
    document.getElementById('hud-hp').textContent = 'HP:' + hp + '%';
    document.getElementById('hud-mood').textContent = moodLabels[state.mood] || 'NORMAL';
    document.getElementById('hud-fd').textContent = 'FD:' + fd + '%';

    // Barras de progreso reales
    const barHp = document.getElementById('bar-hp');
    const barHunger = document.getElementById('bar-hunger');
    const barXp = document.getElementById('bar-xp');

    barHp.style.width = hp + '%';
    barHp.style.backgroundColor = hp < 35 ? '#ef4444' : (hp < 65 ? '#f59e0b' : '#22c55e');

    barHunger.style.width = fd + '%';
    barHunger.style.backgroundColor = fd < 30 ? '#ef4444' : '#38bdf8';

    barXp.style.width = xp + '%';

    document.getElementById('num-hp').textContent = hp + '%';
    document.getElementById('num-hunger').textContent = fd + '%';
    document.getElementById('num-xp').textContent = xp + '%';

    // Sprite y animacion de estado de animo
    const mover = document.getElementById('pet-mover');
    mover.className = 'mood-' + state.mood;
    document.getElementById('pet-sprite').src = buildMonsterSVG(state.species, state.stage, state.rarityIndex, state.mood);

    const alertBubble = document.getElementById('ui-alert');
    alertBubble.style.display = (hp < 40 || fd < 30) ? 'flex' : 'none';
  }

  function logMsg(text) {
    document.getElementById('ui-log').textContent = '> ' + text;
  }

  function gainXP(points) {
    state.xp += points;
    if (state.xp >= 100) {
      if (state.stage < 4) {
        state.stage += 1;
        state.xp = state.xp - 100;
        if (state.rarityIndex < RARITIES.length - 1) {
          state.rarityIndex += 1;
        }
        playTone('evo');
        logMsg('EVOLUCION! Alcanzo ' + STAGE_NAMES[state.stage - 1] + ' y rango ' + RARITIES[state.rarityIndex] + '!');
      } else {
        state.xp = 100;
      }
    }
    saveState();
    render();
  }

  // --- ACCIONES DE BOTONES ---
  document.getElementById('btn-love').onclick = () => {
    playTone('love');
    state.coins += 5;
    setTemporaryMood('happy', 2200);
    logMsg('Caricia enviada! Esta FELIZ (+15 XP, +5 monedas).');
    gainXP(15);
  };

  document.getElementById('btn-train').onclick = () => {
    if (state.hunger < 15 || state.hp < 20) {
      playTone('angry');
      setTemporaryMood('angry', 2200);
      logMsg('Esta ENOJADO y cansado! Alimentalo o curalo primero.');
      return;
    }
    playTone('train');
    state.hunger = Math.max(0, state.hunger - 15);
    state.hp = Math.max(0, state.hp - 10);
    state.coins += 15;
    setTemporaryMood('angry', 1800);
    logMsg('Entrenamiento intenso! +30 XP (-15% Saciedad, -10% Salud).');
    gainXP(30);
  };

  document.getElementById('btn-feed').onclick = () => {
    playTone('feed');
    state.hunger = Math.min(100, state.hunger + 25);
    setTemporaryMood('happy', 2000);
    logMsg('Alimentado! Saciedad subio al ' + Math.round(state.hunger) + '% (+10 XP).');
    gainXP(10);
  };

  document.getElementById('btn-heal').onclick = () => {
    playTone('heal');
    state.hp = Math.min(100, state.hp + 30);
    setTemporaryMood('happy', 2000);
    logMsg('Medicina aplicada! Salud al ' + Math.round(state.hp) + '%.');
    saveState();
    render();
  };

  document.getElementById('pet-mover').onclick = () => {
    playTone('love');
    setTemporaryMood('happy', 1600);
    logMsg('Tu Monster salta de alegria! (+5 XP)');
    gainXP(5);
  };

  document.getElementById('ui-sound').onclick = () => {
    state.sound = !state.sound;
    if (state.sound) playTone('love');
    logMsg(state.sound ? 'Sonido 8-bit activado.' : 'Sonido silenciado.');
    saveState();
    render();
  };

  document.getElementById('btn-reset').onclick = () => {
    state = Object.assign({}, DEFAULT_STATE);
    saveState();
    playTone('click');
    logMsg('Sistema reiniciado a Fase 1.');
    render();
  };

  // --- MODAL MONSTERDEX ---
  document.getElementById('btn-dex').onclick = () => {
    playTone('love');
    const grid = document.getElementById('dex-grid');
    grid.innerHTML = Object.entries(SPECIES_DATA).map(([key, info]) => {
      const active = state.species === key;
      const uri = buildMonsterSVG(key, state.stage, state.rarityIndex, 'normal');
      return `
        <button data-sp="${key}" style="background:${active ? '#1e293b' : '#090d16'};border:1px solid ${active ? '#facc15' : '#1e293b'};border-radius:12px;padding:8px;color:#f8fafc;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;">
          <img src="${uri}" style="width:52px;height:52px;" />
          <span style="font-size:11px;font-weight:bold;">${info.name}</span>
          <span style="font-size:9px;color:#94a3b8;">${info.biomeLabel}</span>
        </button>
      `;
    }).join('');

    grid.querySelectorAll('[data-sp]').forEach(btn => {
      btn.onclick = () => {
        state.species = btn.getAttribute('data-sp');
        saveState();
        render();
        playTone('heal');
        logMsg('Especie cambiada a ' + SPECIES_DATA[state.species].name + '.');
        document.getElementById('modal-dex').classList.remove('open');
      };
    });

    document.getElementById('modal-dex').classList.add('open');
  };

  document.getElementById('close-dex').onclick = () => {
    document.getElementById('modal-dex').classList.remove('open');
  };

  // --- MODAL CONECTAR ---
  document.getElementById('btn-connect').onclick = () => {
    playTone('train');
    document.getElementById('room-code').textContent = 'MCO-' + Math.floor(1000 + Math.random() * 9000);
    document.getElementById('modal-connect').classList.add('open');
  };

  document.getElementById('close-connect').onclick = () => {
    document.getElementById('modal-connect').classList.remove('open');
  };

  function runArenaBattle(label) {
    if (state.hunger < 15 || state.hp < 20) {
      playTone('angry');
      setTemporaryMood('angry', 2200);
      logMsg('Necesita comida o salud antes de combatir!');
      document.getElementById('modal-connect').classList.remove('open');
      return;
    }
    playTone('train');
    state.hunger = Math.max(0, state.hunger - 15);
    state.hp = Math.max(0, state.hp - 12);
    state.coins += 25;
    setTemporaryMood('happy', 2200);
    logMsg(label + ' Victoria! +40 XP y +25 monedas.');
    document.getElementById('modal-connect').classList.remove('open');
    gainXP(40);
  }

  document.getElementById('btn-duel').onclick = () => {
    const rival = document.getElementById('rival-input').value.trim() || 'RIVAL-CO';
    runArenaBattle('Duelo vs ' + rival + ':');
  };

  document.getElementById('btn-arena').onclick = () => {
    runArenaBattle('Arena Local:');
  };

  // Desgaste natural cada 20 segundos para que las barras bajen y cambie el estado a triste si lo descuidas
  setInterval(() => {
    state.hunger = Math.max(0, state.hunger - 2);
    if (state.hunger < 25) {
      state.hp = Math.max(5, state.hp - 2);
    }
    if (state.mood === 'normal' || state.mood === 'sad') {
      state.mood = computeBaseMood();
    }
    saveState();
    render();
  }, 20000);

  render();
})();
