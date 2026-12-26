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

    const spk = A().SP();
    const key = state.species;
    const have = spk.acc.filter((a) => state.acc[key][a.id]).length;
    list.appendChild(el('h4', 'shop-sub', 'Accesorios de ' + A().petName() + '  (' + have + '/' + spk.acc.length + ')'));
    spk.acc.forEach((a) => {
      const row = el('div', 'shop-item');
      const info = el('div', 'shop-info');
      info.appendChild(el('div', 'shop-name', a.name));
      info.appendChild(el('div', 'shop-desc', MC.ACC_DESC[a.arch] + ' \u2022 tócalo en el cuarto'));
      const btns = el('div', 'shop-btns');
      if (state.acc[key][a.id]) btns.appendChild(el('span', 'shop-owned', '\u2714 Tienes'));
      else {
        const buy = el('button', 'shop-btn buy', '\uD83E\uDE99 ' + a.price);
        buy.onclick = () => buyAcc(key, a.id);
        btns.appendChild(buy);
      }
      row.appendChild(info);
      row.appendChild(btns);
      list.appendChild(row);
    });
    if (spk.acc.length && have === spk.acc.length) list.appendChild(el('div', 'shop-desc', '\u2605 Colección completa de ' + A().petName()));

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
    if (A().allFreed()) {
      list.appendChild(el('h4', 'shop-sub', 'Exclusivos del Maestro'));
      Object.keys(MC.EXCLUSIVE).forEach((k) => {
        const d = MC.EXCLUSIVE[k];
        const row = el('div', 'shop-item');
        const info = el('div', 'shop-info');
        info.appendChild(el('div', 'shop-name', '\uD83D\uDC51 ' + d.name));
        info.appendChild(el('div', 'shop-desc', d.desc));
        const btns = el('div', 'shop-btns');
        if (state.decor[k]) btns.appendChild(el('span', 'shop-owned', '\u2714 Tienes'));
        else {
          const buy = el('button', 'shop-btn buy', '\uD83E\uDE99 ' + d.price);
          buy.onclick = () => buyExclusive(k);
          btns.appendChild(buy);
        }
        row.appendChild(info);
        row.appendChild(btns);
        list.appendChild(row);
      });
    }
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
  function buyAcc(key, id) {
    const r = A().buyAccessory(key, id);
    if (!r.ok) {
      if (r.why === 'monedas') { A().logMsg('Te faltan ' + r.falta + ' monedas.'); A().tone('angry'); }
      return;
    }
    A().tone('evo');
    A().logMsg('Nuevo accesorio: ' + r.a.name + '! Tócalo en el cuarto.');
    A().say(r.done ? '¡Completé mi colección de accesorios!' : '¡Gracias! ¡Quiero probarlo ya!', 4500);
    if (r.bonus) A().logMsg('Colección completa: +' + r.bonus + ' monedas!');
    renderShop();
  }
  function buyExclusive(k) {
    const state = st(), d = MC.EXCLUSIVE[k];
    if (state.decor[k]) return;
    if (state.coins < d.price) { A().logMsg('Te faltan ' + (d.price - state.coins) + ' monedas para ' + d.name + '.'); A().tone('angry'); return; }
    state.coins -= d.price;
    state.decor[k] = true;
    A().tone('evo');
    A().logMsg('Nuevo exclusivo: ' + d.name + '!');
    A().say('¡Mira cómo brillo!', 3500);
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
    if (MC.fabBadge) MC.fabBadge();
  };
  MC.fabBadge = function () {
    const d = st().daily;
    const ready = d ? d.m.filter((m) => m.p >= m.n && !m.c).length : 0;
    const gifts = MC.giftsAvailable ? MC.giftsAvailable() : 0;
    const b = $('fab-badge');
    if (b) { const n = ready + gifts; b.hidden = !n; b.textContent = n ? String(n) : ''; }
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
     MINIJUEGO PROPIO DE CADA ANIMAL
     ===================================================== */
  let current = null;

  function showGameView(id) {
    ['game-menu', 'game-canvasbox', 'game-memory', 'game-pairs', 'game-result'].forEach((v) => { $(v).hidden = v !== id; });
    $('game-hud').hidden = !(id === 'game-canvasbox' || id === 'game-memory' || id === 'game-pairs');
  }
  function stopGame() {
    if (current) { try { current.stop(); } catch (e) {} current = null; }
  }
  function renderGameMenu() {
    const t = A().trial(), g = A().SP().evo.game;
    $('game-title').textContent = g.name;
    $('game-desc').textContent = g.desc;
    $('game-trial').textContent = (t.free || t.stage >= 5)
      ? 'Ya completaste todas las pruebas de evolución.'
      : 'Prueba de evolución: supera ' + t.target + ' puntos' + (t.passed ? ' \u2714 ¡superada!' : '  (tu mejor puntaje: ' + t.best + ')');
    $('game-best').textContent = 'Récord de ' + A().petName() + ': ' + (st().best[t.key] || 0) + ' puntos';
    const mt = $('master-toggle');
    mt.hidden = !A().allFreed();
    mt.textContent = '\uD83D\uDC51 Modo Maestro: ' + (st().master ? 'SÍ (premios x' + MC.MASTER_REWARD + ', más difícil)' : 'NO');
    mt.classList.toggle('on', !!st().master);
    showGameView('game-menu');
  }
  function openGames() {
    stopGame();
    renderGameMenu();
    A().openOnly('modal-games');
  }
  function startGame() {
    const state = st(), g = A().SP().evo.game;
    if (A().busy()) { A().logMsg('Espera: tu mascota está ocupada.'); return; }
    if (state.hunger < 20) { A().logMsg('Tu mascota tiene mucha hambre para jugar. Dale de comer.'); A().tone('angry'); renderGameMenu(); return; }
    state.hunger = Math.max(0, state.hunger - 8);
    A().save(); A().render();
    stopGame();
    const view = MC.GAME_KIND_VIEW[g.kind];
    const viewId = view === 'canvas' ? 'game-canvasbox' : (view === 'simon' ? 'game-memory' : 'game-pairs');
    showGameView(viewId);
    $('gh-l').textContent = '';
    $('gh-r').textContent = '';
    const api = {
      hud: (l, r) => { $('gh-l').textContent = l; $('gh-r').textContent = r; },
      beep: (f, d) => A().beep(f, d),
      sprite: () => A().spriteCanvas(),
      hard: !!(st().master && A().allFreed()),
      onEnd: finishGame
    };
    current = MC.games.start(g.kind, g.skin, $('game-canvas'), view === 'canvas' ? null : $(viewId), api);
  }
  function finishGame(score) {
    current = null;
    const state = st(), g = A().SP().evo.game;
    const prevBest = state.best[state.species] || 0;
    const maestro = !!(state.master && A().allFreed());
    const reward = Math.round(score * (MC.GAME_REWARD[g.kind] || 2) * (maestro ? MC.MASTER_REWARD : 1));
    state.coins += reward;
    A().tone(reward > 0 ? 'evo' : 'click');
    const res = A().submitScore(score);
    A().act('play');
    A().save(); A().render();
    let txt = 'Puntaje: ' + score + (score > prevBest ? '  \u2605 ¡Nuevo récord!' : '') + '\nPremio: +' + reward + ' monedas' + (maestro ? ' (Modo Maestro)' : '');
    if (res.target) {
      if (res.newly) txt += '\n¡PRUEBA SUPERADA!';
      else if (res.passed) txt += '\nPrueba ya superada \u2714';
      else txt += '\nMeta de la prueba: ' + res.target + ' (te faltan ' + Math.max(0, res.target - score) + ')';
    }
    $('game-result-text').textContent = txt;
    showGameView('game-result');
  }

  function setupFan() {
    const fab = $('fab'), fan = $('fan'), back = $('fan-back');
    const visible = () => Array.from(fan.children).filter((c) => !c.hidden);
    function place() {
      const its = visible(), n = its.length;
      const area = $('scene-area');
      const k = Math.min(1, Math.max(0.5, ((area.clientHeight || 260) - 50) / 175));
      const r1 = 96 * k, r2 = 146 * k;
      its.forEach((item, i) => {
        const a = ((n === 1 ? 135 : 180 - i * (90 / (n - 1))) * Math.PI) / 180;
        const r = i % 2 === 0 ? r1 : r2;
        item.style.setProperty('--tx', Math.round(Math.cos(a) * r) + 'px');
        item.style.setProperty('--ty', Math.round(-Math.sin(a) * r) + 'px');
        item.style.transitionDelay = (i * 28) + 'ms';
      });
    }
    function open() { place(); fan.classList.add('open'); fab.classList.add('open'); back.hidden = false; fab.setAttribute('aria-expanded', 'true'); A().tone('click'); }
    function close() { fan.classList.remove('open'); fab.classList.remove('open'); back.hidden = true; fab.setAttribute('aria-expanded', 'false'); }
    fab.onclick = (e) => { if (e) e.stopPropagation(); if (fan.classList.contains('open')) close(); else open(); };
    back.onclick = close;
    Array.from(fan.children).forEach((c) => c.addEventListener('click', close));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    MC.closeFan = close;
  }

  MC.extrasInit = function () {
    setupFan();
    $('master-toggle').onclick = () => {
      if (!A().allFreed()) return;
      st().master = !st().master;
      A().save();
      A().tone(st().master ? 'evo' : 'click');
      renderGameMenu();
    };
    $('btn-shop').onclick = () => { if (A().busy()) return; A().tone('love'); renderShop(); A().openOnly('modal-shop'); };
    $('close-shop').onclick = () => closeModal('modal-shop');
    $('btn-daily').onclick = () => { if (A().busy()) return; A().tone('love'); renderDaily(); A().openOnly('modal-daily'); };
    $('close-daily').onclick = () => closeModal('modal-daily');
    $('btn-games').onclick = () => { if (A().busy()) return; A().tone('love'); openGames(); };
    $('btn-trial').onclick = () => { if (A().busy()) return; A().tone('love'); openGames(); startGame(); };
    $('close-games').onclick = () => { stopGame(); closeModal('modal-games'); };
    $('game-play').onclick = startGame;
    $('game-again').onclick = startGame;
    $('game-menu-btn').onclick = openGames;
    refreshDaily();
    MC.dailyBadge();
  };
  // app.js ya se ejecuto (se carga antes): iniciar extras ahora
  if (MC.api) MC.extrasInit();
})();
