/* Monster-CO v6.0 - Evolucion individual, retos, nombres y cuartos tematicos */
(function () {
  'use strict';

  const MC = window.MC;
  const SPECIES = MC.SPECIES;
  const W = MC.W, H = MC.H, FLOOR_Y = MC.FLOOR_Y;
  // La v8 guarda en su propia clave para no tocar la partida de la version publicada.
  // Si aun no hay partida v8, se lee (solo lectura) la clave anterior y se migra.
  const STATE_KEY = 'monster_co_v8_state';
  const OLD_STATE_KEY = 'monster_co_v4_state';
  const BULLET = '\u2022';
  const MAX_NAME = 12;

  const PATTERNS = {
    heart: ['.x.x.', 'xxxxx', 'xxxxx', '.xxx.', '..x..'],
    plus:  ['.x.', 'xxx', '.x.'],
    spark: ['..x..', '..x..', 'xxxxx', '..x..', '..x..'],
    apple: ['...g..', '.rrrr.', 'rrwrrr', 'rrrrrr', '.rrrr.', '..rr..'],
    bang:  ['.xxx.', '.xxx.', '..x..', '.....', '..x..'],
    cake:  ['...y...', '..ccc..', '.ccccc.', 'rrrrrrr', 'ccccccc', '.ccccc.'],
    crown: ['x.x.x', 'xxxxx', 'xyxxx'],
    note:  ['..xxx', '..x..', '..x..', 'xxx..', 'xxx..'],
    zzz:   ['xxxx.', '..x..', '.x...', 'xxxx.']
  };

  /* ---------- ESTADO (cada monster tiene su propio progreso) ---------- */
  function defaultState() {
    return {
      species: 'leopardo', coins: 150, hp: 100, hunger: 85, mood: 'normal', sound: true, monsters: {},
      inv: { mango: 0, feast: 0 }, decor: {}, daily: null, best: {}, acc: {}, accDone: {},
      title: false, partyDone: false, master: false, gift: { last: 0 }
    };
  }
  function cleanMonster(m) {
    const o = { stage: 1, xp: 0, t: false, bt: 0, name: '', freed: false };
    if (m && typeof m === 'object') {
      o.stage = Math.max(1, Math.min(MC.MAX_STAGE, parseInt(m.stage, 10) || 1));
      o.xp = Math.max(0, Number(m.xp) || 0);
      o.t = !!m.t;
      o.bt = Math.max(0, parseInt(m.bt, 10) || 0);
      o.name = typeof m.name === 'string' ? m.name.slice(0, MAX_NAME) : '';
    }
    if (o.stage < MC.MAX_STAGE) o.xp = Math.min(o.xp, MC.NEED[o.stage - 1]);
    else { o.xp = 0; o.t = false; o.bt = 0; o.freed = !!(m && m.freed); }
    return o;
  }
  function loadState() {
    let s = defaultState();
    try {
      const raw = localStorage.getItem(STATE_KEY) || localStorage.getItem(OLD_STATE_KEY);
      if (raw) {
        const old = JSON.parse(raw);
        s = Object.assign(s, old);
        if (!old.monsters && old.stage) {
          // Migracion desde v4/v5: el progreso global pasa a la especie activa
          s.monsters = {};
          s.monsters[old.species || 'leopardo'] = { stage: Math.min(old.stage, 4), xp: 0, name: '' };
        }
      }
    } catch (e) {}
    if (!SPECIES[s.species]) s.species = 'leopardo';
    const cleaned = {};
    Object.keys(SPECIES).forEach((k) => { if (s.monsters && s.monsters[k]) cleaned[k] = cleanMonster(s.monsters[k]); });
    s.monsters = cleaned;
    ['tasks', 'rarityIndex', 'stage', 'xp'].forEach((k) => { delete s[k]; });
    const inv = s.inv && typeof s.inv === 'object' ? s.inv : {};
    s.inv = { mango: Math.max(0, parseInt(inv.mango, 10) || 0), feast: Math.max(0, parseInt(inv.feast, 10) || 0) };
    const dc = s.decor && typeof s.decor === 'object' ? s.decor : {};
    s.decor = {};
    Object.keys(MC.DECOR).concat(Object.keys(MC.EXCLUSIVE)).forEach((k) => { if (dc[k]) s.decor[k] = true; });
    s.title = !!s.title;
    s.partyDone = !!s.partyDone;
    s.master = !!s.master;
    s.gift = { last: Math.max(0, Number(s.gift && s.gift.last) || 0) };
    const bs = s.best && typeof s.best === 'object' ? s.best : {};
    s.best = {};
    Object.keys(SPECIES).forEach((k) => { s.best[k] = Math.max(0, parseInt(bs[k], 10) || 0); });
    const ac = s.acc && typeof s.acc === 'object' ? s.acc : {};
    s.acc = {};
    const ad = s.accDone && typeof s.accDone === 'object' ? s.accDone : {};
    s.accDone = {};
    Object.keys(SPECIES).forEach((k) => {
      s.acc[k] = {};
      SPECIES[k].acc.forEach((a) => { if (ac[k] && ac[k][a.id]) s.acc[k][a.id] = true; });
      if (ad[k]) s.accDone[k] = true;
    });
    delete s.fs;
    if (!s.daily || typeof s.daily !== 'object' || !Array.isArray(s.daily.m)) s.daily = null;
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
  const allFreed = () => MC.BASE_KEYS.every((k) => !!(state.monsters[k] && state.monsters[k].freed));
  function mon(key) {
    const k = key || state.species;
    if (!state.monsters[k]) state.monsters[k] = cleanMonster(null);
    return state.monsters[k];
  }
  const M = () => mon();
  const petName = (key) => { const k = key || state.species; return mon(k).name || SPECIES[k].label; };
  const needFor = (m) => MC.NEED[Math.min(m.stage, 4) - 1];
  const trialTarget = (m, sp) => (m.stage < MC.MAX_STAGE ? sp.evo.game.targets[m.stage - 1] : 0);
  function trialText(m, sp) {
    return 'supera ' + trialTarget(m, sp) + ' puntos en ' + sp.evo.game.name;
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
  let accFx = null;          // animacion de accesorio en curso
  let evo = null;            // evolucion en curso
  const particles = [];
  const zoneCooldown = {};
  let sayTimer = null;

  const clampX = (x) => (isFree() ? Math.max(22, Math.min(106, x)) : Math.max(34, Math.min(96, x)));
  function spriteInfo() {
    const st = M().stage;
    if (st >= 5) return { size: 32, scale: 2 };
    return { size: 16, scale: st >= 3 ? 3 : 2 };
  }
  let release = null;        // ceremonia de liberacion (fase 5)
  const busy = () => !!evo || !!release;
  const isFree = () => !!M().freed;

  let speech = null;         // lo que dice la mascota ahora
  let lastLog = '';          // ultimo aviso del sistema
  function renderMsg() {
    const el = $('ui-say');
    el.textContent = '';
    if (speech) {
      el.className = 'say-strip speech';
      const b = document.createElement('b');
      b.textContent = speech.name + ': ';
      el.appendChild(b);
      el.appendChild(document.createTextNode(speech.text));
    } else {
      el.className = 'say-strip log';
      el.textContent = lastLog ? '> ' + lastLog : '';
    }
  }
  function say(text, ms) {
    speech = { name: petName(), text };
    renderMsg();
    if (sayTimer) clearTimeout(sayTimer);
    sayTimer = setTimeout(() => { speech = null; renderMsg(); }, ms || 5200);
  }

  function goTo(x, cb) {
    if (pet.mode === 'eat' || pet.mode === 'acc' || evo) return;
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

  function dropFood(type) {
    if (food) { logMsg('Ya hay comida servida. Espera a que termine.'); return false; }
    if (pet.mode === 'acc') { logMsg('Espera a que termine de jugar.'); return false; }
    food = { x: clampX(36 + Math.random() * 56), y: 50, ty: FLOOR_Y - 8, type: type || 'apple' };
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
    const fd = MC.FOODS[(food && food.type) || 'apple'] || MC.FOODS.apple;
    food = null;
    state.hunger = Math.min(100, state.hunger + fd.hunger);
    if (fd.hp) state.hp = Math.min(100, state.hp + fd.hp);
    burst('heart', petMid(), petTop(), 3);
    setTemporaryMood('happy', 2000);
    logMsg(fd.name + ': saciedad al ' + Math.round(state.hunger) + '%.' + (fd.xpMul > 1 ? ' XP x' + fd.xpMul + '!' : ''));
    act('feed', fd.xpMul);
  }

  /* ---------- EVOLUCION: lenta, con retos y mensajes ---------- */
  const PROGRESS_LINES = [
    (sp) => 'Siento que mis ' + sp.evo.part + ' se hacen más fuertes...',
    () => '¡Voy por la mitad! Algo está cambiando dentro de mí.',
    () => '¡Ya casi! Mi cuerpo empieza a brillar.'
  ];

  function act(name, mul) {
    const m = M(), sp = SP();
    if (MC.dailyAdd) MC.dailyAdd(name);
    if (m.stage < MC.MAX_STAGE) {
      let gain = MC.XP_BASE[name] || 0;
      const focus = sp.evo.focus === name;
      if (focus) gain *= 2;
      gain *= (mul || 1);
      const need = needFor(m);
      const before = m.xp / need;
      m.xp = Math.min(need, m.xp + gain);
      const full = m.xp >= need;
      const after = m.xp / need;
      if (full && m.t) {
        startEvolution();
      } else if (full && before < 1) {
        say('¡Tengo toda la energía! Pero debo superar mi prueba: ' + trialText(m, sp) + '.');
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
    m.t = false;
    m.bt = 0;
    playTone('evo');
    burst('spark', petMid(), petTop() + 10, 10);
    const nm = sp.evo.names[m.stage - 1];
    if (m.stage >= MC.MAX_STAGE) {
      say('¡Alcancé mi forma dorada: ' + nm + '! Pronto volveré a mi hogar...', 6500);
      logMsg('FORMA GOLDEN alcanzada: ' + nm + '!');
      maybeRelease(7);
    } else {
      say('¡Ahora soy ' + nm + '! Mi próxima prueba: ' + trialText(m, sp) + '.', 7500);
      logMsg('EVOLUCION! ' + petName() + ' es ahora ' + nm + '.');
    }
    saveState();
    render();
  }

  function maybeRelease(delay) {
    const m = M();
    if (release || m.stage < MC.MAX_STAGE || m.freed) return;
    release = { phase: 'wait', t: -(delay || 4), key: state.species };
  }
  function updateRelease(dt) {
    release.t += dt;
    const sp = SPECIES[release.key];
    if (release.phase === 'wait' && release.t >= 0) {
      release.phase = 'walk';
      say('¡Llegó la hora! Voy a abrir la puerta de mi hogar...', 4500);
      goTo(50);
    } else if (release.phase === 'walk' && pet.mode !== 'walk' && release.t >= 0.3) {
      release.phase = 'open'; release.t = 0;
      playTone('heal');
      say('¡Gracias por cuidarme! Nunca te olvidaré.', 5000);
    } else if (release.phase === 'open' && release.t >= 2.2) {
      release.phase = 'out'; release.t = 0;
      burst('spark', 64, 70, 8);
    } else if (release.phase === 'out') {
      pet.x += (98 - pet.x) * Math.min(1, dt * 1.3);
      pet.dir = 1;
      if (release.t < 1.8) return;
      release.phase = 'done'; release.t = 0;
      finishRelease(sp);
    } else if (release.phase === 'done' && release.t >= 1.4) {
      release = null;
    }
  }
  function finishRelease(sp) {
    const m = mon(release.key);
    m.freed = true;
    state.coins += MC.FREE_BONUS;
    pet.x = 64; pet.mode = 'idle'; pet.cb = null;
    playTone('evo');
    burst('spark', 64, 60, 12);
    const all = allFreed();
    const legend = release.key === MC.LEGEND_KEY;
    if (all && !legend && !state.partyDone) {
      state.partyDone = true;
      state.title = true;
      state.coins += MC.TITLE_BONUS;
      setTimeout(() => { if (MC.endgame) MC.endgame.party(); }, 3600);
    }
    logMsg(petName(release.key) + ' ahora vive libre en ' + sp.roomLabel + '! (+' + MC.FREE_BONUS + ' monedas)');
    say(legend ? '¡Protegeré el tesoro de Colombia para siempre!' : (all ? '¡Todos somos libres gracias a ti, entrenador!' : '¡Soy libre! Ahora vivo en ' + sp.roomLabel + '. ¡Visítame cuando quieras!'), 8000);
    saveState();
    render();
  }

  function update(dt) {
    if (release) updateRelease(dt);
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
    } else if (pet.mode === 'acc') {
      accUpdate(dt);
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
    const free = isFree();
    const mood = evo ? 'normal' : (free ? (pet.mode === 'walk' ? 'normal' : 'happy') : state.mood);
    let alpha = 1;
    if (release && release.phase === 'out') alpha = Math.max(0, 1 - release.t / 1.7);
    if (release && release.phase === 'done') alpha = 0;

    if (evo) offY = -(Math.floor(secs * 10) % 2);
    else if (pet.mode === 'acc' && accFx) {
      const p = accFx.t, ar = accFx.a.arch;
      if (ar === 'ball') offY = -Math.round(Math.abs(Math.sin(p * 7)) * 6);
      else if (ar === 'post') offX = (Math.floor(p * 20) % 2) ? -2 : 2;
      else if (ar === 'bowl') offY = (Math.floor(p * 6) % 2) ? 1 : 0;
      else if (ar === 'toy') offY = -(Math.floor(p * 10) % 2) * 2;
      else if (ar === 'drum') offY = -Math.round(Math.abs(Math.sin(p * 9)) * 5);
      else if (ar === 'pillow') offY = 2;
      else if (ar === 'swing') { offX = Math.round(Math.sin(p * 5) * 6); offY = -22 - Math.round(Math.abs(Math.cos(p * 5)) * 2); }
      else if (ar === 'perch') offY = -29;
    }
    else if (pet.mode === 'eat') offY = -(Math.floor(secs * 10) % 2);
    else if (pet.mode === 'walk') offY = -(Math.floor(secs * 8) % 2) * 2;
    else if (free) offY = -(Math.floor(secs * 2) % 2);
    else if (mood === 'happy') offY = -Math.round(Math.abs(Math.sin(secs * 8)) * 7);
    else if (mood === 'angry') offX = (Math.floor(secs * 14) % 2) ? -1 : 1;
    else if (mood === 'sad') offY = 2;
    else offY = -(Math.floor(secs * 2) % 2);

    if (release && release.phase === 'out') offY -= Math.round(release.t * 5);
    const dx = Math.round(pet.x - sw / 2) + offX;
    const dy = Math.round(FLOOR_Y - sh) + offY;
    pet.box = { x: dx, y: dy, w: sw, h: sh };
    if (alpha < 0.05) return;

    if (m.stage >= 3 || state.decor.aura) {
      ctx.globalAlpha = (m.stage >= 5 ? 0.26 + 0.07 * Math.sin(secs * 3) : (m.stage >= 4 ? 0.2 : 0.12)) * alpha;
      ell(ctx, Math.round(pet.x), dy + Math.round(sh / 2), Math.round(sw * 0.72), Math.round(sh * 0.62), '#f5c842');
      ctx.globalAlpha = 1;
    }
    ctx.globalAlpha = 0.28 * alpha;
    ell(ctx, Math.round(pet.x), FLOOR_Y + 1, Math.round(sw * 0.36), 2, '#2a1810');
    ctx.globalAlpha = 1;

    // parpadeo blanco mientras evoluciona
    const white = !!evo && evo.t < 1.8 && (Math.floor(evo.t * 8) % 2 === 1);
    const stageShown = m.stage;
    const spr = MC.getSprite(state.species, stageShown, mood, (pet.blinkT > 0 && !evo) || (pet.mode === 'acc' && accFx && accFx.a.arch === 'pillow'), white);
    ctx.save();
    ctx.globalAlpha = alpha;
    if (pet.dir < 0) {
      ctx.translate(dx + sw, dy);
      ctx.scale(-1, 1);
      ctx.drawImage(spr, 0, 0, sw, sh);
    } else {
      ctx.drawImage(spr, dx, dy, sw, sh);
    }
    ctx.restore();
    ctx.globalAlpha = 1;

    if (state.decor.crown) drawPattern(PATTERNS.crown, Math.round(pet.x) - 2, dy - 2, { x: '#f6c344', y: '#e0505a' });

    // gema de rareza
    const gem = MC.RARITY_GEM[m.stage - 1] || MC.RARITY_GEM[0];
    px(ctx, dx + sw - 1, dy - 1, 3, 3, '#2a1810');
    px(ctx, dx + sw, dy, 1, 1, gem);
    px(ctx, dx + sw + 1, dy + 1, 1, 1, gem);

    // chispas orbitando en fases 4 y 5
    if (m.stage >= 4 || state.decor.aura) {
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
    const fx = Math.round(food.x) - 3, fy = Math.round(food.y);
    if (food.type === 'mango') drawPattern(PATTERNS.apple, fx, fy, { r: '#f6c344', w: '#fff3a0', g: '#3d9a3d', x: '#f6c344' });
    else if (food.type === 'feast') drawPattern(PATTERNS.cake, fx, fy, { c: '#f1c987', r: '#d4584a', y: '#f6c344', x: '#f1c987' });
    else drawPattern(PATTERNS.apple, fx, fy, { r: '#d93b3b', w: '#ffd0d0', g: '#3d9a3d', x: '#d93b3b' });
  }
  function drawLights(tick) {
    const cols = ['#e0505a', '#f6c344', '#6aa7c9', '#86b86f'];
    for (let x = 0; x < W; x++) { if (x > 94 && x < 118) continue; px(ctx, x, 3 + Math.round(Math.sin(x / 14) * 2), 1, 1, '#3a2e24'); }
    for (let x = 3; x < W; x += 8) {
      if (x > 94 && x < 118) continue;
      const y = 4 + Math.round(Math.sin(x / 14) * 2);
      const on = ((tick + (x >> 3)) % 4) !== 0;
      px(ctx, x, y, 2, 2, on ? cols[(x >> 3) % 4] : '#5a4a3a');
    }
  }
  function drawDoor() {
    if (!release || release.phase === 'wait' || release.phase === 'walk') return;
    let op = 1;
    if (release.phase === 'open') op = Math.min(1, release.t / 1.8);
    else if (release.phase === 'done') op = Math.max(0, 1 - release.t / 1.2);
    const x = 85, y = 32, w = 26, h = 58;
    const view = MC.ROOMS[SPECIES[release.key].room].view;
    px(ctx, x - 2, y - 2, w + 4, h + 2, '#5a3a1e');
    MC.landscape(ctx, x, y, w, h, view);
    ctx.globalAlpha = 0.3 * op;
    px(ctx, x, y, w, h, '#fff7d0');
    ell(ctx, x + 13, 93, Math.round(20 * op), 4, '#fff3a0');
    ctx.globalAlpha = 1;
    const lw = Math.max(3, Math.round(w * (1 - op * 0.85)));
    px(ctx, x, y, lw, h, '#8a5a2b');
    px(ctx, x, y, lw, 1, '#a8743c');
    if (lw > 8) { px(ctx, x + 3, y + 4, lw - 6, 16, '#74481f'); px(ctx, x + 3, y + 26, lw - 6, 26, '#74481f'); }
    px(ctx, x + lw - 3, y + Math.round(h / 2), 2, 2, '#f6c344');
  }
  function drawParticles() {
    particles.forEach((p) => {
      const col = p.color || (p.type === 'heart' ? '#e0505a' : (p.type === 'plus' ? '#7bd88f' : '#f6c344'));
      if (p.type === 'crumb') { px(ctx, Math.round(p.x), Math.round(p.y), 1, 1, col); return; }
      drawPattern(PATTERNS[p.type] || PATTERNS.spark, Math.round(p.x) - 2, Math.round(p.y), { x: col });
    });
  }
  function drawFlash() {
    let a = 0;
    if (evo && evo.t <= 2.6) a = evo.t < 1.8 ? Math.min(0.55, evo.t / 3.2) : Math.max(0, 0.7 - (evo.t - 1.8) * 0.9);
    if (release && release.phase === 'done') a = Math.max(a, 0.75 * Math.max(0, 1 - release.t / 1.4));
    if (a <= 0) return;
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
    const free = isFree();
    const skey = (free ? 'H:' : 'R:') + SP().room + '|' + (free ? '' : Object.keys(state.decor).sort().join(','));
    if (sceneRoom !== skey) {
      sceneImg = free ? MC.buildHabitat(SP().room) : MC.buildScene(SP().room, state.decor);
      sceneRoom = skey;
    }
    update(dt);
    const tick = Math.floor(now / 125);
    ctx.drawImage(sceneImg, 0, 0);
    if (!free) {
      drawFire(tick);
      drawDust(tick);
      if (state.decor.lights) drawLights(tick);
      drawDoor();
      drawAccessories(now);
    }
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
    const moodLabels = { normal: '\uD83D\uDE10', happy: '\uD83D\uDE04', sad: '\uD83D\uDE22', angry: '\uD83D\uDE20' };
    const moodNames = { normal: 'Normal', happy: 'Feliz', sad: 'Triste', angry: 'Enojado' };
    $('hud-hp').textContent = 'HP:' + hp + '%';
    $('hud-mood').textContent = moodLabels[state.mood] || moodLabels.normal;
    $('hud-mood').title = moodNames[state.mood] || 'Normal';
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

    // prueba de evolucion (minijuego propio del animal)
    const tg = trialTarget(m, sp);
    $('btn-trial').hidden = !tg || !!m.freed;
    if (tg) {
      $('ui-quest-text').textContent = 'Prueba: ' + sp.evo.game.name;
      $('ui-quest-count').textContent = Math.min(m.t ? tg : m.bt, tg) + '/' + tg;
      $('bar-quest').style.width = Math.round((Math.min(m.t ? tg : m.bt, tg) / tg) * 100) + '%';
      $('bar-quest').style.background = m.t ? '#86b86f' : '#c98af0';
    } else {
      $('ui-quest-text').textContent = 'Forma GOLDEN: evolución completa';
      $('ui-quest-count').textContent = '\u2605';
      $('bar-quest').style.width = '100%';
    }
    if (m.freed) {
      $('hud-hp').textContent = 'GOLDEN';
      $('hud-mood').textContent = '\uD83D\uDD4A\uFE0F';
      $('hud-mood').title = 'Libre';
      $('hud-fd').textContent = '\u2605';
      $('ui-biome').textContent = 'HÁBITAT ' + sp.roomLabel;
      $('ui-quest-text').textContent = 'Vive libre en su hábitat';
    }
    if (MC.dailyBadge) MC.dailyBadge();
    $('btn-reserve').hidden = !allFreed();
    $('ui-title-badge').hidden = !state.title;
    if (MC.endgameRefresh) MC.endgameRefresh();
    applyBackground();
  }

  function logMsg(text) { lastLog = text; if (!speech) renderMsg(); }



  /* ---------- PRUEBA DE EVOLUCION (minijuego propio) ---------- */
  function submitScore(score) {
    const m = M(), sp = SP();
    state.best[state.species] = Math.max(state.best[state.species] || 0, score);
    if (m.stage >= MC.MAX_STAGE || m.freed) { saveState(); render(); return { target: 0, passed: false, newly: false }; }
    m.bt = Math.max(m.bt || 0, score);
    const target = trialTarget(m, sp);
    let newly = false;
    if (!m.t && score >= target) {
      m.t = true;
      newly = true;
      const full = m.xp >= needFor(m);
      say(full ? '¡Superé la prueba!' : '¡Superé la prueba! Ahora solo me falta reunir más energía.', 5000);
      logMsg('Prueba superada: ' + score + ' puntos (meta ' + target + ').');
      if (full) startEvolution();
    }
    saveState();
    render();
    return { target, passed: m.t, newly };
  }

  /* ---------- ACCESORIOS COLECCIONABLES ---------- */
  const owned = (key) => SPECIES[key || state.species].acc.filter((a) => state.acc[key || state.species][a.id]);
  function useAccessory(a) {
    if (busy() || isFree() || pet.mode === 'acc') return;
    if (food || pet.mode === 'eat') { logMsg('Esta ocupado comiendo.'); return; }
    const x = MC.ACC_SLOT_X[a.slot];
    goTo(x, () => {
      accFx = { a, t: 0, dur: MC.ACC_FX[a.arch].dur, n: 0 };
      pet.mode = 'acc';
      pet.dir = 1;
      say(MC.ACC_FX[a.arch].say, 2800);
    });
  }
  function accUpdate(dt) {
    accFx.t += dt;
    accFx.n += dt;
    const ar = accFx.a.arch, px0 = petMid();
    if (accFx.n >= 0.18) {
      accFx.n = 0;
      if (ar === 'post') burst('crumb', px0 + 6, pet.box.y + pet.box.h - 10, 2, '#a8743c');
      else if (ar === 'bowl') burst('crumb', px0, pet.box.y + pet.box.h - 8, 2, '#7cc4f0');
      else if (ar === 'drum' || ar === 'perch') burst('note', px0 + 8, pet.box.y + 4, 1, '#f6c344');
      else if (ar === 'pillow') burst('zzz', px0 + 10, pet.box.y + 2, 1, '#8fc0e8');
      else if (ar === 'toy') burst('heart', px0, pet.box.y, 1);
      else burst('spark', px0, pet.box.y + 6, 1);
    }
    if (accFx.t >= accFx.dur) {
      const a = accFx.a;
      accFx = null;
      pet.mode = 'idle';
      state.coins += 2;
      setTemporaryMood('happy', 1500);
      logMsg(petName() + ' disfruta: ' + a.name + ' (+2 monedas).');
      act('acc');
    }
  }
  function drawAccessories(now) {
    owned().forEach((a) => {
      const active = accFx && accFx.a.id === a.id ? accFx.t : null;
      MC.drawAcc(ctx, a, active, now);
    });
  }
  function buyAccessory(key, id) {
    const a = SPECIES[key].acc.find((x) => x.id === id);
    if (!a || state.acc[key][id]) return { ok: false, why: 'tiene' };
    if (state.coins < a.price) return { ok: false, why: 'monedas', falta: a.price - state.coins };
    state.coins -= a.price;
    state.acc[key][id] = true;
    const done = SPECIES[key].acc.every((x) => state.acc[key][x.id]);
    let bonus = 0;
    if (done && !state.accDone[key]) { state.accDone[key] = true; bonus = 100; state.coins += bonus; }
    saveState();
    render();
    return { ok: true, a, bonus, done };
  }

  /* ---------- ACCIONES ---------- */
  function freeGuard() {
    if (!isFree()) return false;
    say('¡Ya soy libre! Cuida a otro monster desde el Monsterdex.', 3500);
    return true;
  }

  $('btn-love').onclick = () => {
    if (busy() || freeGuard()) return;
    playTone('love');
    state.coins += 5;
    setTemporaryMood('happy', 2200);
    burst('heart', petMid(), petTop(), 4);
    logMsg('Caricia enviada! (+5 monedas)');
    act('love');
  };

  $('btn-train').onclick = () => {
    if (busy() || freeGuard()) return;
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
    if (busy() || freeGuard()) return;
    if (dropFood()) logMsg('La comida cae al piso... ' + petName() + ' va por ella.');
  };

  $('btn-heal').onclick = () => {
    if (busy() || freeGuard()) return;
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
  const FREE_LINES = ['¡Soy libre y feliz!', '¡Gracias por todo, entrenador!', '¡Este es mi hogar!', '¡Cuida a los demás monsters!'];
  function petTap() {
    if (release) { say('¡Un momento! Ya casi me voy...', 1500); return; }
    if (busy()) { say('¡Shhh! Estoy evolucionando...', 1500); return; }
    if (isFree()) {
      playTone('love');
      burst('heart', petMid(), petTop(), 3);
      say(FREE_LINES[Math.floor(Math.random() * FREE_LINES.length)], 3000);
      return;
    }
    playTone('love');
    setTemporaryMood('happy', 1600);
    burst('heart', petMid(), petTop(), 3);
    logMsg(petName() + ' salta de alegria!');
    act('pet');
  }

  const ZONES = [
    { name: 'plant',  x1: 94,  y1: 0,  x2: 119, y2: 22, run: () => goTo(98, () => {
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
    if (busy() || isFree()) return;
    if (food || pet.mode === 'eat') { logMsg('Esta ocupado comiendo.'); return; }
    if (pet.mode === 'acc') return;
    const myAcc = owned();
    for (let i = 0; i < myAcc.length; i++) {
      const h = MC.accHit(myAcc[i]);
      if (x >= h.x1 && x <= h.x2 && y >= h.y1 && y <= h.y2) { useAccessory(myAcc[i]); return; }
    }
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
    btn.className = 'dex-item' + (state.species === key ? ' active' : '') + (mm.stage >= MC.MAX_STAGE ? ' golden' : '') + (mm.freed ? ' freed' : '');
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
    const nAcc = info.acc.filter((a) => state.acc[key][a.id]).length;
    b.textContent = (mm.freed ? 'LIBRE en ' + info.roomLabel : 'Fase ' + mm.stage + '/' + MC.MAX_STAGE + ' ' + BULLET + ' ' + info.roomLabel) + '  \uD83C\uDF80' + nAcc + '/' + info.acc.length;
    btn.appendChild(img);
    btn.appendChild(n);
    btn.appendChild(f);
    btn.appendChild(b);
    btn.onclick = () => {
      state.species = key;
      state.mood = computeBaseMood();
      food = null;
      accFx = null;
      pet.mode = 'idle';
      pet.cb = null;
      saveState();
      render();
      playTone('heal');
      logMsg('Ahora cuidas a ' + petName(key) + '.');
      $('modal-dex').classList.remove('open');
      const mm2 = M();
      if (mm2.freed) say('¡Hola! Vivo libre en ' + info.roomLabel + '.', 5200);
      else if (mm2.stage < MC.MAX_STAGE) say('¡Hola! Mi prueba: ' + trialText(mm2, info) + '.', 5200);
      else say('¡Hola! Ya alcancé mi forma dorada.', 5200);
      maybeRelease(3);
    };
    return btn;
  }
  function buildLockedCard() {
    const n = MC.BASE_KEYS.filter((k) => mon(k).freed).length;
    const btn = document.createElement('button');
    btn.className = 'dex-item locked';
    const egg = document.createElement('span');
    egg.className = 'dex-egg';
    egg.textContent = '\uD83E\uDD5A';
    const nm = document.createElement('span');
    nm.className = 'dex-name';
    nm.textContent = '???';
    const f = document.createElement('span');
    f.className = 'dex-form';
    f.textContent = 'Monstruo legendario';
    const b = document.createElement('span');
    b.className = 'dex-biome';
    b.textContent = 'Libera a los 10 (' + n + '/10)';
    btn.appendChild(egg); btn.appendChild(nm); btn.appendChild(f); btn.appendChild(b);
    btn.onclick = () => logMsg('Un huevo dorado aparece cuando liberas a los 10 monsters de Colombia (' + n + '/10).');
    return btn;
  }
  $('btn-dex').onclick = () => {
    if (busy()) { logMsg('Espera: tu mascota esta evolucionando.'); return; }
    playTone('love');
    const grid = $('dex-grid');
    grid.textContent = '';
    Object.keys(SPECIES).forEach((key) => {
      if (key === MC.LEGEND_KEY && !allFreed()) grid.appendChild(buildLockedCard());
      else grid.appendChild(buildDexItem(key, SPECIES[key]));
    });
    $('dex-title').hidden = !state.title;
    $('dex-title').textContent = '\uD83C\uDFC5 ' + MC.TITLE_TEXT;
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


  /* ---------- DISENO ADAPTABLE (consola) ---------- */
  const rootEl = document.documentElement;
  function applyBackground() {
    const sp = SP();
    const r = MC.ROOMS[sp.room];
    const free = isFree();
    const hab = MC.HAB_BG && MC.HAB_BG[sp.room];
    rootEl.style.setProperty('--wall', free && hab ? hab.sky : r.wall);
    rootEl.style.setProperty('--floor', free && hab ? hab.ground : r.floor);
  }
  function layout() {
    const area = $('scene-area');
    if (!area) return;
    // Altura real visible (evita que las barras del navegador tapen el borde de abajo)
    rootEl.style.setProperty('--app-h', window.innerHeight + 'px');
    const dpr = window.devicePixelRatio || 1;
    const aw = area.clientWidth, ah = area.clientHeight;
    if (aw < 20 || ah < 20) return;
    const raw = Math.min(aw / W, ah / H);
    const sc = Math.max(0.5, Math.floor(raw * dpr * 4) / (dpr * 4));
    const scr = $('screen');
    scr.style.width = Math.round(W * sc) + 'px';
    scr.style.height = Math.round(H * sc) + 'px';
    rootEl.style.setProperty('--wally', Math.round(scr.offsetTop + 72 * sc) + 'px');
    applyBackground();
  }
  window.addEventListener('resize', layout);
  window.addEventListener('orientationchange', () => setTimeout(layout, 150));
  // Si el titulo o la franja de mensajes cambian de alto, se recalcula el cuarto
  if (window.ResizeObserver) { try { new ResizeObserver(() => layout()).observe($('scene-area')); } catch (e) {} }

  /* ---------- DESGASTE NATURAL ---------- */
  setInterval(() => {
    state.hunger = Math.max(0, state.hunger - 2);
    if (state.hunger < 25) state.hp = Math.max(5, state.hp - 2);
    if (state.mood === 'normal' || state.mood === 'sad') state.mood = computeBaseMood();
    saveState();
    render();
  }, 20000);

  function beep(freq, dur) {
    if (!state.sound) return;
    unlockAudio();
    if (!audioCtx) return;
    const now = audioCtx.currentTime, d = dur || 0.2;
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = 'square';
    o.frequency.value = freq;
    o.connect(g);
    g.connect(audioCtx.destination);
    g.gain.setValueAtTime(0.1, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + d);
    o.start(now);
    o.stop(now + d + 0.02);
  }
  function giveFood(type) {
    if (busy()) { logMsg('Espera un momento...'); return false; }
    if (isFree()) { say('¡Ya soy libre! Dale de comer a otro monster.', 3000); return false; }
    if (!state.inv[type] || state.inv[type] < 1) return false;
    if (food) { logMsg('Ya hay comida servida.'); return false; }
    state.inv[type]--;
    dropFood(type);
    saveState();
    logMsg('Le das ' + MC.FOODS[type].name + ' a ' + petName() + '.');
    return true;
  }
  MC.api = {
    getState: () => state, save: saveState, render, say, logMsg, act, tone: playTone, beep,
    mon, M, SP, petName, isFree, busy, giveFood, submitScore, buyAccessory, layout, allFreed,
    trial: () => { const m = M(), sp = SP(); return { target: trialTarget(m, sp), best: m.bt, passed: m.t, game: sp.evo.game, key: state.species, free: !!m.freed, stage: m.stage }; },
    spriteCanvas: () => MC.getSprite(state.species, M().stage, 'normal', false, false),
    addCoins: (n) => { state.coins += n; saveState(); render(); },
    openOnly: (id) => { document.querySelectorAll('.modal-overlay').forEach((el) => el.classList.remove('open')); $(id).classList.add('open'); }
  };

  render();
  layout();
  setTimeout(layout, 150);
  setTimeout(layout, 600);
  maybeRelease(4);
  if (MC.extrasInit) MC.extrasInit();
  // Saludo inicial con el reto actual
  setTimeout(() => {
    const m = M(), sp = SP();
    say(m.stage < MC.MAX_STAGE && !m.freed ? '¡Hola! Para evolucionar debo: ' + trialText(m, sp) + '.' : '¡Hola! Ya soy ' + sp.evo.names[m.stage - 1] + '.', 6000);
  }, 600);
  requestAnimationFrame(frame);
})();
