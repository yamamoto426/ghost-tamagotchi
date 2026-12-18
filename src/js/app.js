/* Monster-CO v6.0 - Evolucion individual, retos, nombres y cuartos tematicos */
(function () {
  'use strict';

  const MC = window.MC;
  const SPECIES = MC.SPECIES;
  const W = MC.W, H = MC.H, FLOOR_Y = MC.FLOOR_Y;
  const STATE_KEY = 'monster_co_v4_state';
  const BULLET = '\u2022';
  const MAX_NAME = 12;

  const PATTERNS = {
    heart: ['.x.x.', 'xxxxx', 'xxxxx', '.xxx.', '..x..'],
    plus:  ['.x.', 'xxx', '.x.'],
    spark: ['..x..', '..x..', 'xxxxx', '..x..', '..x..'],
    apple: ['...g..', '.rrrr.', 'rrwrrr', 'rrrrrr', '.rrrr.', '..rr..'],
    bang:  ['.xxx.', '.xxx.', '..x..', '.....', '..x..']
  };

  /* ---------- ESTADO (cada monster tiene su propio progreso) ---------- */
  function defaultState() {
    return { species: 'leopardo', coins: 150, hp: 100, hunger: 85, mood: 'normal', sound: true, monsters: {} };
  }
  function cleanMonster(m) {
    const o = { stage: 1, xp: 0, qp: 0, name: '' };
    if (m && typeof m === 'object') {
      o.stage = Math.max(1, Math.min(MC.MAX_STAGE, parseInt(m.stage, 10) || 1));
      o.xp = Math.max(0, Number(m.xp) || 0);
      o.qp = Math.max(0, parseInt(m.qp, 10) || 0);
      o.name = typeof m.name === 'string' ? m.name.slice(0, MAX_NAME) : '';
    }
    if (o.stage < MC.MAX_STAGE) o.xp = Math.min(o.xp, MC.NEED[o.stage - 1]);
    else { o.xp = 0; o.qp = 0; }
    return o;
  }
  function loadState() {
    let s = defaultState();
    try {
      const raw = localStorage.getItem(STATE_KEY);
      if (raw) {
        const old = JSON.parse(raw);
        s = Object.assign(s, old);
        if (!old.monsters && old.stage) {
          // Migracion desde v4/v5: el progreso global pasa a la especie activa
          s.monsters = {};
          s.monsters[old.species || 'leopardo'] = { stage: Math.min(old.stage, 4), xp: 0, qp: 0, name: '' };
        }
      }
    } catch (e) {}
    if (!SPECIES[s.species]) s.species = 'leopardo';
    const cleaned = {};
    Object.keys(SPECIES).forEach((k) => { if (s.monsters && s.monsters[k]) cleaned[k] = cleanMonster(s.monsters[k]); });
    s.monsters = cleaned;
    ['tasks', 'rarityIndex', 'stage', 'xp'].forEach((k) => { delete s[k]; });
    return s;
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

  const SP = () => SPECIES[state.species];
  function mon(key) {
    const k = key || state.species;
    if (!state.monsters[k]) state.monsters[k] = cleanMonster(null);
    return state.monsters[k];
  }
  const M = () => mon();
  const petName = (key) => { const k = key || state.species; return mon(k).name || SPECIES[k].label; };
  const needFor = (m) => MC.NEED[Math.min(m.stage, 4) - 1];
  const curQuest = (m, sp) => (m.stage < MC.MAX_STAGE ? sp.evo.quests[m.stage - 1] : null);
  const questDone = (m, sp) => { const q = curQuest(m, sp); return !q || m.qp >= q[1]; };
  function questText(q) {
    return MC.ACT_TEXT[q[0]] + ' ' + q[1] + (q[1] === 1 ? ' vez' : ' veces');
  }
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  let sceneRoom = null;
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
      evo:   { type: 'square',   f1: 330, f2: 990, dur: 0.60 },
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

  /* ---------- DIBUJO AUXILIAR ---------- */
  const px = MC.px, ell = MC.ell;
  function drawPattern(pattern, x, y, colors) {
    pattern.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== '.') { ctx.fillStyle = colors[ch] || colors.x; ctx.fillRect(x + i, y + j, 1, 1); }
      }
    });
  }

  /* ---------- MASCOTA EN ESCENA ---------- */
  const pet = {
    x: 64, dir: 1, target: 64, cb: null, mode: 'idle',
    eatT: 0, blinkT: 0, nextBlink: 2.5, nextWander: 4, box: { x: 0, y: 0, w: 32, h: 32 }
  };
  let food = null;
  let evo = null;            // evolucion en curso
  const particles = [];
  const zoneCooldown = {};
  let sayTimer = null;

  const clampX = (x) => Math.max(34, Math.min(96, x));
  function spriteInfo() {
    const st = M().stage;
    if (st >= 5) return { size: 32, scale: 2 };
    return { size: 16, scale: st >= 3 ? 3 : 2 };
  }
  const busy = () => !!evo;

  function say(text, ms) {
    const el = $('ui-say');
    el.textContent = '';
    const b = document.createElement('b');
    b.textContent = petName() + ': ';
    el.appendChild(b);
    el.appendChild(document.createTextNode(text));
    el.classList.add('show');
    if (sayTimer) clearTimeout(sayTimer);
    sayTimer = setTimeout(() => el.classList.remove('show'), ms || 5200);
  }

  function goTo(x, cb) {
    if (pet.mode === 'eat' || evo) return;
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
    food = { x: clampX(36 + Math.random() * 56), y: 50, ty: FLOOR_Y - 8 };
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
    logMsg('Delicioso! Saciedad al ' + Math.round(state.hunger) + '%.');
    act('feed');
  }

  /* ---------- EVOLUCION: lenta, con retos y mensajes ---------- */
  const PROGRESS_LINES = [
    (sp) => 'Siento que mis ' + sp.evo.part + ' se hacen más fuertes...',
    () => '¡Voy por la mitad! Algo está cambiando dentro de mí.',
    () => '¡Ya casi! Mi cuerpo empieza a brillar.'
  ];

  function act(name) {
    const m = M(), sp = SP();
    if (m.stage < MC.MAX_STAGE) {
      let gain = MC.XP_BASE[name] || 0;
      const focus = sp.evo.focus === name;
      if (focus) gain *= 2;
      const need = needFor(m);
      const before = m.xp / need;
      m.xp = Math.min(need, m.xp + gain);
      const q = curQuest(m, sp);
      let justDone = false;
      if (q && q[0] === name && m.qp < q[1]) { m.qp++; justDone = m.qp >= q[1]; }
      const full = m.xp >= need;
      const after = m.xp / need;
      if (full && questDone(m, sp)) {
        startEvolution();
      } else if (justDone) {
        say(full ? '¡Reto cumplido!' : '¡Reto cumplido! Ahora solo me falta reunir más energía.');
      } else if (full && before < 1) {
        say('¡Tengo toda la energía! Pero me falta mi reto: ' + questText(q) + '.');
      } else {
        const marks = [0.25, 0.5, 0.75];
        for (let i = marks.length - 1; i >= 0; i--) {
          if (before < marks[i] && after >= marks[i]) { say(PROGRESS_LINES[i](sp)); break; }
        }
      }
      if (focus && Math.random() < 0.25 && !full) logMsg('A ' + petName() + ' le encanta ' + MC.FOCUS_TEXT[name] + ': XP doble.');
    }
    saveState();
    render();
  }

  function startEvolution() {
    if (evo) return;
    evo = { t: 0, applied: false };
    playTone('evo');
    say('¡Siento una energía enorme! ¡Voy a evolucionar!', 3200);
    logMsg(petName() + ' está evolucionando...');
  }
  function applyEvolution() {
    const m = M(), sp = SP();
    m.stage = Math.min(MC.MAX_STAGE, m.stage + 1);
    m.xp = 0;
    m.qp = 0;
    playTone('evo');
    burst('spark', petMid(), petTop() + 10, 10);
    const nm = sp.evo.names[m.stage - 1];
    if (m.stage >= MC.MAX_STAGE) {
      say('¡Alcancé mi forma dorada: ' + nm + '! ¡Gracias por cuidarme!', 8000);
      logMsg('FORMA GOLDEN alcanzada: ' + nm + '!');
    } else {
      say('¡Ahora soy ' + nm + '! Mi próximo reto: ' + questText(curQuest(m, sp)) + '.', 7500);
      logMsg('EVOLUCION! ' + petName() + ' es ahora ' + nm + '.');
    }
    saveState();
    render();
  }

  function update(dt) {
    pet.nextBlink -= dt;
    if (pet.nextBlink <= 0) { pet.blinkT = 0.16; pet.nextBlink = 2.5 + Math.random() * 3; }
    if (pet.blinkT > 0) pet.blinkT -= dt;

    if (evo) {
      evo.t += dt;
      if (!evo.applied && evo.t >= 1.8) { evo.applied = true; applyEvolution(); }
      if (evo.t >= 2.8) evo = null;
    }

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
    } else if (!evo) {
      pet.nextWander -= dt;
      if (pet.nextWander <= 0) {
        pet.nextWander = 4 + Math.random() * 5;
        if (!food && state.mood !== 'sad' && Math.random() < 0.7) goTo(36 + Math.random() * 56);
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
    ctx.globalAlpha = 0.5;
    for (let i = 0; i < 7; i++) {
      const x = (i * 41 + tick * (i % 2 ? 1 : 2)) % W;
      const y = 14 + ((i * 29 + Math.floor(tick / 3) * (i % 3)) % 54);
      px(ctx, x, y, 1, 1, '#ffffff');
    }
    ctx.globalAlpha = 1;
  }

  function drawPet(now) {
    const m = M();
    const info = spriteInfo();
    const sw = info.size * info.scale, sh = sw;
    const secs = now / 1000;
    let offX = 0, offY = 0;
    const mood = evo ? 'normal' : state.mood;

    if (evo) offY = -(Math.floor(secs * 10) % 2);
    else if (pet.mode === 'eat') offY = -(Math.floor(secs * 10) % 2);
    else if (pet.mode === 'walk') offY = -(Math.floor(secs * 8) % 2) * 2;
    else if (mood === 'happy') offY = -Math.round(Math.abs(Math.sin(secs * 8)) * 7);
    else if (mood === 'angry') offX = (Math.floor(secs * 14) % 2) ? -1 : 1;
    else if (mood === 'sad') offY = 2;
    else offY = -(Math.floor(secs * 2) % 2);

    const dx = Math.round(pet.x - sw / 2) + offX;
    const dy = Math.round(FLOOR_Y - sh) + offY;
    pet.box = { x: dx, y: dy, w: sw, h: sh };

    if (m.stage >= 3) {
      ctx.globalAlpha = m.stage >= 5 ? 0.26 + 0.07 * Math.sin(secs * 3) : (m.stage >= 4 ? 0.2 : 0.12);
      ell(ctx, Math.round(pet.x), dy + Math.round(sh / 2), Math.round(sw * 0.72), Math.round(sh * 0.62), '#f5c842');
      ctx.globalAlpha = 1;
    }
    ctx.globalAlpha = 0.28;
    ell(ctx, Math.round(pet.x), FLOOR_Y + 1, Math.round(sw * 0.36), 2, '#2a1810');
    ctx.globalAlpha = 1;

    // parpadeo blanco mientras evoluciona
    const white = !!evo && evo.t < 1.8 && (Math.floor(evo.t * 8) % 2 === 1);
    const stageShown = m.stage;
    const spr = MC.getSprite(state.species, stageShown, mood, pet.blinkT > 0 && !evo, white);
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
    const gem = MC.RARITY_GEM[m.stage - 1] || MC.RARITY_GEM[0];
    px(ctx, dx + sw - 1, dy - 1, 3, 3, '#2a1810');
    px(ctx, dx + sw, dy, 1, 1, gem);
    px(ctx, dx + sw + 1, dy + 1, 1, 1, gem);

    // chispas orbitando en fases 4 y 5
    if (m.stage >= 4) {
      const n = m.stage >= 5 ? 6 : 4;
      for (let i = 0; i < n; i++) {
        const a = secs * 1.6 + i * ((Math.PI * 2) / n);
        const sx = Math.round(pet.x + Math.cos(a) * sw * 0.7);
        const sy = Math.round(dy + sh / 2 + Math.sin(a) * sh * 0.55);
        px(ctx, sx, sy, 1, 1, '#fff3a0');
        if (m.stage >= 5) px(ctx, sx + 1, sy, 1, 1, '#f6c344');
      }
    }
    if (!evo && (state.hp < 40 || state.hunger < 30)) {
      const by = dy - 8 + (Math.floor(secs * 3) % 2);
      drawPattern(PATTERNS.bang, Math.round(pet.x) - 2, by, { x: '#e0505a' });
    }
  }

  function drawFood() {
    if (!food) return;
    drawPattern(PATTERNS.apple, Math.round(food.x) - 3, Math.round(food.y), { r: '#d93b3b', w: '#ffd0d0', g: '#3d9a3d', x: '#d93b3b' });
  }
  function drawParticles() {
    particles.forEach((p) => {
      const col = p.color || (p.type === 'heart' ? '#e0505a' : (p.type === 'plus' ? '#7bd88f' : '#f6c344'));
      if (p.type === 'crumb') { px(ctx, Math.round(p.x), Math.round(p.y), 1, 1, col); return; }
      drawPattern(PATTERNS[p.type] || PATTERNS.spark, Math.round(p.x) - 2, Math.round(p.y), { x: col });
    });
  }
  function drawFlash() {
    if (!evo || evo.t > 2.6) return;
    const a = evo.t < 1.8 ? Math.min(0.55, evo.t / 3.2) : Math.max(0, 0.7 - (evo.t - 1.8) * 0.9);
    ctx.globalAlpha = a;
    px(ctx, 0, 0, W, H, '#fff7d0');
    ctx.globalAlpha = 1;
  }

  let lastFrame = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (document.hidden) return;
    if (now - lastFrame < 66) return;
    const dt = Math.min(0.2, (now - lastFrame) / 1000);
    lastFrame = now;
    const room = SP().room;
    if (sceneRoom !== room) { sceneImg = MC.buildScene(room); sceneRoom = room; }
    update(dt);
    const tick = Math.floor(now / 125);
    ctx.drawImage(sceneImg, 0, 0);
    drawFire(tick);
    drawDust(tick);
    drawFood();
    drawPet(now);
    drawParticles();
    drawFlash();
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
    const sp = SP(), m = M();
    const maxed = m.stage >= MC.MAX_STAGE;
    $('ui-coins').textContent = state.coins;
    $('ui-sound').textContent = state.sound ? String.fromCodePoint(0x1F50A) : String.fromCodePoint(0x1F507);
    $('ui-name').textContent = petName();
    $('ui-species').textContent = sp.name + ' ' + BULLET + ' ' + MC.RARITIES[m.stage - 1];
    $('ui-stage').textContent = 'FASE ' + m.stage + '/' + MC.MAX_STAGE;
    $('ui-form').textContent = sp.evo.names[m.stage - 1];
    $('screen').className = 'stage-' + m.stage;
    $('ui-biome').textContent = sp.roomLabel;

    const hp = Math.max(0, Math.min(100, Math.round(state.hp)));
    const fd = Math.max(0, Math.min(100, Math.round(state.hunger)));
    const xpPct = maxed ? 100 : Math.max(0, Math.min(100, Math.round((m.xp / needFor(m)) * 100)));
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
    $('bar-xp').style.width = xpPct + '%';
    $('num-hp').textContent = hp + '%';
    $('num-hunger').textContent = fd + '%';
    $('num-xp').textContent = maxed ? 'MAX' : xpPct + '%';

    // reto de evolucion
    const q = curQuest(m, sp);
    if (q) {
      $('ui-quest-text').textContent = 'Reto: ' + cap(questText(q));
      $('ui-quest-count').textContent = Math.min(m.qp, q[1]) + '/' + q[1];
      $('bar-quest').style.width = Math.round((Math.min(m.qp, q[1]) / q[1]) * 100) + '%';
    } else {
      $('ui-quest-text').textContent = 'Forma GOLDEN: evolución completa';
      $('ui-quest-count').textContent = '\u2605';
      $('bar-quest').style.width = '100%';
    }
  }

  function logMsg(text) { $('ui-log').textContent = '> ' + text; }

  /* ---------- ACCIONES ---------- */
  $('btn-love').onclick = () => {
    if (busy()) return;
    playTone('love');
    state.coins += 5;
    setTemporaryMood('happy', 2200);
    burst('heart', petMid(), petTop(), 4);
    logMsg('Caricia enviada! (+5 monedas)');
    act('love');
  };

  $('btn-train').onclick = () => {
    if (busy()) return;
    if (state.hunger < 15 || state.hp < 20) {
      playTone('angry');
      setTemporaryMood('angry', 2200);
      logMsg('Esta cansado y enojado! Dale de comer o curalo primero.');
      return;
    }
    playTone('train');
    state.hunger = Math.max(0, state.hunger - 15);
    state.hp = Math.max(0, state.hp - 10);
    state.coins += 15;
    setTemporaryMood('angry', 1800);
    burst('spark', petMid(), petTop(), 4);
    logMsg('Entrenamiento intenso! (-15% Saciedad, -10% Salud)');
    act('train');
  };

  $('btn-feed').onclick = () => {
    if (busy()) return;
    if (dropFood()) logMsg('La comida cae al piso... ' + petName() + ' va por ella.');
  };

  $('btn-heal').onclick = () => {
    if (busy()) return;
    playTone('heal');
    state.hp = Math.min(100, state.hp + 30);
    setTemporaryMood('happy', 2000);
    burst('plus', petMid(), petTop(), 4);
    logMsg('Medicina aplicada! Salud al ' + Math.round(state.hp) + '%.');
    act('heal');
  };

  $('ui-sound').onclick = () => {
    state.sound = !state.sound;
    if (state.sound) playTone('love');
    logMsg(state.sound ? 'Sonido 8-bit activado.' : 'Sonido silenciado.');
    saveState();
    render();
  };

  $('btn-reset').onclick = () => {
    if (busy()) return;
    const nm = petName();
    if (!window.confirm('Reiniciar a ' + nm + ' a la Fase 1? Se pierde su evolución.')) return;
    const keepName = M().name;
    state.monsters[state.species] = cleanMonster({ name: keepName });
    saveState();
    playTone('click');
    logMsg(nm + ' volvió a la Fase 1.');
    render();
  };

  /* ---------- TOQUES EN LA ESCENA ---------- */
  function zoneReady(name) {
    const now = Date.now();
    if (zoneCooldown[name] && now - zoneCooldown[name] < 2500) return false;
    zoneCooldown[name] = now;
    return true;
  }
  function petTap() {
    if (busy()) { say('¡Shhh! Estoy evolucionando...', 1500); return; }
    playTone('love');
    setTemporaryMood('happy', 1600);
    burst('heart', petMid(), petTop(), 3);
    logMsg(petName() + ' salta de alegria!');
    act('pet');
  }

  const ZONES = [
    { name: 'plant',  x1: 98,  y1: 0,  x2: 114, y2: 18, run: () => goTo(98, () => {
        playTone('heal'); state.coins += 3; burst('plus', 104, 30, 3, '#7bd88f');
        logMsg('Riega la planta del librero (+3 monedas).'); act('plant'); }) },
    { name: 'shelf',  x1: 92,  y1: 18, x2: 128, y2: 72, run: () => goTo(88, () => {
        playTone('click'); setTemporaryMood('normal', 1500); burst('spark', 100, 40, 3);
        logMsg('Lee un libro del librero.'); act('shelf'); }) },
    { name: 'fire',   x1: 0,   y1: 34, x2: 34, y2: 74, run: () => goTo(44, () => {
        playTone('heal'); state.hp = Math.min(100, state.hp + 4); setTemporaryMood('happy', 1800);
        burst('spark', 20, 50, 3); logMsg('Se calienta junto a la chimenea (+4 salud).'); act('fire'); }) },
    { name: 'window', x1: 44,  y1: 12, x2: 84, y2: 48, run: () => goTo(64, () => {
        playTone('click'); logMsg('Mira por la ventana: ' + SP().roomLabel + '.'); act('window'); }) }
  ];

  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * (W / r.width);
    const y = (e.clientY - r.top) * (H / r.height);
    const b = pet.box;
    if (x >= b.x - 2 && x <= b.x + b.w + 2 && y >= b.y - 2 && y <= b.y + b.h + 2) { petTap(); return; }
    if (busy()) return;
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
  function buildDexItem(key, info) {
    const mm = mon(key);
    const btn = document.createElement('button');
    btn.className = 'dex-item' + (state.species === key ? ' active' : '') + (mm.stage >= MC.MAX_STAGE ? ' golden' : '');
    const img = document.createElement('img');
    img.alt = info.label;
    img.src = MC.getSprite(key, mm.stage, 'normal', false, false).toDataURL();
    const n = document.createElement('span');
    n.className = 'dex-name';
    n.textContent = petName(key);
    const f = document.createElement('span');
    f.className = 'dex-form';
    f.textContent = info.evo.names[mm.stage - 1];
    const b = document.createElement('span');
    b.className = 'dex-biome';
    b.textContent = 'Fase ' + mm.stage + '/' + MC.MAX_STAGE + ' ' + BULLET + ' ' + info.roomLabel;
    btn.appendChild(img);
    btn.appendChild(n);
    btn.appendChild(f);
    btn.appendChild(b);
    btn.onclick = () => {
      state.species = key;
      state.mood = computeBaseMood();
      food = null;
      pet.mode = 'idle';
      pet.cb = null;
      saveState();
      render();
      playTone('heal');
      logMsg('Ahora cuidas a ' + petName(key) + '.');
      $('modal-dex').classList.remove('open');
      const mm2 = M();
      const q = curQuest(mm2, info);
      say(q ? '¡Hola! Mi reto es: ' + questText(q) + '.' : '¡Hola! Ya alcancé mi forma dorada.', 5200);
    };
    return btn;
  }
  $('btn-dex').onclick = () => {
    if (busy()) { logMsg('Espera: tu mascota esta evolucionando.'); return; }
    playTone('love');
    const grid = $('dex-grid');
    grid.textContent = '';
    Object.keys(SPECIES).forEach((key) => grid.appendChild(buildDexItem(key, SPECIES[key])));
    $('modal-dex').classList.add('open');
  };
  $('close-dex').onclick = () => $('modal-dex').classList.remove('open');

  /* ---------- NOMBRE DE LA MASCOTA ---------- */
  function openNameModal() {
    $('name-input').value = M().name;
    $('name-input').placeholder = SP().label;
    $('name-for').textContent = SP().evo.names[M().stage - 1] + ' ' + BULLET + ' ' + SP().name;
    $('modal-name').classList.add('open');
    setTimeout(() => { try { $('name-input').focus(); } catch (e) {} }, 50);
  }
  function saveName() {
    const raw = $('name-input').value.replace(/\s+/g, ' ').trim().slice(0, MAX_NAME);
    M().name = raw;
    saveState();
    render();
    $('modal-name').classList.remove('open');
    playTone('love');
    logMsg(raw ? 'Ahora se llama ' + raw + '.' : 'Nombre restablecido: ' + SP().label + '.');
    if (raw) say('¡Me gusta mi nombre! Soy ' + raw + '.', 4000);
  }
  $('btn-name').onclick = openNameModal;
  $('ui-name').onclick = openNameModal;
  $('name-save').onclick = saveName;
  $('name-input').addEventListener('keydown', (e) => { if (e.key === 'Enter') saveName(); });
  $('close-name').onclick = () => $('modal-name').classList.remove('open');

  /* ---------- DESGASTE NATURAL ---------- */
  setInterval(() => {
    state.hunger = Math.max(0, state.hunger - 2);
    if (state.hunger < 25) state.hp = Math.max(5, state.hp - 2);
    if (state.mood === 'normal' || state.mood === 'sad') state.mood = computeBaseMood();
    saveState();
    render();
  }, 20000);

  render();
  // Saludo inicial con el reto actual
  setTimeout(() => {
    const m = M(), sp = SP();
    const q = curQuest(m, sp);
    say(q ? '¡Hola! Mi reto para evolucionar: ' + questText(q) + '.' : '¡Hola! Ya soy ' + sp.evo.names[m.stage - 1] + '.', 6000);
  }, 600);
  requestAnimationFrame(frame);
})();
