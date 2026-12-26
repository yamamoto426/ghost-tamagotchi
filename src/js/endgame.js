/* Monster-CO v9.0 - Final del juego: fiesta, Reserva natural y regalos */
(function () {
  'use strict';
  const MC = window.MC;
  const $ = (id) => document.getElementById(id);
  const A = () => MC.api;
  const st = () => MC.api.getState();
  const CW = 192, CH = 112;

  const HEART = ['.x.x.', 'xxxxx', 'xxxxx', '.xxx.', '..x..'];
  const GIFT = ['.x.x.', '..x..', 'yyyyy', 'yxyxy', 'yyyyy'];

  function pat(g, p, x, y, colors) {
    p.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== '.') { g.fillStyle = colors[ch] || colors.x; g.fillRect(Math.round(x + i), Math.round(y + j), 1, 1); }
      }
    });
  }
  function rect(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function sprite(key, mood, blink) { return MC.getSprite(key, 5, mood, blink, false); }
  function drawAnimal(g, spr, x, y, dir) {
    g.save();
    if (dir < 0) { g.translate(Math.round(x + 16), Math.round(y - 32)); g.scale(-1, 1); g.drawImage(spr, 0, 0, 32, 32); }
    else g.drawImage(spr, Math.round(x - 16), Math.round(y - 32), 32, 32);
    g.restore();
  }

  /* =====================================================
     FIESTA: fuegos artificiales y desfile de los 10 monsters
     ===================================================== */
  let partyStop = null;
  function stopParty() { if (partyStop) { partyStop(); partyStop = null; } }

  function party() {
    A().openOnly('modal-party');
    stopParty();
    const cv = $('party-canvas'), g = cv.getContext('2d');
    g.imageSmoothingEnabled = false;
    let on = true, last = performance.now(), t = 0, nextBurst = 0.2;
    const parts = [];
    const colors = ['#f6c344', '#e0505a', '#6aa7c9', '#86b86f', '#fff3a0', '#f0a0c0'];
    const parade = MC.BASE_KEYS.map((k, i) => ({ key: k, x: -i * 26, ph: i * 0.7 }));
    const stars = [];
    for (let i = 0; i < 40; i++) stars.push([(i * 47) % CW, (i * 29) % 70]);

    function burst() {
      const cx = 24 + Math.random() * (CW - 48), cy = 14 + Math.random() * 36;
      const c = colors[Math.floor(Math.random() * colors.length)];
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * Math.PI * 2, sp = 24 + Math.random() * 22;
        parts.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1.1 + Math.random() * 0.5, c });
      }
      A().beep(300 + Math.random() * 400, 0.1);
    }
    function frame(now) {
      if (!on || !$('modal-party').classList.contains('open')) { on = false; return; }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now; t += dt; nextBurst -= dt;
      if (nextBurst <= 0) { burst(); nextBurst = 0.45 + Math.random() * 0.5; }
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 38 * dt; p.vx *= 0.985;
        if (p.life <= 0) parts.splice(i, 1);
      }
      for (let y = 0; y < CH; y += 4) rect(g, 0, y, CW, 4, y < 40 ? '#14143a' : (y < 70 ? '#2a1f5a' : '#3a2a6a'));
      stars.forEach((s, i) => { if ((Math.floor(t * 3) + i) % 5) rect(g, s[0], s[1], 1, 1, '#fff7d0'); });
      rect(g, 0, 84, CW, 28, '#3f7a4f'); rect(g, 0, 84, CW, 2, '#5fa06a');
      parts.forEach((p) => { g.globalAlpha = Math.min(1, p.life * 1.5); rect(g, p.x, p.y, 2, 2, p.c); });
      g.globalAlpha = 1;
      parade.forEach((a) => {
        a.x += 22 * dt;
        if (a.x > CW + 20) a.x = -20;
        const bob = -Math.abs(Math.sin(t * 6 + a.ph)) * 4;
        drawAnimal(g, sprite(a.key, 'happy', false), a.x, 100 + bob, 1);
      });
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    partyStop = () => { on = false; };
  }

  /* =====================================================
     REGALOS (los animales libres te visitan)
     ===================================================== */
  function giftsAvailable() {
    const s = st(), every = MC.GIFT.everyMin * 60000, now = Date.now();
    if (!A().allFreed()) return 0;
    if (!s.gift.last) return 1;
    const last = Math.max(s.gift.last, now - MC.GIFT.max * every);
    return Math.max(0, Math.min(MC.GIFT.max, Math.floor((now - last) / every)));
  }
  function collectGift() {
    const s = st(), every = MC.GIFT.everyMin * 60000, now = Date.now();
    if (!s.gift.last) s.gift.last = now - every;
    s.gift.last = Math.max(s.gift.last, now - MC.GIFT.max * every) + every;
    const coins = MC.GIFT.minCoins + Math.floor(Math.random() * (MC.GIFT.maxCoins - MC.GIFT.minCoins + 1));
    s.coins += coins;
    A().save(); A().render();
    return coins;
  }

  /* =====================================================
     RESERVA NATURAL: los monsters libres viven juntos
     ===================================================== */
  let resStop = null;
  function stopReserve() { if (resStop) { resStop(); resStop = null; } }

  function openReserve() {
    if (!A().allFreed()) { A().logMsg('La Reserva se abre cuando liberas a los 10 monsters.'); return; }
    A().openOnly('modal-reserve');
    stopReserve();
    const cv = $('reserve-canvas'), g = cv.getContext('2d');
    g.imageSmoothingEnabled = false;

    // fondo estatico
    const bg = document.createElement('canvas'); bg.width = CW; bg.height = CH;
    const b = bg.getContext('2d');
    MC.landscape(b, 0, 0, CW, 76, MC.ROOMS.selva.view);
    rect(b, 0, 70, CW, CH - 70, '#5f9a4f');
    for (let i = 0; i < 120; i++) {
      const x = (i * 53) % CW, y = 72 + ((i * 29) % 38);
      rect(b, x, y, 1, 2, '#4f8a43');
      if (i % 5 === 0) rect(b, x + 1, y, 1, 1, '#f6c344');
      if (i % 7 === 0) rect(b, x, y - 1, 1, 1, '#e0505a');
    }
    [[20, 74], [170, 76], [100, 70]].forEach((p) => { rect(b, p[0], p[1] - 20, 3, 20, '#5a3c1e'); MC.ell(b, p[0] + 1, p[1] - 22, 12, 8, '#2f6a3a'); MC.ell(b, p[0] - 2, p[1] - 25, 8, 5, '#4f9a4f'); });
    MC.ell(b, 150, 100, 20, 5, '#6fb7d6'); MC.ell(b, 150, 100, 14, 3, '#8fcfe6');

    const keys = MC.BASE_KEYS.concat(A().mon(MC.LEGEND_KEY).freed ? [MC.LEGEND_KEY] : []);
    const animals = keys.map((k) => ({ key: k, x: 20 + Math.random() * 150, y: 78 + Math.random() * 26, tx: 0, ty: 0, dir: 1, wait: Math.random() * 2, gift: false, blink: 0, nextBlink: 1 + Math.random() * 3 }));
    animals.forEach((a) => { a.tx = a.x; a.ty = a.y; });
    const n = Math.min(giftsAvailable(), animals.length);
    const shuffled = animals.slice().sort(() => Math.random() - 0.5);
    for (let i = 0; i < n; i++) shuffled[i].gift = true;
    const hearts = [], cool = {};
    let on = true, last = performance.now(), t = 0;
    $('reserve-caption').textContent = n ? '\uD83C\uDF81 ¡Hay regalos! Toca las cajas sobre los animales.' : 'Toca a un animal para saludarlo.';

    cv.onpointerdown = (e) => {
      const r = cv.getBoundingClientRect();
      const x = (e.clientX - r.left) * (CW / r.width), y = (e.clientY - r.top) * (CH / r.height);
      const sorted = animals.slice().sort((p, q) => q.y - p.y);
      for (let i = 0; i < sorted.length; i++) {
        const a = sorted[i];
        if (x >= a.x - 17 && x <= a.x + 17 && y >= a.y - 36 && y <= a.y + 2) {
          if (a.gift) {
            a.gift = false;
            const coins = collectGift();
            A().tone('evo');
            $('reserve-caption').textContent = '\uD83C\uDF81 ' + A().petName(a.key) + ' te trae un regalo: +' + coins + ' monedas';
            for (let k = 0; k < 4; k++) hearts.push({ x: a.x - 2 + k * 2, y: a.y - 36, vy: -12 - k * 3, life: 1 });
          } else {
            const sp = MC.SPECIES[a.key];
            A().tone('love');
            $('reserve-caption').textContent = A().petName(a.key) + ' \u2022 ' + sp.evo.names[4] + ' \u2022 libre en ' + sp.roomLabel;
            hearts.push({ x: a.x, y: a.y - 36, vy: -14, life: 1 });
          }
          return;
        }
      }
    };

    function frame(now) {
      if (!on || !$('modal-reserve').classList.contains('open')) { on = false; cv.onpointerdown = null; return; }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now; t += dt;
      animals.forEach((a) => {
        a.wait -= dt;
        a.nextBlink -= dt;
        if (a.nextBlink <= 0) { a.blink = 0.15; a.nextBlink = 2 + Math.random() * 3; }
        if (a.blink > 0) a.blink -= dt;
        const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy);
        if (d > 1.5) { const sp = 14 * dt; a.x += (dx / d) * sp; a.y += (dy / d) * sp; a.dir = dx >= 0 ? 1 : -1; a.moving = true; }
        else {
          a.moving = false;
          if (a.wait <= 0) { a.tx = 18 + Math.random() * (CW - 36); a.ty = 76 + Math.random() * 28; a.wait = 1.5 + Math.random() * 3; }
        }
      });
      for (let i = 0; i < animals.length; i++) {
        for (let j = i + 1; j < animals.length; j++) {
          const p = animals[i], q = animals[j], id = i + '-' + j;
          cool[id] = (cool[id] || 0) - dt;
          if (cool[id] <= 0 && Math.abs(p.x - q.x) < 16 && Math.abs(p.y - q.y) < 8) {
            cool[id] = 4;
            hearts.push({ x: (p.x + q.x) / 2, y: Math.min(p.y, q.y) - 38, vy: -10, life: 1.2 });
          }
        }
      }
      for (let i = hearts.length - 1; i >= 0; i--) { const h = hearts[i]; h.life -= dt; h.y += h.vy * dt; if (h.life <= 0) hearts.splice(i, 1); }
      g.drawImage(bg, 0, 0);
      animals.slice().sort((p, q) => p.y - q.y).forEach((a) => {
        const bob = a.moving ? -(Math.floor(t * 8) % 2) : 0;
        drawAnimal(g, sprite(a.key, 'happy', a.blink > 0), a.x, a.y + bob, a.dir);
        if (a.gift) pat(g, GIFT, a.x - 2, a.y - 44 - Math.abs(Math.sin(t * 5)) * 3, { x: '#e0505a', y: '#f6c344' });
      });
      g.globalAlpha = 1;
      hearts.forEach((h) => { g.globalAlpha = Math.min(1, h.life * 1.4); pat(g, HEART, h.x - 2, h.y, { x: '#e0505a' }); });
      g.globalAlpha = 1;
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    resStop = () => { on = false; cv.onpointerdown = null; };
  }

  function photo() {
    try {
      const cv = $('reserve-canvas');
      const out = document.createElement('canvas');
      out.width = CW * 4; out.height = CH * 4;
      const o = out.getContext('2d');
      o.imageSmoothingEnabled = false;
      o.drawImage(cv, 0, 0, CW * 4, CH * 4);
      const save = (url) => { const a = document.createElement('a'); a.href = url; a.download = 'reserva-colombia-monster.png'; a.click(); };
      if (out.toBlob) out.toBlob((blob) => { if (blob) save(URL.createObjectURL(blob)); });
      else save(out.toDataURL('image/png'));
      A().tone('love');
      $('reserve-caption').textContent = '\uD83D\uDCF7 ¡Foto guardada en tus descargas!';
    } catch (e) {
      $('reserve-caption').textContent = 'No pude guardar la foto en este navegador.';
    }
  }

  MC.endgameRefresh = function () {
    const b = $('reserve-badge');
    if (b) { const n = giftsAvailable(); b.hidden = !n; b.textContent = n ? String(n) : ''; }
    if (MC.fabBadge) MC.fabBadge();
  };
  MC.giftsAvailable = giftsAvailable;

  MC.endgame = { party, openReserve, photo, stopAll() { stopParty(); stopReserve(); } };

  // enlaces de la interfaz
  $('btn-reserve').onclick = openReserve;
  $('close-reserve').onclick = () => { stopReserve(); $('modal-reserve').classList.remove('open'); };
  $('reserve-photo').onclick = photo;
  $('party-close').onclick = () => {
    stopParty();
    $('modal-party').classList.remove('open');
    A().say('¡Ahora hay una Reserva, un Modo Maestro y un huevo dorado en el Monsterdex!', 7000);
    A().logMsg('Desbloqueaste: Reserva natural, Modo Maestro y el monstruo legendario.');
  };
  A().render();
})();
