/* Monster-CO v5.0 - Habitacion pixel art + Chat IA con tareas */
(function () {
  'use strict';

  const BULLET = '\u2022';
  const W = 128, H = 112;        // resolucion logica de la escena
  const WALL_Y = 72;             // donde termina la pared
  const FLOOR_Y = 100;           // linea de los pies de la mascota
  const API_URL_KEY = 'monster_co_api_url';
  const STATE_KEY = 'monster_co_v4_state';

  const STAGE_NAMES = ['FASE 1: CRIA', 'FASE 2: JUVENIL', 'FASE 3: ADULTO', 'FASE 4: APEX'];
  const RARITIES = ['MADERA', 'COBRE', 'PLATA', 'ORO', 'GOLDEN'];
  const RARITY_GEM = ['#a66a2c', '#e2762c', '#d9e1ea', '#f5c842', '#fff3a0'];

  /* ---------- ESPECIES ---------- */
  const SPECIES_DATA = {
    leopardo:  { name: 'LEOPARDO',     biome: 'amazonia', biomeLabel: 'AMAZONIA', ear: 'pointy', body: '#e8a838', sec: '#5a3318', belly: '#fbe4b0', cheek: '#e0705a',
                 marks: [[5,5,'s'],[9,5,'s'],[7,6,'s'],[3,12,'s'],[12,12,'s'],[3,6,'s'],[12,6,'s']] },
    oso:       { name: 'OSO ANTEOJOS', biome: 'andina',   biomeLabel: 'ANDINA',   ear: 'round',  body: '#35302f', sec: '#efe0c0', belly: '#efe0c0', cheek: '#8a5a4a', line: '#120c0b', dark: true,
                 marks: [[6,9,'l'],[7,9,'l'],[8,9,'l'],[9,9,'l'],[6,10,'l'],[7,10,'l'],[8,10,'l'],[9,10,'l'],[3,7,'l'],[12,7,'l']] },
    condor:    { name: 'CONDOR',       biome: 'andina',   biomeLabel: 'ANDINA',   ear: 'crest',  body: '#2a3441', sec: '#e5e7eb', belly: '#cfd5dd', cheek: '#2a3441', beak: true, line: '#120c0b', dark: true,
                 marks: [[4,12,'w'],[5,12,'w'],[6,12,'w'],[7,12,'w'],[8,12,'w'],[9,12,'w'],[10,12,'w'],[11,12,'w'],[3,13,'s'],[12,13,'s']] },
    guacamaya: { name: 'GUACAMAYA',    biome: 'caribe',   biomeLabel: 'CARIBE',   ear: 'crest',  body: '#d62d2d', sec: '#2563eb', belly: '#f6c344', cheek: '#d62d2d', beak: true,
                 marks: [[3,11,'s'],[3,12,'s'],[3,13,'s'],[12,11,'s'],[12,12,'s'],[12,13,'s'],[5,7,'w'],[10,7,'w']] },
    capibara:  { name: 'CAPIBARA',     biome: 'caribe',   biomeLabel: 'CARIBE',   ear: 'round',  body: '#a8703c', sec: '#6b4220', belly: '#d4a574', cheek: '#c4684a',
                 marks: [[7,10,'s'],[8,10,'s'],[6,5,'s'],[9,5,'s']] },
    loro:      { name: 'LORO',         biome: 'pacifica', biomeLabel: 'PACIFICA', ear: 'crest',  body: '#2fa84f', sec: '#1f7a3a', belly: '#fde047', cheek: '#2fa84f', beak: true,
                 marks: [[3,11,'s'],[3,12,'s'],[12,11,'s'],[12,12,'s'],[5,5,'y'],[10,5,'y']] },
    titi:      { name: 'TITI',         biome: 'amazonia', biomeLabel: 'AMAZONIA', ear: 'round',  body: '#c9772e', sec: '#fff4e0', belly: '#ffe3b8', cheek: '#e0705a',
                 marks: [[6,9,'l'],[7,9,'l'],[8,9,'l'],[9,9,'l'],[6,10,'l'],[9,10,'l'],[3,6,'w'],[12,6,'w']] },
    conejo:    { name: 'CONEJO',       biome: 'llanos',   biomeLabel: 'LLANOS',   ear: 'tall',   body: '#f5b5d3', sec: '#d9608f', belly: '#fff0f6', cheek: '#e8708f',
                 marks: [[7,10,'s'],[8,10,'s']] },
    pinscher:  { name: 'PINSCHER',     biome: 'andina',   biomeLabel: 'ANDINA',   ear: 'pointy', body: '#3b2f2a', sec: '#c27a30', belly: '#c27a30', cheek: '#8a5a3a', line: '#120c0b', dark: true,
                 marks: [[4,6,'y'],[11,6,'y'],[6,10,'s'],[9,10,'s']] },
    pitbull:   { name: 'PITBULL',      biome: 'pacifica', biomeLabel: 'PACIFICA', ear: 'pointy', body: '#8a94a3', sec: '#3a4150', belly: '#f3f4f6', cheek: '#d98a8a',
                 marks: [[7,5,'l'],[8,5,'l'],[7,6,'l'],[8,6,'l']] }
  };

  /* ---------- SPRITES 16x16 (cada caracter = 1 pixel) ---------- */
  // o contorno, b cuerpo, s secundario, l vientre, k ojos, w blanco, c mejilla, r rojo, y amarillo, u lagrima, a pico
  const EARS = {
    pointy: ['..oo........oo..', '..oso......oso..', '..osbo....obso..', '...obbo..obbo...'],
    round:  ['................', '................', '...ooo....ooo...', '..obbbo..obbbo..'],
    tall:   ['...oooo..oooo...', '...olbo..oblo...', '...olbo..oblo...', '...olbo..oblo...'],
    crest:  ['................', '.......oo.......', '......oyyo......', '.....oyssyo.....']
  };
  const BASE = [
    '....oooooooo....',
    '...obbbbbbbbo...',
    '..obbbbbbbbbbo..',
    '..obbbbbbbbbbo..',
    '..obbbbbbbbbbo..',
    '..obbbbbbbbbbo..',
    '..obbbbbbbbbbo..',
    '..obbbllllbbbo..',
    '..obbllllllbbo..',
    '..obbllllllbbo..',
    '...oobbbbbboo...',
    '....oooooooo....'
  ];
  const EYES_OPEN  = [[4,8,'k'],[5,8,'w'],[4,9,'k'],[5,9,'k'],[11,8,'k'],[10,8,'w'],[11,9,'k'],[10,9,'k']];
  const EYES_BLINK = [[4,9,'k'],[5,9,'k'],[10,9,'k'],[11,9,'k']];
  const EYES_HAPPY = [[4,9,'k'],[5,8,'k'],[6,9,'k'],[9,9,'k'],[10,8,'k'],[11,9,'k']];
  const MOUTH_NORMAL = [[6,10,'m'],[7,11,'m'],[8,11,'m'],[9,10,'m']];
  const MOUTH_HAPPY  = [[6,10,'m'],[7,10,'m'],[8,10,'m'],[9,10,'m'],[7,11,'r'],[8,11,'r']];
  const MOUTH_SAD    = [[6,11,'m'],[7,10,'m'],[8,10,'m'],[9,11,'m']];
  const MOUTH_ANGRY  = [[6,10,'m'],[7,11,'m'],[8,10,'m'],[9,11,'m']];
  const BEAK         = [[7,10,'y'],[8,10,'y'],[7,11,'y'],[8,11,'a']];
  const BROWS_SAD    = [[3,7,'k'],[4,7,'k'],[5,6,'k'],[12,7,'k'],[11,7,'k'],[10,6,'k']];
  const BROWS_ANGRY  = [[3,6,'k'],[4,6,'k'],[5,7,'k'],[12,6,'k'],[11,6,'k'],[10,7,'k']];
  const CHEEKS = [[3,10,'c'],[4,10,'c'],[3,11,'c'],[4,11,'c'],[11,10,'c'],[12,10,'c'],[11,11,'c'],[12,11,'c']];
  const TEARS  = [[4,10,'u'],[11,10,'u']];
  const SCARF  = [[4,12,'r'],[5,12,'r'],[6,12,'r'],[7,12,'r'],[8,12,'r'],[9,12,'r'],[10,12,'r'],[11,12,'r'],[11,13,'r']];
  const CROWN  = [[5,2,'y'],[7,2,'y'],[8,2,'y'],[10,2,'y'],[5,3,'y'],[6,3,'y'],[7,3,'y'],[8,3,'y'],[9,3,'y'],[10,3,'y']];

  const PATTERNS = {
    heart: ['.x.x.', 'xxxxx', 'xxxxx', '.xxx.', '..x..'],
    plus:  ['.x.', 'xxx', '.x.'],
    spark: ['..x..', '..x..', 'xxxxx', '..x..', '..x..'],
    apple: ['...g..', '.rrrr.', 'rrwrrr', 'rrrrrr', '.rrrr.', '..rr..'],
    bang:  ['.xxx.', '.xxx.', '..x..', '.....', '..x..']
  };

  const spriteCache = new Map();
  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  function getSprite(key, stage, mood, blink) {
    const ck = key + '|' + (stage >= 3 ? 3 : (stage >= 2 ? 2 : 1)) + '|' + mood + '|' + (blink ? 1 : 0);
    if (spriteCache.has(ck)) return spriteCache.get(ck);
    const sp = SPECIES_DATA[key] || SPECIES_DATA.leopardo;
    const g = [];
    for (let y = 0; y < 16; y++) g.push(new Array(16).fill('.'));
    EARS[sp.ear].forEach((row, y) => { for (let x = 0; x < 16; x++) g[y][x] = row[x]; });
    BASE.forEach((row, i) => { for (let x = 0; x < 16; x++) g[i + 4][x] = row[x]; });

    const putBody = (arr) => arr.forEach(([x, y, c]) => { if (g[y][x] === 'b' || g[y][x] === 'l') g[y][x] = c; });
    const putFace = (arr) => arr.forEach(([x, y, c]) => { if (g[y][x] !== 'o' && g[y][x] !== '.') g[y][x] = c; });
    const putAny = (arr) => arr.forEach(([x, y, c]) => { g[y][x] = c; });

    putBody(sp.marks || []);

    let eyes = EYES_OPEN, mouth = MOUTH_NORMAL, brows = [], cheeks = CHEEKS, tears = [];
    if (mood === 'happy') { eyes = EYES_HAPPY; mouth = MOUTH_HAPPY; }
    else if (mood === 'sad') { mouth = MOUTH_SAD; brows = BROWS_SAD; cheeks = []; tears = TEARS; }
    else if (mood === 'angry') { mouth = MOUTH_ANGRY; brows = BROWS_ANGRY; }
    else if (blink) { eyes = EYES_BLINK; }
    if (sp.beak) { mouth = BEAK; cheeks = []; }

    putFace(cheeks);
    putFace(eyes);
    putFace(brows);
    putFace(mouth);
    putFace(tears);
    if (stage >= 2) putFace(SCARF);
    if (stage >= 3) putAny(CROWN);

    const pal = {
      o: sp.line || '#3b2418', b: sp.body, s: sp.sec, l: sp.belly,
      k: sp.dark ? '#f4efe6' : '#2a1810', w: sp.dark ? '#15100d' : '#fffdf5', m: '#2a1810',
      c: sp.cheek, r: '#e0505a', y: '#f6c344', u: '#7cc4f0', a: '#e08a2a'
    };
    const c = makeCanvas(16, 16);
    const ctx = c.getContext('2d');
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const ch = g[y][x];
        if (ch !== '.' && pal[ch]) { ctx.fillStyle = pal[ch]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    spriteCache.set(ck, c);
    return c;
  }

  /* ---------- ESCENA ESTATICA (habitacion) ---------- */
  function px(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
  function ell(g, cx, cy, rx, ry, c) {
    g.fillStyle = c;
    for (let dy = -ry; dy <= ry; dy++) {
      const t = ry ? dy / ry : 0;
      const hw = Math.round(rx * Math.sqrt(1 - t * t));
      g.fillRect(cx - hw, cy + dy, hw * 2, 1);
    }
  }
  function drawSprite(g, pattern, x, y, colors) {
    pattern.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== '.') { g.fillStyle = colors[ch] || colors.x; g.fillRect(x + i, y + j, 1, 1); }
      }
    });
  }

  const BIOME_VIEW = {
    amazonia: { type: 'hills', sky: '#a9d3a8', far: '#6fa56f', near: '#3f7a4f', sun: '#fff2b8' },
    andina:   { type: 'peaks', sky: '#bcd0e2', far: '#8fa3b8', near: '#6d8299', sun: '#fff7d6' },
    caribe:   { type: 'sea',   sky: '#a8dcea', far: '#4fb3c9', near: '#e8d28a', sun: '#fff2b8' },
    pacifica: { type: 'hills', sky: '#a9d4c4', far: '#4f9a86', near: '#2f7a6a', sun: '#f4f1c8' },
    llanos:   { type: 'hills', sky: '#f2cf9a', far: '#c9a24a', near: '#8f9a3a', sun: '#fff0c0' }
  };

  function landscape(g, x, y, w, h, biome) {
    const v = BIOME_VIEW[biome] || BIOME_VIEW.amazonia;
    px(g, x, y, w, h, v.sky);
    px(g, x + w - 9, y + 3, 4, 4, v.sun);
    if (v.type === 'peaks') {
      for (let i = 0; i < w; i++) {
        const hh = 5 + (8 - Math.abs((i % 16) - 8));
        px(g, x + i, y + h - hh, 1, hh, v.far);
        if (hh > 11) px(g, x + i, y + h - hh, 1, 2, '#f4f7fa');
      }
      for (let i = 0; i < w; i++) px(g, x + i, y + h - 3 - Math.round(Math.sin(i / 3) * 1), 1, 4, v.near);
    } else if (v.type === 'sea') {
      px(g, x, y + Math.round(h * 0.55), w, h - Math.round(h * 0.55), v.far);
      for (let i = 2; i < w - 3; i += 7) px(g, x + i, y + Math.round(h * 0.65) + (i % 3) * 2, 3, 1, '#d6f1f7');
      px(g, x, y + h - 3, w, 3, v.near);
    } else {
      for (let i = 0; i < w; i++) {
        const hh = 6 + Math.round(Math.sin(i / 5) * 3 + Math.sin(i / 2.7) * 1.2);
        px(g, x + i, y + h - hh, 1, hh, v.far);
      }
      for (let i = 0; i < w; i++) {
        const hh = 3 + Math.round(Math.sin((i + 4) / 4) * 2);
        px(g, x + i, y + h - hh, 1, hh, v.near);
      }
    }
  }

  function buildScene(biome) {
    const c = makeCanvas(W, H);
    const g = c.getContext('2d');

    // pared
    px(g, 0, 0, W, WALL_Y, '#d6cab4');
    px(g, 0, 0, W, 6, '#cdbfa6');
    for (let i = 0; i < 46; i++) px(g, (i * 37) % W, ((i * 53) % 58) + 6, 1, 1, '#cbbda5');
    px(g, 0, WALL_Y - 4, W, 4, '#a77b4a');
    px(g, 0, WALL_Y - 4, W, 1, '#c49a62');

    // piso de madera
    px(g, 0, WALL_Y, W, H - WALL_Y, '#b9803f');
    for (let y = WALL_Y, row = 0; y < H; y += 6, row++) {
      px(g, 0, y, W, 1, '#8f5f2b');
      px(g, 0, y + 1, W, 1, '#c68d4a');
      const off = (row % 2) * 16;
      for (let x = off; x < W; x += 32) px(g, x, y, 1, 6, '#9c6a32');
    }

    // alfombra
    ell(g, 64, 92, 40, 9, '#e0b070');
    ell(g, 64, 92, 37, 7, '#a8553f');
    ell(g, 64, 92, 28, 4, '#b8634b');

    // chimenea de ladrillo
    px(g, 2, 40, 28, 32, '#b0603f');
    for (let y = 40, r = 0; y < 72; y += 4, r++) {
      px(g, 2, y, 28, 1, '#8b4a32');
      for (let x = 2 + (r % 2) * 4; x < 30; x += 8) px(g, x, y, 1, 4, '#8b4a32');
    }
    px(g, 8, 48, 16, 24, '#2a1410');
    px(g, 8, 48, 16, 2, '#1a0c09');
    px(g, 7, 48, 1, 24, '#6f3a28');
    px(g, 24, 48, 1, 24, '#6f3a28');
    px(g, 0, 36, 33, 4, '#7a4a2a');
    px(g, 0, 36, 33, 1, '#a06a3c');
    px(g, 0, 70, 33, 3, '#8d8478');
    px(g, 0, 70, 33, 1, '#b3aa9c');
    px(g, 10, 66, 12, 3, '#4a2c16');
    px(g, 12, 64, 8, 2, '#5e3a1e');

    // cuadro sobre la chimenea
    px(g, 4, 10, 20, 24, '#8a5a2b');
    px(g, 5, 11, 18, 22, '#c98f4a');
    px(g, 6, 12, 16, 20, '#8a5a2b');
    landscape(g, 7, 13, 14, 18, biome);

    // planta en la repisa
    px(g, 25, 31, 6, 5, '#d98a2b');
    px(g, 25, 31, 6, 1, '#f0a949');
    px(g, 26, 24, 1, 7, '#3f7a3f');
    px(g, 28, 22, 1, 9, '#4f9a4f');
    px(g, 30, 25, 1, 6, '#3f7a3f');
    px(g, 25, 23, 2, 2, '#4f9a4f');
    px(g, 28, 20, 2, 3, '#5fb05f');
    px(g, 30, 24, 2, 2, '#4f9a4f');

    // ventana central
    px(g, 46, 14, 36, 30, '#8a5a2b');
    px(g, 47, 15, 34, 28, '#c98f4a');
    px(g, 49, 17, 30, 24, '#8a5a2b');
    landscape(g, 50, 18, 28, 22, biome);
    px(g, 63, 18, 2, 22, '#8a5a2b');
    px(g, 50, 28, 28, 2, '#8a5a2b');
    px(g, 44, 44, 40, 3, '#a06a3c');
    px(g, 44, 44, 40, 1, '#c98f4a');

    // librero
    px(g, 92, 18, 36, 54, '#6e4223');
    let seed = 7;
    const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    const bookColors = ['#c0553a', '#e0a23a', '#4f7a9a', '#5a8f5a', '#8a5a9a', '#d9c39a', '#a8483a', '#3a5a7a'];
    [18, 32, 46].forEach((top) => {
      px(g, 93, top + 1, 34, 13, '#3d2415');
      let x = 94;
      while (x < 126) {
        const bw = 3 + Math.floor(rnd() * 2);
        const bh = 8 + Math.floor(rnd() * 4);
        const col = bookColors[Math.floor(rnd() * bookColors.length)];
        px(g, x, top + 14 - bh, Math.min(bw, 126 - x), bh, col);
        px(g, x, top + 14 - bh, 1, bh, '#00000033');
        x += bw + (rnd() < 0.2 ? 1 : 0);
      }
      px(g, 92, top + 14, 36, 3, '#5e3720');
      px(g, 92, top + 14, 36, 1, '#8a5530');
    });
    px(g, 92, 18, 36, 1, '#8a5530');
    px(g, 93, 61, 17, 11, '#5e3720');
    px(g, 111, 61, 16, 11, '#5e3720');
    px(g, 109, 65, 2, 3, '#d9b36a');
    px(g, 92, 60, 36, 1, '#8a5530');

    // planta con flor sobre el librero
    px(g, 101, 10, 9, 8, '#d98a2b');
    px(g, 101, 10, 9, 1, '#f0a949');
    px(g, 102, 4, 1, 6, '#3f7a3f');
    px(g, 105, 2, 1, 8, '#4f9a4f');
    px(g, 108, 4, 1, 6, '#3f7a3f');
    px(g, 100, 3, 3, 2, '#4f9a4f');
    px(g, 108, 2, 3, 2, '#5fb05f');
    px(g, 104, 0, 3, 2, '#e0505a');
    px(g, 105, 0, 1, 1, '#f6c344');

    // bandeja con taza
    px(g, 98, 94, 16, 4, '#6e4223');
    px(g, 98, 94, 16, 1, '#8a5530');
    px(g, 103, 91, 6, 3, '#e8e4dc');
    px(g, 104, 90, 4, 1, '#c98f4a');

    return c;
  }

  /* ---------- ESTADO ---------- */
  function defaultState() {
    return {
      species: 'leopardo', rarityIndex: 0, stage: 1, hp: 100, hunger: 85, xp: 0, coins: 150,
      mood: 'normal', sound: true, tasks: []
    };
  }
  function loadState() {
    try {
      const raw = localStorage.getItem(STATE_KEY);
      if (raw) {
        const s = Object.assign(defaultState(), JSON.parse(raw));
        if (!Array.isArray(s.tasks)) s.tasks = [];
        return s;
      }
    } catch (e) {}
    return defaultState();
  }
  function saveState() {
    try { localStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  let state = loadState();
  let moodTimer = null;
  let audioCtx = null;

  const $ = (id) => document.getElementById(id);
  const canvas = $('scene');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  let sceneBiome = null;
  let sceneImg = null;

  /* ---------- AUDIO 8-BIT ---------- */
  function unlockAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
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

  /* ---------- MASCOTA EN ESCENA ---------- */
  const pet = {
    x: 64, dir: 1, target: 64, cb: null, mode: 'idle',
    eatT: 0, blinkT: 0, nextBlink: 2.5, nextWander: 4, t: 0, box: { x: 0, y: 0, w: 32, h: 32 }
  };
  let food = null;
  const particles = [];
  const zoneCooldown = {};

  const clampX = (x) => Math.max(26, Math.min(102, x));
  function spriteScale() { return state.stage >= 3 ? 3 : 2; }

  function goTo(x, cb) {
    if (pet.mode === 'eat') return;
    pet.target = clampX(x);
    pet.cb = cb || null;
    pet.mode = 'walk';
  }

  function burst(type, x, y, n, color) {
    for (let i = 0; i < n; i++) {
      particles.push({
        type, color, x: x + (Math.random() * 14 - 7), y: y + (Math.random() * 6 - 3),
        vx: Math.random() * 16 - 8, vy: -(12 + Math.random() * 14), life: 0.9 + Math.random() * 0.5
      });
    }
  }
  const petTop = () => pet.box.y;
  const petMid = () => pet.x;

  function dropFood() {
    if (food) { logMsg('Ya hay comida servida. Espera a que termine.'); return false; }
    food = { x: clampX(34 + Math.random() * 60), y: 50, ty: FLOOR_Y - 8, eaten: false };
    goTo(food.x, startEating);
    return true;
  }
  function startEating() {
    if (!food) return;
    pet.mode = 'eat';
    pet.eatT = 1.3;
    playTone('feed');
  }
  function finishEating() {
    food = null;
    state.hunger = Math.min(100, state.hunger + 25);
    burst('heart', petMid(), petTop(), 3);
    setTemporaryMood('happy', 2000);
    logMsg('Delicioso! Saciedad al ' + Math.round(state.hunger) + '% (+10 XP).');
    gainXP(10);
  }

  function update(dt) {
    pet.t += dt;
    pet.nextBlink -= dt;
    if (pet.nextBlink <= 0) { pet.blinkT = 0.16; pet.nextBlink = 2.5 + Math.random() * 3; }
    if (pet.blinkT > 0) pet.blinkT -= dt;

    if (food && food.y < food.ty) food.y = Math.min(food.ty, food.y + 130 * dt);

    if (pet.mode === 'walk') {
      const speed = 28;
      const dx = pet.target - pet.x;
      if (Math.abs(dx) <= speed * dt + 0.5) {
        pet.x = pet.target;
        pet.mode = 'idle';
        const cb = pet.cb;
        pet.cb = null;
        if (cb) cb();
      } else {
        pet.dir = dx > 0 ? 1 : -1;
        pet.x += pet.dir * speed * dt;
      }
    } else if (pet.mode === 'eat') {
      pet.eatT -= dt;
      if (Math.random() < dt * 8) burst('crumb', petMid(), pet.box.y + pet.box.h - 6, 1, '#d93b3b');
      if (pet.eatT <= 0) { pet.mode = 'idle'; finishEating(); }
    } else {
      pet.nextWander -= dt;
      if (pet.nextWander <= 0) {
        pet.nextWander = 4 + Math.random() * 5;
        if (!food && state.mood !== 'sad' && Math.random() < 0.7) goTo(30 + Math.random() * 68);
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += (p.type === 'crumb' ? 60 : 10) * dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
  }

  function drawFire(tick) {
    // brillo calido sobre la pared
    ctx.globalAlpha = 0.08 + (tick % 3) * 0.02;
    ell(ctx, 16, 60, 26, 16, '#ffb040');
    ctx.globalAlpha = 1;
    const base = 66;
    for (let i = 0; i < 8; i++) {
      const bell = Math.sin(((i + 0.5) / 8) * Math.PI);
      const noise = 0.55 + 0.45 * Math.abs(Math.sin(tick * 1.7 + i * 2.3));
      const h = Math.max(3, Math.round(4 + 13 * bell * noise));
      const x = 8 + i * 2;
      px(ctx, x, base - h, 2, h, '#dc5a1a');
      px(ctx, x, base - Math.round(h * 0.7), 2, Math.round(h * 0.7), '#f59e0b');
      px(ctx, x, base - Math.round(h * 0.4), 2, Math.round(h * 0.4), '#fde68a');
    }
    if (tick % 4 < 2) px(ctx, 12 + (tick % 7), 46 + (tick % 3), 1, 1, '#ffd27a');
  }

  function drawDust(tick) {
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 7; i++) {
      const x = (i * 41 + tick * (i % 2 ? 1 : 2)) % W;
      const y = 14 + ((i * 29 + Math.floor(tick / 3) * (i % 3)) % 54);
      px(ctx, x, y, 1, 1, '#b8a98e');
    }
    ctx.globalAlpha = 1;
  }

  function drawPet(now) {
    const s = spriteScale();
    const sw = 16 * s, sh = 16 * s;
    const secs = now / 1000;
    let offX = 0, offY = 0;
    const mood = state.mood;

    if (pet.mode === 'eat') offY = -(Math.floor(secs * 10) % 2);
    else if (pet.mode === 'walk') offY = -(Math.floor(secs * 8) % 2) * 2;
    else if (mood === 'happy') offY = -Math.round(Math.abs(Math.sin(secs * 8)) * 7);
    else if (mood === 'angry') offX = (Math.floor(secs * 14) % 2) ? -1 : 1;
    else if (mood === 'sad') offY = 2;
    else offY = -(Math.floor(secs * 2) % 2);

    const dx = Math.round(pet.x - sw / 2) + offX;
    const dy = Math.round(FLOOR_Y - sh) + offY;
    pet.box = { x: dx, y: dy, w: sw, h: sh };

    // aura segun fase
    if (state.stage >= 3) {
      ctx.globalAlpha = state.stage >= 4 ? 0.22 + 0.06 * Math.sin(secs * 3) : 0.12;
      ell(ctx, Math.round(pet.x), dy + Math.round(sh / 2), Math.round(sw * 0.72), Math.round(sh * 0.62), '#f5c842');
      ctx.globalAlpha = 1;
    }
    // sombra
    ctx.globalAlpha = 0.28;
    ell(ctx, Math.round(pet.x), FLOOR_Y + 1, Math.round(sw * 0.36), 2, '#2a1810');
    ctx.globalAlpha = 1;

    const blink = pet.blinkT > 0;
    const spr = getSprite(state.species, state.stage, mood, blink);
    ctx.save();
    if (pet.dir < 0) {
      ctx.translate(dx + sw, dy);
      ctx.scale(-1, 1);
      ctx.drawImage(spr, 0, 0, sw, sh);
    } else {
      ctx.drawImage(spr, dx, dy, sw, sh);
    }
    ctx.restore();

    // gema de rareza
    const gem = RARITY_GEM[state.rarityIndex] || RARITY_GEM[0];
    px(ctx, dx + sw - 1, dy - 1, 3, 3, '#2a1810');
    px(ctx, dx + sw, dy, 1, 1, gem);
    px(ctx, dx + sw + 1, dy + 1, 1, 1, gem);

    // chispas orbitando en fase 4
    if (state.stage >= 4) {
      for (let i = 0; i < 4; i++) {
        const a = secs * 1.6 + i * (Math.PI / 2);
        const sx = Math.round(pet.x + Math.cos(a) * sw * 0.7);
        const sy = Math.round(dy + sh / 2 + Math.sin(a) * sh * 0.55);
        px(ctx, sx, sy, 1, 1, '#fff3a0');
      }
    }
    // alerta de necesidad
    if (state.hp < 40 || state.hunger < 30) {
      const by = dy - 8 + (Math.floor(secs * 3) % 2);
      drawSprite(ctx, PATTERNS.bang, Math.round(pet.x) - 2, by, { x: '#e0505a' });
    }
  }

  function drawFood() {
    if (!food) return;
    drawSprite(ctx, PATTERNS.apple, Math.round(food.x) - 3, Math.round(food.y), { r: '#d93b3b', w: '#ffd0d0', g: '#3d9a3d', x: '#d93b3b' });
  }

  function drawParticles() {
    particles.forEach((p) => {
      const col = p.color || (p.type === 'heart' ? '#e0505a' : (p.type === 'plus' ? '#7bd88f' : '#f6c344'));
      if (p.type === 'crumb') { px(ctx, Math.round(p.x), Math.round(p.y), 1, 1, col); return; }
      const pat = PATTERNS[p.type] || PATTERNS.spark;
      drawSprite(ctx, pat, Math.round(p.x) - 2, Math.round(p.y), { x: col });
    });
  }

  let lastFrame = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (document.hidden) return;
    if (now - lastFrame < 66) return;
    const dt = Math.min(0.2, (now - lastFrame) / 1000);
    lastFrame = now;
    const sp = SPECIES_DATA[state.species] || SPECIES_DATA.leopardo;
    if (sceneBiome !== sp.biome) { sceneImg = buildScene(sp.biome); sceneBiome = sp.biome; }
    update(dt);
    const tick = Math.floor(now / 125);
    ctx.drawImage(sceneImg, 0, 0);
    drawFire(tick);
    drawDust(tick);
    drawFood();
    drawPet(now);
    drawParticles();
  }

  /* ---------- INTERFAZ ---------- */
  function setTemporaryMood(newMood, durationMs) {
    state.mood = newMood;
    if (moodTimer) clearTimeout(moodTimer);
    render();
    if (durationMs > 0) {
      moodTimer = setTimeout(() => { state.mood = computeBaseMood(); render(); }, durationMs);
    }
  }
  function computeBaseMood() {
    if (state.hp < 35 || state.hunger < 25) return 'sad';
    return 'normal';
  }

  function render() {
    const sp = SPECIES_DATA[state.species] || SPECIES_DATA.leopardo;
    const rarityName = RARITIES[state.rarityIndex] || 'MADERA';

    $('ui-coins').textContent = state.coins;
    $('ui-sound').textContent = state.sound ? String.fromCodePoint(0x1F50A) : String.fromCodePoint(0x1F507);
    $('ui-species').textContent = sp.name + ' ' + BULLET + ' ' + rarityName;
    $('ui-stage').textContent = STAGE_NAMES[state.stage - 1] || STAGE_NAMES[0];
    $('screen').className = 'stage-' + state.stage;
    $('ui-biome').textContent = sp.biomeLabel;

    const hp = Math.max(0, Math.min(100, Math.round(state.hp)));
    const fd = Math.max(0, Math.min(100, Math.round(state.hunger)));
    const xp = Math.max(0, Math.min(100, Math.round(state.xp)));
    const moodLabels = { normal: 'NORMAL', happy: 'FELIZ', sad: 'TRISTE', angry: 'ENOJADO' };
    $('hud-hp').textContent = 'HP:' + hp + '%';
    $('hud-mood').textContent = moodLabels[state.mood] || 'NORMAL';
    $('hud-fd').textContent = 'FD:' + fd + '%';

    const barHp = $('bar-hp');
    barHp.style.width = hp + '%';
    barHp.style.backgroundColor = hp < 35 ? '#d4584a' : (hp < 65 ? '#e8a33d' : '#86b86f');
    const barHunger = $('bar-hunger');
    barHunger.style.width = fd + '%';
    barHunger.style.backgroundColor = fd < 30 ? '#d4584a' : '#6aa7c9';
    $('bar-xp').style.width = xp + '%';
    $('num-hp').textContent = hp + '%';
    $('num-hunger').textContent = fd + '%';
    $('num-xp').textContent = xp + '%';
  }

  function logMsg(text) { $('ui-log').textContent = '> ' + text; }

  function gainXP(points) {
    state.xp += points;
    if (state.xp >= 100) {
      if (state.stage < 4) {
        state.stage += 1;
        state.xp = state.xp - 100;
        if (state.rarityIndex < RARITIES.length - 1) state.rarityIndex += 1;
        playTone('evo');
        burst('spark', petMid(), petTop(), 8);
        logMsg('EVOLUCION! Alcanzo ' + STAGE_NAMES[state.stage - 1] + ' y rango ' + RARITIES[state.rarityIndex] + '!');
      } else {
        state.xp = 100;
      }
    }
    saveState();
    render();
  }

  /* ---------- ACCIONES ---------- */
  $('btn-love').onclick = () => {
    playTone('love');
    state.coins += 5;
    setTemporaryMood('happy', 2200);
    burst('heart', petMid(), petTop(), 4);
    logMsg('Caricia enviada! Esta FELIZ (+15 XP, +5 monedas).');
    gainXP(15);
  };

  $('btn-train').onclick = () => {
    if (state.hunger < 15 || state.hp < 20) {
      playTone('angry');
      setTemporaryMood('angry', 2200);
      logMsg('Esta ENOJADO y cansado! Dale de comer o curalo primero.');
      return;
    }
    playTone('train');
    state.hunger = Math.max(0, state.hunger - 15);
    state.hp = Math.max(0, state.hp - 10);
    state.coins += 15;
    setTemporaryMood('angry', 1800);
    burst('spark', petMid(), petTop(), 4);
    logMsg('Entrenamiento intenso! +30 XP (-15% Saciedad, -10% Salud).');
    gainXP(30);
  };

  $('btn-feed').onclick = () => {
    if (dropFood()) logMsg('La comida cae al piso... tu Monster va por ella.');
  };

  $('btn-heal').onclick = () => {
    playTone('heal');
    state.hp = Math.min(100, state.hp + 30);
    setTemporaryMood('happy', 2000);
    burst('plus', petMid(), petTop(), 4);
    logMsg('Medicina aplicada! Salud al ' + Math.round(state.hp) + '%.');
    saveState();
    render();
  };

  $('ui-sound').onclick = () => {
    state.sound = !state.sound;
    if (state.sound) playTone('love');
    logMsg(state.sound ? 'Sonido 8-bit activado.' : 'Sonido silenciado.');
    saveState();
    render();
  };

  $('btn-reset').onclick = () => {
    const keepTasks = state.tasks;
    state = defaultState();
    state.tasks = keepTasks;
    saveState();
    playTone('click');
    logMsg('Mascota reiniciada a Fase 1. Tus tareas se conservan.');
    render();
    renderTasks();
  };

  /* ---------- TOQUES EN LA ESCENA ---------- */
  function zoneReady(name) {
    const now = Date.now();
    if (zoneCooldown[name] && now - zoneCooldown[name] < 2500) return false;
    zoneCooldown[name] = now;
    return true;
  }

  function petTap() {
    playTone('love');
    setTemporaryMood('happy', 1600);
    burst('heart', petMid(), petTop(), 3);
    logMsg('Tu Monster salta de alegria! (+5 XP)');
    gainXP(5);
  }

  const ZONES = [
    { name: 'plant',  x1: 98,  y1: 0,  x2: 114, y2: 18, run: () => goTo(98, () => {
        playTone('heal'); state.coins += 3; burst('plus', 104, 30, 3, '#7bd88f');
        logMsg('Riega la planta del librero (+3 monedas).'); saveState(); render(); }) },
    { name: 'shelf',  x1: 92,  y1: 18, x2: 128, y2: 72, run: () => goTo(88, () => {
        playTone('click'); setTemporaryMood('normal', 1500); burst('spark', 100, 40, 3);
        logMsg('Lee un libro del librero (+8 XP).'); gainXP(8); }) },
    { name: 'fire',   x1: 0,   y1: 34, x2: 34, y2: 74, run: () => goTo(44, () => {
        playTone('heal'); state.hp = Math.min(100, state.hp + 4); setTemporaryMood('happy', 1800);
        burst('spark', 20, 50, 3); logMsg('Se calienta junto a la chimenea (+4 salud).'); saveState(); render(); }) },
    { name: 'window', x1: 44,  y1: 12, x2: 84, y2: 48, run: () => goTo(64, () => {
        const sp = SPECIES_DATA[state.species] || SPECIES_DATA.leopardo;
        playTone('click'); logMsg('Mira por la ventana: ' + sp.biomeLabel + ' (+3 XP).'); gainXP(3); }) }
  ];

  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * (W / r.width);
    const y = (e.clientY - r.top) * (H / r.height);
    const b = pet.box;
    if (x >= b.x - 2 && x <= b.x + b.w + 2 && y >= b.y - 2 && y <= b.y + b.h + 2) { petTap(); return; }
    if (food || pet.mode === 'eat') { logMsg('Esta ocupado comiendo.'); return; }
    for (let i = 0; i < ZONES.length; i++) {
      const z = ZONES[i];
      if (x >= z.x1 && x <= z.x2 && y >= z.y1 && y <= z.y2) {
        if (zoneReady(z.name)) z.run();
        return;
      }
    }
  });

  /* ---------- MONSTERDEX ---------- */
  function buildDexItem(key, info, active) {
    const btn = document.createElement('button');
    btn.className = 'dex-item' + (active ? ' active' : '');
    const img = document.createElement('img');
    img.alt = info.name;
    img.src = getSprite(key, state.stage, 'normal', false).toDataURL();
    const n = document.createElement('span');
    n.className = 'dex-name';
    n.textContent = info.name;
    const b = document.createElement('span');
    b.className = 'dex-biome';
    b.textContent = info.biomeLabel;
    btn.appendChild(img);
    btn.appendChild(n);
    btn.appendChild(b);
    btn.onclick = () => {
      state.species = key;
      saveState();
      render();
      playTone('heal');
      logMsg('Especie cambiada a ' + info.name + '.');
      $('modal-dex').classList.remove('open');
    };
    return btn;
  }
  $('btn-dex').onclick = () => {
    playTone('love');
    const grid = $('dex-grid');
    grid.textContent = '';
    Object.keys(SPECIES_DATA).forEach((key) => {
      grid.appendChild(buildDexItem(key, SPECIES_DATA[key], state.species === key));
    });
    $('modal-dex').classList.add('open');
  };
  $('close-dex').onclick = () => $('modal-dex').classList.remove('open');

  /* ---------- TAREAS ---------- */
  function renderTasks() {
    const list = $('task-list');
    list.textContent = '';
    const pending = state.tasks.filter((t) => !t.done).length;
    $('task-count').textContent = state.tasks.length ? '(' + pending + ')' : '';
    if (!state.tasks.length) {
      const li = document.createElement('li');
      li.className = 'task-empty';
      li.textContent = 'Sin tareas. Agrega una aqui o pidele a tu mascota en el chat.';
      list.appendChild(li);
      return;
    }
    state.tasks.forEach((t) => {
      const li = document.createElement('li');
      li.className = 'task-item' + (t.done ? ' done' : '');
      const ok = document.createElement('button');
      ok.className = 'task-btn ok';
      ok.textContent = t.done ? '\u21A9' : '\u2713';
      ok.setAttribute('aria-label', t.done ? 'Reabrir tarea' : 'Completar tarea');
      ok.onclick = () => toggleTask(t.id);
      const tx = document.createElement('span');
      tx.className = 'task-text';
      tx.textContent = t.text;
      const del = document.createElement('button');
      del.className = 'task-btn del';
      del.textContent = '\u2715';
      del.setAttribute('aria-label', 'Borrar tarea');
      del.onclick = () => removeTask(t.id);
      li.appendChild(ok);
      li.appendChild(tx);
      li.appendChild(del);
      list.appendChild(li);
    });
  }
  function addTask(text) {
    const clean = String(text).trim().slice(0, 120);
    if (!clean) return null;
    const t = { id: Date.now() + '-' + Math.floor(Math.random() * 1000), text: clean, done: false };
    state.tasks.push(t);
    saveState();
    renderTasks();
    return t;
  }
  function toggleTask(id) {
    const t = state.tasks.find((x) => x.id === id);
    if (!t) return;
    t.done = !t.done;
    if (t.done) {
      playTone('heal');
      state.coins += 5;
      burst('spark', petMid(), petTop(), 3);
      logMsg('Tarea completada! +10 XP y +5 monedas.');
      gainXP(10);
    } else {
      saveState();
    }
    renderTasks();
    render();
  }
  function removeTask(id) {
    state.tasks = state.tasks.filter((x) => x.id !== id);
    saveState();
    renderTasks();
  }
  function submitTask() {
    const inp = $('task-input');
    if (addTask(inp.value)) { playTone('click'); }
    inp.value = '';
  }
  $('task-add').onclick = submitTask;
  $('task-input').addEventListener('keydown', (e) => { if (e.key === 'Enter') submitTask(); });

  /* ---------- CHAT IA ---------- */
  let chatHistory = [];
  let chatBusy = false;

  function getApiUrl() {
    try { return localStorage.getItem(API_URL_KEY) || ''; } catch (e) { return ''; }
  }
  function addMsg(role, text, extraClass) {
    const d = document.createElement('div');
    d.className = 'msg msg-' + role + (extraClass ? ' ' + extraClass : '');
    d.textContent = text;
    const log = $('chat-log');
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
    return d;
  }
  function petName() {
    const sp = SPECIES_DATA[state.species] || SPECIES_DATA.leopardo;
    return sp.name.charAt(0) + sp.name.slice(1).toLowerCase();
  }
  function taskLines() {
    if (!state.tasks.length) return 'ninguna';
    return state.tasks.map((t, i) => (i + 1) + '. ' + t.text + (t.done ? ' (hecha)' : '')).join('; ');
  }
  function buildSystemPrompt() {
    return 'Eres ' + petName() + ', una mascota virtual pixel art de la fauna colombiana. Estado: fase ' + state.stage +
      ', animo ' + state.mood + ', saciedad ' + Math.round(state.hunger) + '%. ' +
      'Hablas en espanol, con tono calido y breve (maximo 3 frases). Ayudas con las tareas del usuario: organizar, priorizar y dividir en pasos. ' +
      'Tareas actuales: ' + taskLines() + '. ' +
      'Si el usuario te pide agregar una tarea, termina tu respuesta con [[add: texto de la tarea]]. ' +
      'Si pide marcar una tarea como hecha, termina con [[done: numero]]. No uses otro formato especial ni Markdown.';
  }
  function applyTaskTags(text) {
    let out = String(text);
    out = out.replace(/\[\[add:\s*([^\]]+?)\s*\]\]/gi, (m, t) => { addTask(t); return ''; });
    out = out.replace(/\[\[done:\s*(\d+)\s*\]\]/gi, (m, n) => {
      const t = state.tasks[parseInt(n, 10) - 1];
      if (t && !t.done) toggleTask(t.id);
      return '';
    });
    return out.trim();
  }
  function localReply(text) {
    const t = text.trim();
    let m = t.match(/^(?:agrega|agregar|a\u00f1ade|a\u00f1adir|anade|tarea|nueva tarea)[:\s]+(.+)$/i);
    if (m) { addTask(m[1]); return 'Anotado: "' + m[1].trim() + '". Lo veras en la pestana Tareas.'; }
    m = t.match(/^(?:listo|hecho|termine|termin\u00e9)\s*(\d+)$/i);
    if (m) {
      const task = state.tasks[parseInt(m[1], 10) - 1];
      if (!task) return 'No encuentro la tarea ' + m[1] + '.';
      if (!task.done) toggleTask(task.id);
      return 'Muy bien! Marque la tarea ' + m[1] + ' como hecha.';
    }
    if (/(mis tareas|pendientes|lista)/i.test(t)) {
      return state.tasks.length ? 'Tus tareas: ' + taskLines() + '.' : 'No tienes tareas todavia. Escribe "agrega comprar pintura".';
    }
    return 'Aun no tengo cerebro de IA conectado. Mientras tanto guardo tareas: escribe "agrega comprar pintura", "mis tareas" o "listo 1". ' +
      'Para charlar de verdad, toca el engranaje y pega la URL de tu Worker.';
  }

  async function sendChat(text) {
    if (chatBusy) return;
    const msg = text.trim();
    if (!msg) return;
    addMsg('user', msg);
    $('chat-input').value = '';
    playTone('click');
    const url = getApiUrl();

    if (!url) {
      addMsg('pet', localReply(msg));
      return;
    }

    chatBusy = true;
    $('chat-send').disabled = true;
    chatHistory.push({ role: 'user', content: msg });
    const typing = addMsg('pet', '...', 'msg-typing');
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 25000);
    try {
      let msgs = chatHistory.slice(-10);
      while (msgs.length && msgs[0].role !== 'user') msgs.shift();
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ system: buildSystemPrompt(), messages: msgs }),
        signal: ctrl.signal
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.reply) throw new Error(data.error || ('HTTP ' + res.status));
      const clean = applyTaskTags(data.reply) || 'Listo!';
      typing.remove();
      addMsg('pet', clean);
      chatHistory.push({ role: 'assistant', content: clean });
      setTemporaryMood('happy', 1200);
      gainXP(2);
    } catch (err) {
      typing.remove();
      chatHistory.pop();
      const why = err && err.name === 'AbortError' ? 'tardo demasiado' : (err && err.message ? err.message : 'error desconocido');
      addMsg('pet', 'No pude conectar con el chat (' + why + '). Revisa la URL en el engranaje.');
    } finally {
      clearTimeout(timer);
      chatBusy = false;
      $('chat-send').disabled = false;
    }
  }

  function setTab(name) {
    document.querySelectorAll('.tab').forEach((b) => b.classList.toggle('active', b.getAttribute('data-tab') === name));
    $('tab-chat').hidden = name !== 'chat';
    $('tab-tasks').hidden = name !== 'tasks';
  }
  document.querySelectorAll('.tab').forEach((b) => { b.onclick = () => setTab(b.getAttribute('data-tab')); });

  $('btn-chat').onclick = () => {
    playTone('love');
    $('chat-title').textContent = String.fromCodePoint(0x1F4AC) + ' Chat con ' + petName();
    if (!$('chat-log').childElementCount) {
      addMsg('pet', getApiUrl()
        ? 'Hola! Soy ' + petName() + '. Cuentame que tienes pendiente y lo organizamos.'
        : 'Hola! Soy ' + petName() + '. Puedo guardar tus tareas. Para charlar con IA, toca el engranaje y conecta tu Worker.');
    }
    renderTasks();
    $('modal-chat').classList.add('open');
  };
  $('close-chat').onclick = () => $('modal-chat').classList.remove('open');
  $('chat-send').onclick = () => sendChat($('chat-input').value);
  $('chat-input').addEventListener('keydown', (e) => { if (e.key === 'Enter') sendChat($('chat-input').value); });

  $('chat-settings').onclick = () => {
    const box = $('chat-config');
    box.hidden = !box.hidden;
    if (!box.hidden) $('api-url').value = getApiUrl();
  };
  $('api-save').onclick = () => {
    const v = $('api-url').value.trim();
    if (v && !/^https:\/\//i.test(v)) { addMsg('pet', 'La URL debe empezar con https://'); return; }
    try {
      if (v) localStorage.setItem(API_URL_KEY, v); else localStorage.removeItem(API_URL_KEY);
    } catch (e) {}
    $('chat-config').hidden = true;
    addMsg('pet', v ? 'Conectado! Ahora si, hablemos.' : 'Chat IA desconectado. Sigo guardando tus tareas.');
  };

  /* ---------- DESGASTE NATURAL ---------- */
  setInterval(() => {
    state.hunger = Math.max(0, state.hunger - 2);
    if (state.hunger < 25) state.hp = Math.max(5, state.hp - 2);
    if (state.mood === 'normal' || state.mood === 'sad') state.mood = computeBaseMood();
    saveState();
    render();
  }, 20000);

  render();
  renderTasks();
  requestAnimationFrame(frame);
})();
