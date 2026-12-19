/* Monster-CO v7.0 - Tienda, misiones diarias y minijuegos */
(function () {
  'use strict';
  const MC = window.MC;
  const $ = (id) => document.getElementById(id);
  const A = () => MC.api;
  const st = () => MC.api.getState();
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function closeModal(id) { $(id).classList.remove('open'); }

  /* =====================================================
     TIENDA
     ===================================================== */
  function renderShop() {
    const state = st();
    $('shop-coins').textContent = state.coins;
    const list = $('shop-list');
    list.textContent = '';

    const foodTitle = el('h4', 'shop-sub', 'Comida especial');
    list.appendChild(foodTitle);
    ['mango', 'feast'].forEach((k) => {
      const f = MC.FOODS[k];
      const row = el('div', 'shop-item');
      const info = el('div', 'shop-info');
      info.appendChild(el('div', 'shop-name', f.name + (state.inv[k] ? '  x' + state.inv[k] : '')));
      info.appendChild(el('div', 'shop-desc', f.desc));
      const btns = el('div', 'shop-btns');
      const buy = el('button', 'shop-btn buy', '\uD83E\uDE99 ' + f.price);
      buy.onclick = () => buyFood(k);
      btns.appendChild(buy);
      if (state.inv[k] > 0) {
        const give = el('button', 'shop-btn give', 'Dar');
        give.onclick = () => { if (A().giveFood(k)) closeModal('modal-shop'); renderShop(); };
        btns.appendChild(give);
      }
      row.appendChild(info);
      row.appendChild(btns);
      list.appendChild(row);
    });

    list.appendChild(el('h4', 'shop-sub', 'Mejoras del cuarto'));
    Object.keys(MC.DECOR).forEach((k) => {
      const d = MC.DECOR[k];
      const row = el('div', 'shop-item');
      const info = el('div', 'shop-info');
      info.appendChild(el('div', 'shop-name', d.name));
      info.appendChild(el('div', 'shop-desc', d.desc));
      const btns = el('div', 'shop-btns');
      if (state.decor[k]) {
        btns.appendChild(el('span', 'shop-owned', '\u2714 Tienes'));
      } else {
        const buy = el('button', 'shop-btn buy', '\uD83E\uDE99 ' + d.price);
        buy.onclick = () => buyDecor(k);
        btns.appendChild(buy);
      }
      row.appendChild(info);
      row.appendChild(btns);
      list.appendChild(row);
    });
  }
  function buyFood(k) {
    const state = st(), f = MC.FOODS[k];
    if (state.coins < f.price) { A().logMsg('Te faltan ' + (f.price - state.coins) + ' monedas para ' + f.name + '.'); A().tone('angry'); return; }
    state.coins -= f.price;
    state.inv[k] = (state.inv[k] || 0) + 1;
    A().tone('heal');
    A().logMsg('Compraste ' + f.name + '. Pulsa "Dar" para dárselo.');
    A().save(); A().render(); renderShop();
  }
  function buyDecor(k) {
    const state = st(), d = MC.DECOR[k];
    if (state.decor[k]) return;
    if (state.coins < d.price) { A().logMsg('Te faltan ' + (d.price - state.coins) + ' monedas para ' + d.name + '.'); A().tone('angry'); return; }
    state.coins -= d.price;
    state.decor[k] = true;
    A().tone('evo');
    A().logMsg('Nueva mejora: ' + d.name + '!');
    A().say('¡Qué bonito quedó mi cuarto!', 3500);
    A().save(); A().render(); renderShop();
  }

  /* =====================================================
     MISIONES DIARIAS
     ===================================================== */
  function today() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function refreshDaily() {
    const state = st(), t = today();
    if (state.daily && state.daily.date === t) return;
    let seed = hashStr(t);
    const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    const pool = MC.DAILY_POOL.slice();
    const picked = [], used = {};
    while (picked.length < 3 && pool.length) {
      const i = Math.floor(rnd() * pool.length);
      const p = pool.splice(i, 1)[0];
      if (used[p[0]]) continue;
      used[p[0]] = true;
      picked.push({ a: p[0], n: p[1], p: 0, c: false, r: 15 + p[1] * 5 });
    }
    state.daily = { date: t, m: picked, bonus: false };
    A().save();
  }
  MC.dailyAdd = function (name) {
    refreshDaily();
    const d = st().daily;
    d.m.forEach((m) => { if (m.a === name && m.p < m.n) m.p++; });
    MC.dailyBadge();
  };
  MC.dailyBadge = function () {
    const d = st().daily;
    const ready = d ? d.m.filter((m) => m.p >= m.n && !m.c).length : 0;
    const b = $('daily-badge');
    if (b) { b.hidden = !ready; b.textContent = ready ? String(ready) : ''; }
  };
  function missionText(m) { return cap(MC.ACT_TEXT[m.a]) + ' ' + m.n + (m.n === 1 ? ' vez' : ' veces'); }
  function renderDaily() {
    refreshDaily();
    const d = st().daily;
    const list = $('daily-list');
    list.textContent = '';
    d.m.forEach((m, i) => {
      const row = el('div', 'daily-item' + (m.c ? ' claimed' : ''));
      const info = el('div', 'shop-info');
      info.appendChild(el('div', 'shop-name', missionText(m)));
      const bar = el('div', 'bar-track');
      const fill = el('div', 'bar-fill');
      fill.style.width = Math.round((Math.min(m.p, m.n) / m.n) * 100) + '%';
      fill.style.background = m.p >= m.n ? '#86b86f' : '#c98af0';
      bar.appendChild(fill);
      info.appendChild(bar);
      info.appendChild(el('div', 'shop-desc', Math.min(m.p, m.n) + '/' + m.n + ' \u2022 Premio: ' + m.r + ' monedas'));
      const btns = el('div', 'shop-btns');
      if (m.c) btns.appendChild(el('span', 'shop-owned', '\u2714'));
      else if (m.p >= m.n) {
        const claim = el('button', 'shop-btn give', 'Reclamar');
        claim.onclick = () => claimMission(i);
        btns.appendChild(claim);
      }
      row.appendChild(info);
      row.appendChild(btns);
      list.appendChild(row);
    });
    $('daily-note').textContent = d.bonus
      ? '\u2605 Bonus del día cobrado. ¡Vuelve mañana!'
      : 'Completa las 3 y gana +' + MC.DAILY_ALL_BONUS + ' monedas extra. Se renuevan cada día.';
  }
  function claimMission(i) {
    const state = st(), d = state.daily, m = d.m[i];
    if (!m || m.c || m.p < m.n) return;
    m.c = true;
    state.coins += m.r;
    A().tone('heal');
    A().logMsg('Misión cumplida: +' + m.r + ' monedas.');
    if (!d.bonus && d.m.every((x) => x.c)) {
      d.bonus = true;
      state.coins += MC.DAILY_ALL_BONUS;
      A().tone('evo');
      A().say('¡Completamos todas las misiones de hoy! +' + MC.DAILY_ALL_BONUS + ' monedas extra.', 5000);
    }
    A().save(); A().render(); renderDaily();
  }

  /* =====================================================
     MINIJUEGOS
     ===================================================== */
  let gameToken = 0;      // invalida bucles/temporizadores al cerrar o cambiar de juego
  let memTimers = [];
  let lastGame = 'catch';

  function showGameView(id) {
    ['game-menu', 'game-catch', 'game-memory', 'game-result'].forEach((v) => { $(v).hidden = v !== id; });
  }
  function stopGames() {
    gameToken++;
    memTimers.forEach(clearTimeout);
    memTimers = [];
  }
  function openGames() {
    stopGames();
    $('game-best').textContent = 'Récords  \u2022  Frutas: ' + st().best.catch + '  \u2022  Memoria: ' + st().best.memory;
    showGameView('game-menu');
    $('modal-games').classList.add('open');
  }
  function canPlay() {
    const state = st();
    if (A().busy()) { A().logMsg('Espera: tu mascota está ocupada.'); return false; }
    if (state.hunger < 20) { A().logMsg('Tu mascota tiene mucha hambre para jugar. Dale de comer.'); A().tone('angry'); return false; }
    state.hunger = Math.max(0, state.hunger - 8);
    A().save(); A().render();
    return true;
  }
  function endGame(kind, score, reward) {
    stopGames();
    const state = st();
    let rec = '';
    if (score > state.best[kind]) { state.best[kind] = score; rec = '  \u2605 ¡Nuevo récord!'; }
    state.coins += reward;
    A().tone(reward > 0 ? 'evo' : 'click');
    A().act('play');
    A().save(); A().render();
    $('game-result-text').textContent = (kind === 'catch' ? 'Frutas atrapadas: ' : 'Niveles de memoria: ') + score + rec + '\nPremio: +' + reward + ' monedas';
    showGameView('game-result');
  }

  /* ---- Atrapa frutas ---- */
  const GW = 96, GH = 96;
  function startCatch() {
    if (!canPlay()) return;
    lastGame = 'catch';
    stopGames();
    const token = gameToken;
    showGameView('game-catch');
    const cv = $('game-canvas'), g = cv.getContext('2d');
    g.imageSmoothingEnabled = false;
    const spr = A().spriteCanvas();
    const pw = 32;
    let px = GW / 2, tx = GW / 2, score = 0, time = 30, spawn = 0, stun = 0, last = performance.now();
    const items = [];
    const keys = {};
    const onKey = (e, v) => { if (e.key === 'ArrowLeft') keys.l = v; if (e.key === 'ArrowRight') keys.r = v; };
    const kd = (e) => onKey(e, true), ku = (e) => onKey(e, false);
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);
    const move = (e) => {
      const r = cv.getBoundingClientRect();
      const cx = e.touches && e.touches[0] ? e.touches[0].clientX : e.clientX;
      tx = Math.max(pw / 2, Math.min(GW - pw / 2, (cx - r.left) * (GW / r.width)));
    };
    cv.onpointerdown = move;
    cv.onpointermove = (e) => { if (e.buttons || e.pointerType === 'touch') move(e); };
    $('g-score').textContent = '0';
    $('g-time').textContent = '30';

    function cleanup() { window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); }
    function frame(now) {
      if (token !== gameToken) { cleanup(); return; }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time -= dt;
      if (time <= 0) { cleanup(); endGame('catch', Math.max(0, score), Math.max(0, score) * 2); return; }
      if (keys.l) tx -= 70 * dt;
      if (keys.r) tx += 70 * dt;
      tx = Math.max(pw / 2, Math.min(GW - pw / 2, tx));
      px += (tx - px) * Math.min(1, dt * 12);
      spawn -= dt;
      if (spawn <= 0) {
        spawn = 0.45 + Math.random() * 0.4;
        const roll = Math.random();
        items.push({ x: 6 + Math.random() * (GW - 12), y: -6, v: 30 + Math.random() * 28 + (30 - time) * 1.2,
                     t: roll < 0.62 ? 'apple' : (roll < 0.74 ? 'gold' : 'rock') });
      }
      stun = Math.max(0, stun - dt);
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        it.y += it.v * dt;
        if (it.y >= GH - 30 && it.y <= GH - 8 && Math.abs(it.x - px) < 15 && stun <= 0) {
          if (it.t === 'apple') { score += 1; A().beep(660, 0.08); }
          else if (it.t === 'gold') { score += 3; A().beep(990, 0.12); }
          else { score -= 2; stun = 0.6; A().beep(140, 0.2); }
          items.splice(i, 1);
        } else if (it.y > GH + 4) items.splice(i, 1);
      }
      // dibujo
      g.fillStyle = '#9ec9e0'; g.fillRect(0, 0, GW, GH);
      g.fillStyle = '#c6e4f2'; g.fillRect(0, 40, GW, 30);
      g.fillStyle = '#5fa056'; g.fillRect(0, GH - 10, GW, 10);
      g.fillStyle = '#4f8a46'; g.fillRect(0, GH - 10, GW, 2);
      items.forEach((it) => {
        const x = Math.round(it.x), y = Math.round(it.y);
        if (it.t === 'apple') { g.fillStyle = '#d93b3b'; g.fillRect(x - 3, y, 6, 6); g.fillStyle = '#3d9a3d'; g.fillRect(x, y - 2, 2, 2); g.fillStyle = '#ffd0d0'; g.fillRect(x - 2, y + 1, 1, 1); }
        else if (it.t === 'gold') { g.fillStyle = '#f6c344'; g.fillRect(x - 3, y, 6, 6); g.fillStyle = '#fff3a0'; g.fillRect(x - 2, y + 1, 2, 2); g.fillStyle = '#b8851a'; g.fillRect(x - 3, y + 5, 6, 1); }
        else { g.fillStyle = '#6e737c'; g.fillRect(x - 3, y + 1, 6, 5); g.fillStyle = '#9a9fa8'; g.fillRect(x - 2, y, 4, 2); }
      });
      const sx = Math.round(px - pw / 2), sy = GH - 10 - pw + 2;
      g.globalAlpha = stun > 0 && Math.floor(now / 80) % 2 ? 0.4 : 1;
      g.drawImage(spr, sx, sy, pw, pw);
      g.globalAlpha = 1;
      $('g-score').textContent = String(Math.max(0, score));
      $('g-time').textContent = String(Math.max(0, Math.ceil(time)));
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ---- Memoria de huellas (Simon) ---- */
  const PAD_COLORS = ['#e0505a', '#6aa7c9', '#86b86f', '#f5c842'];
  const PAD_FREQ = [330, 440, 550, 660];
  function startMemory() {
    if (!canPlay()) return;
    lastGame = 'memory';
    stopGames();
    const token = gameToken;
    showGameView('game-memory');
    const pads = [0, 1, 2, 3].map((i) => $('pad-' + i));
    let seq = [], pos = 0, accepting = false;
    const later = (fn, ms) => { memTimers.push(setTimeout(() => { if (token === gameToken) fn(); }, ms)); };
    const flash = (i, ms) => {
      pads[i].classList.add('lit');
      A().beep(PAD_FREQ[i], ms / 1000);
      later(() => pads[i].classList.remove('lit'), ms);
    };
    function setStatus(t) { $('m-status').textContent = t; }
    function nextRound() {
      seq.push(Math.floor(Math.random() * 4));
      $('m-level').textContent = String(seq.length - 1);
      accepting = false;
      setStatus('Mira...');
      let t = 600;
      seq.forEach((v) => { later(() => flash(v, 380), t); t += 620; });
      later(() => { pos = 0; accepting = true; setStatus('¡Tu turno!'); }, t);
    }
    pads.forEach((b, i) => {
      b.style.background = PAD_COLORS[i];
      b.onclick = () => {
        if (!accepting || token !== gameToken) return;
        flash(i, 200);
        if (i === seq[pos]) {
          pos++;
          if (pos === seq.length) { accepting = false; setStatus('¡Bien!'); later(nextRound, 800); }
        } else {
          accepting = false;
          const score = seq.length - 1;
          setStatus('Fallaste');
          later(() => endGame('memory', score, score * 5), 700);
        }
      };
    });
    nextRound();
  }

  MC.extrasInit = function () {
    $('btn-shop').onclick = () => { if (A().busy()) return; A().tone('love'); renderShop(); A().openOnly('modal-shop'); };
    $('close-shop').onclick = () => closeModal('modal-shop');
    $('btn-daily').onclick = () => { if (A().busy()) return; A().tone('love'); renderDaily(); A().openOnly('modal-daily'); };
    $('close-daily').onclick = () => closeModal('modal-daily');
    $('btn-games').onclick = () => { if (A().busy()) return; A().tone('love'); A().openOnly('modal-games'); openGames(); };
    $('close-games').onclick = () => { stopGames(); closeModal('modal-games'); };
    $('pick-catch').onclick = startCatch;
    $('pick-memory').onclick = startMemory;
    $('game-again').onclick = () => (lastGame === 'catch' ? startCatch() : startMemory());
    $('game-menu-btn').onclick = openGames;
    refreshDaily();
    MC.dailyBadge();
  };
  // app.js ya se ejecuto (se carga antes): iniciar extras ahora
  if (MC.api) MC.extrasInit();
})();
