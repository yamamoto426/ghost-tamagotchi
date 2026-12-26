/* Monster-CO v8.0 - Minijuegos: cada animal tiene el suyo, ligado a su habitat */
(function () {
  'use strict';
  const MC = window.MC;
  const GW = 128, GH = 96;

  const SKINS = {
    selva:    { sky: '#a9d3a8', far: '#6fa56f', ground: '#4f8a4f', ground2: '#3f7a3f' },
    paramo:   { sky: '#bcd0e2', far: '#8fa3b8', ground: '#8a8f98', ground2: '#6e737c' },
    cumbre:   { sky: '#cfe3f5', far: '#9db4cc', ground: '#dfe8f2', ground2: '#b8c6d8' },
    caribe:   { sky: '#a8dcea', far: '#4fb3c9', ground: '#e6cf8f', ground2: '#d4b872' },
    humedal:  { sky: '#bfe0c9', far: '#5aa88a', ground: '#6fb7d6', ground2: '#5aa0c0' },
    pacifico: { sky: '#a9d4c4', far: '#4f9a86', ground: '#3f7a5a', ground2: '#2f6a4a' },
    amazonas: { sky: '#b8dcae', far: '#5a9a5a', ground: '#4a7a3a', ground2: '#3a6a2a' },
    llanos:   { sky: '#f2cf9a', far: '#c9a24a', ground: '#a4c25a', ground2: '#8fae4a' },
    hogar:    { sky: '#b8d4e8', far: '#7a9a6a', ground: '#7ab05a', ground2: '#5a9a3a' },
    costa:    { sky: '#a8dcea', far: '#3f9ab8', ground: '#e8d8a0', ground2: '#d4c080' },
    eldorado: { sky: '#a8d4c8', far: '#2f8a7a', ground: '#d9b24a', ground2: '#b8851a' }
  };
  MC.SKINS = SKINS;

  function rect(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function disc(g, cx, cy, r, c) {
    g.fillStyle = c;
    for (let dy = -r; dy <= r; dy++) {
      const hw = Math.round(Math.sqrt(r * r - dy * dy));
      g.fillRect(Math.round(cx - hw), Math.round(cy + dy), hw * 2 || 1, 1);
    }
  }
  function backdrop(g, sk, scroll, groundY) {
    rect(g, 0, 0, GW, GH, sk.sky);
    g.fillStyle = sk.far;
    for (let x = 0; x < GW; x++) {
      const h = 14 + Math.round(Math.sin((x + scroll * 0.3) / 9) * 5 + Math.sin((x + scroll * 0.3) / 4.3) * 2);
      g.fillRect(x, groundY - 12 - h, 1, h + 14);
    }
    rect(g, 0, groundY, GW, GH - groundY, sk.ground);
    rect(g, 0, groundY, GW, 2, sk.ground2);
    const off = Math.floor(scroll % 16);
    for (let x = -off; x < GW; x += 16) rect(g, x + 4, groundY + 8, 6, 1, sk.ground2);
  }

  /* ---------- entorno comun ---------- */
  function makeEnv(cv, skinKey, api) {
    const g = cv.getContext('2d');
    g.imageSmoothingEnabled = false;
    let on = true, last = performance.now();
    const cleanups = [];
    const env = {
      g, W: GW, H: GH, sk: SKINS[skinKey] || SKINS.selva, skinKey,
      alive: () => on,
      hud: api.hud, beep: api.beep, hard: !!api.hard,
      sprite: () => api.sprite(),
      petDraw(x, feetY, alpha) {
        const s = api.sprite();
        if (alpha !== undefined) g.globalAlpha = alpha;
        g.drawImage(s, Math.round(x - 16), Math.round(feetY - 32), 32, 32);
        g.globalAlpha = 1;
      },
      later(fn, ms) { const id = setTimeout(() => { if (on) fn(); }, ms); cleanups.push(() => clearTimeout(id)); return id; },
      every(fn, ms) { const id = setInterval(() => { if (on) fn(); }, ms); cleanups.push(() => clearInterval(id)); return id; },
      onTap(fn) {
        cv.onpointerdown = (e) => {
          const r = cv.getBoundingClientRect();
          fn((e.clientX - r.left) * (GW / r.width), (e.clientY - r.top) * (GH / r.height), e);
        };
        cleanups.push(() => { cv.onpointerdown = null; });
      },
      onMove(fn) {
        cv.onpointermove = (e) => {
          if (!(e.buttons || e.pointerType === 'touch')) return;
          const r = cv.getBoundingClientRect();
          fn((e.clientX - r.left) * (GW / r.width), (e.clientY - r.top) * (GH / r.height));
        };
        cleanups.push(() => { cv.onpointermove = null; });
      },
      onKey(fn) {
        const kd = (e) => { fn(e.key, true); if (e.key === ' ' || e.key.indexOf('Arrow') === 0) e.preventDefault(); };
        const ku = (e) => fn(e.key, false);
        window.addEventListener('keydown', kd);
        window.addEventListener('keyup', ku);
        cleanups.push(() => { window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); });
      },
      loop(fn) {
        const step = (now) => {
          if (!on) return;
          const dt = Math.min(0.05, (now - last) / 1000);
          last = now;
          fn(dt, now);
          if (on) requestAnimationFrame(step);
        };
        last = performance.now();
        requestAnimationFrame(step);
      },
      end(score) { if (!on) return; stop(); api.onEnd(Math.max(0, Math.round(score))); }
    };
    function stop() {
      on = false;
      cleanups.forEach((c) => { try { c(); } catch (e) {} });
      cleanups.length = 0;
    }
    env.stop = stop;
    return env;
  }

  /* =====================================================
     1) RUNNER (leopardo: selva, pitbull: costa)
     ===================================================== */
  function runner(env) {
    const g = env.g, G0 = 80, px = 24;
    const HF = env.hard ? 1.25 : 1;
    let py = G0, vy = 0, scroll = 0, speed = 52 * HF, spawn = 1.1, score = 0, lives = 2, inv = 0, t = 0;
    const obs = [];
    const jump = () => { if (py >= G0 - 0.5) { vy = -190; env.beep(520, 0.08); } };
    env.onTap(jump);
    env.onKey((k, d) => { if (d && (k === ' ' || k === 'ArrowUp')) jump(); });
    const costa = env.skinKey === 'costa';

    function drawObs(o) {
      const x = Math.round(o.x), y = G0;
      if (!costa) {
        if (o.k === 0) { rect(g, x, y - o.h, o.w, o.h, '#6e4a2a'); rect(g, x + 2, y - o.h + 2, o.w - 4, 2, '#8a5a2b'); rect(g, x, y - o.h, o.w, 1, '#8f6a3a'); }
        else { rect(g, x, y - 5, o.w, 4, '#4f9a4f'); rect(g, x + 2, y - 7, 3, 3, '#4f9a4f'); rect(g, x + o.w - 3, y - 9, 4, 5, '#3f8a3f'); rect(g, x + o.w - 1, y - 8, 1, 1, '#ffffff'); }
      } else if (o.k === 0) {
        rect(g, x, y - o.h, o.w, o.h, '#3f9ab8'); rect(g, x, y - o.h, o.w, 2, '#e8f4f8'); rect(g, x + 3, y - o.h + 4, 3, 1, '#e8f4f8');
      } else {
        rect(g, x, y - 7, o.w, 5, '#d4584a'); rect(g, x - 2, y - 10, 3, 3, '#d4584a'); rect(g, x + o.w - 1, y - 10, 3, 3, '#d4584a');
        rect(g, x + 2, y - 9, 1, 2, '#2a1810'); rect(g, x + o.w - 3, y - 9, 1, 2, '#2a1810'); rect(g, x + 1, y - 2, 2, 2, '#a83a30'); rect(g, x + o.w - 3, y - 2, 2, 2, '#a83a30');
      }
    }
    env.loop((dt) => {
      t += dt; scroll += speed * dt; speed = Math.min(96 * HF, (52 + t * 0.9) * HF);
      vy += 560 * dt; py += vy * dt;
      if (py > G0) { py = G0; vy = 0; }
      spawn -= dt;
      if (spawn <= 0) {
        const k = Math.random() < 0.5 ? 0 : 1;
        obs.push({ x: GW + 6, k, w: k ? 12 : 10, h: k ? 8 : 14 + Math.round(Math.random() * 4), passed: false });
        spawn = 0.95 + Math.random() * 0.8;
      }
      inv = Math.max(0, inv - dt);
      for (let i = obs.length - 1; i >= 0; i--) {
        const o = obs[i];
        o.x -= speed * dt;
        if (!o.passed && o.x + o.w < px - 8) { o.passed = true; score++; env.beep(660, 0.05); }
        const oh = o.k === 1 ? 8 : o.h;
        if (inv <= 0 && o.x < px + 7 && o.x + o.w > px - 7 && py > G0 - oh - 1) {
          lives--; inv = 1.2; obs.splice(i, 1); env.beep(140, 0.2);
          if (lives <= 0) { env.end(score); return; }
          continue;
        }
        if (o.x < -20) obs.splice(i, 1);
      }
      if (t >= 90) { env.end(score); return; }
      backdrop(g, env.sk, scroll, G0);
      obs.forEach(drawObs);
      const bob = py >= G0 - 0.5 ? -(Math.floor(t * 10) % 2) : 0;
      env.petDraw(px, py + 2 + bob, inv > 0 && Math.floor(t * 12) % 2 ? 0.4 : 1);
      env.hud('\u2B50 ' + score, '\u2764'.repeat(lives));
    });
  }

  /* =====================================================
     2) WHACK (oso: paramo, pinscher: hogar)
     ===================================================== */
  function whack(env) {
    const g = env.g, home = env.skinKey === 'hogar';
    const holes = [[28, 34], [64, 34], [100, 34], [28, 68], [64, 68], [100, 68]].map((p) => ({ x: p[0], y: p[1], s: 'empty', k: null, t: 0, life: 0 }));
    const HF = env.hard ? 1.3 : 1;
    let time = 30, score = 0, spawn = 0.4, flash = 0, flashC = '#fff';
    env.onTap((x, y) => {
      holes.forEach((h) => {
        if (h.s === 'up' && Math.abs(x - h.x) <= 16 && Math.abs(y - (h.y - 2)) <= 18) {
          h.s = 'hit'; h.t = 0;
          if (h.k === 'good') { score++; env.beep(700, 0.07); flash = 0.12; flashC = 'rgba(255,255,255,0.35)'; }
          else { score = Math.max(0, score - 2); env.beep(130, 0.2); flash = 0.2; flashC = 'rgba(224,80,90,0.4)'; }
        }
      });
    });
    function drawTarget(h, rise) {
      const x = h.x, y = h.y + Math.round((1 - rise) * 16) - 2;
      if (!home) {
        if (h.k === 'good') { disc(g, x, y, 6, '#8a3a9a'); disc(g, x - 2, y - 2, 2, '#c88ad8'); rect(g, x, y - 9, 3, 3, '#4f9a4f'); }
        else { disc(g, x, y, 5, '#f6c344'); rect(g, x - 5, y - 1, 10, 2, '#2a1810'); rect(g, x - 4, y - 8, 4, 3, '#e8f4f8'); rect(g, x + 1, y - 8, 4, 3, '#e8f4f8'); rect(g, x - 2, y - 2, 1, 1, '#2a1810'); rect(g, x + 2, y - 2, 1, 1, '#2a1810'); }
      } else if (h.k === 'good') {
        disc(g, x, y - 1, 5, '#e8c8a0'); rect(g, x - 5, y - 7, 10, 4, '#1a1a1f'); rect(g, x - 5, y - 2, 10, 2, '#1a1a1f');
        for (let i = 0; i < 4; i++) rect(g, x - 7, y + 4 + i * 2, 14, 1, i % 2 ? '#ffffff' : '#1a1a1f');
      } else {
        disc(g, x, y - 1, 5, '#f0d0a8'); rect(g, x - 5, y - 7, 10, 3, '#6e4a2a'); rect(g, x - 2, y + 1, 4, 1, '#c0553a');
        rect(g, x - 3, y - 2, 1, 1, '#2a1810'); rect(g, x + 2, y - 2, 1, 1, '#2a1810'); rect(g, x - 7, y + 5, 14, 8, '#4f9a4f');
      }
    }
    function drawHole(h, rise) {
      const x = h.x, y = h.y;
      if (!home) {
        disc(g, x, y + 12, 14, '#2f6a3a');
        if (h.s !== 'empty') drawTarget(h, rise);
        disc(g, x, y + 16, 15, '#3f8a4a'); rect(g, x - 14, y + 16, 28, 8, '#3f8a4a');
        rect(g, x - 9, y + 12, 3, 2, '#5aa85a'); rect(g, x + 4, y + 14, 3, 2, '#5aa85a');
      } else {
        rect(g, x - 16, y - 16, 32, 32, '#5a3c1e'); rect(g, x - 14, y - 14, 28, 28, '#26323f');
        rect(g, x - 14, y - 14, 5, 28, '#b0433a'); rect(g, x + 9, y - 14, 5, 28, '#b0433a');
        if (h.s !== 'empty') drawTarget(h, rise);
        rect(g, x - 16, y + 6, 32, 10, '#5a3c1e'); rect(g, x - 16, y + 6, 32, 2, '#8a5a2b');
      }
    }
    env.loop((dt) => {
      time -= dt;
      if (time <= 0) { env.end(score); return; }
      spawn -= dt;
      if (spawn <= 0) {
        const free = holes.filter((h) => h.s === 'empty');
        if (free.length) {
          const h = free[Math.floor(Math.random() * free.length)];
          h.s = 'up'; h.k = Math.random() < 0.74 ? 'good' : 'bad'; h.t = 0;
          h.life = Math.max(0.6, 1.15 - (30 - time) * 0.017) / HF;
        }
        spawn = Math.max(0.3, 0.7 - (30 - time) * 0.012) * (0.8 + Math.random() * 0.4) / HF;
      }
      holes.forEach((h) => {
        if (h.s === 'up') { h.t += dt; if (h.t >= h.life) { h.s = 'empty'; h.k = null; } }
        else if (h.s === 'hit') { h.t += dt; if (h.t >= 0.22) { h.s = 'empty'; h.k = null; } }
      });
      flash = Math.max(0, flash - dt);
      backdrop(g, env.sk, 0, 56);
      rect(g, 0, 56, GW, GH - 56, home ? '#7ab05a' : '#6e8a5a');
      holes.forEach((h) => drawHole(h, Math.min(1, h.t / 0.14)));
      if (flash > 0) rect(g, 0, 0, GW, GH, flashC);
      env.hud('\u2B50 ' + score, '\u23F1 ' + Math.ceil(time));
    });
  }

  /* =====================================================
     3) FLAPPY (condor: cumbre)
     ===================================================== */
  function flappy(env) {
    const HF = env.hard ? 1.2 : 1;
    const g = env.g, X = 30, GAP = env.hard ? 33 : 38, PW = 18;
    let y = 44, vy = 0, started = false, score = 0, scroll = 0, t = 0;
    const pipes = [];
    const flap = () => { started = true; vy = -125; env.beep(560, 0.06); };
    env.onTap(flap);
    env.onKey((k, d) => { if (d && (k === ' ' || k === 'ArrowUp')) flap(); });
    function drawPipe(p) {
      const x = Math.round(p.x), top = Math.round(p.gy), bot = Math.round(p.gy + GAP);
      rect(g, x, 0, PW, top, '#7a8494'); rect(g, x + PW - 4, 0, 4, top, '#5f6878'); rect(g, x, top - 4, PW, 4, '#f4f7fa');
      rect(g, x, bot, PW, 88 - bot, '#7a8494'); rect(g, x + PW - 4, bot, 4, 88 - bot, '#5f6878'); rect(g, x, bot, PW, 4, '#f4f7fa');
    }
    env.loop((dt) => {
      t += dt;
      if (started) {
        vy += 400 * dt; y += vy * dt; scroll += 40 * HF * dt;
        if (!pipes.length || pipes[pipes.length - 1].x < GW - 64) pipes.push({ x: GW + 4, gy: 12 + Math.random() * (88 - GAP - 24), passed: false });
        for (let i = pipes.length - 1; i >= 0; i--) {
          const p = pipes[i];
          p.x -= 40 * HF * dt;
          if (!p.passed && p.x + PW < X - 8) { p.passed = true; score++; env.beep(880, 0.07); }
          if (X + 8 > p.x && X - 8 < p.x + PW && (y - 9 < p.gy || y + 9 > p.gy + GAP)) { env.beep(140, 0.25); env.end(score); return; }
          if (p.x < -PW - 4) pipes.splice(i, 1);
        }
        if (y > 80 || y < 4) { env.beep(140, 0.25); env.end(score); return; }
      } else { y = 44 + Math.sin(t * 4) * 3; }
      backdrop(g, env.sk, scroll, 88);
      pipes.forEach(drawPipe);
      env.petDraw(X, y + 16, 1);
      if (!started) { rect(g, 22, 70, 84, 11, 'rgba(36,26,20,0.75)'); g.fillStyle = '#fff3dc'; g.fillRect(28, 74, 72, 1); }
      env.hud('\u2B50 ' + score, started ? '' : 'Toca para volar');
    });
  }

  /* =====================================================
     4) CATCH (guacamaya: caribe)
     ===================================================== */
  function catcher(env) {
    const g = env.g, pw = 32;
    const HF = env.hard ? 1.25 : 1;
    const gold = env.skinKey === 'eldorado';
    let px = GW / 2, tx = GW / 2, score = 0, time = 30, spawn = 0, stun = 0;
    const items = [], keys = {};
    env.onTap((x) => { tx = x; });
    env.onMove((x) => { tx = x; });
    env.onKey((k, d) => { if (k === 'ArrowLeft') keys.l = d; if (k === 'ArrowRight') keys.r = d; });
    env.loop((dt, now) => {
      time -= dt;
      if (time <= 0) { env.end(score); return; }
      if (keys.l) tx -= 80 * dt;
      if (keys.r) tx += 80 * dt;
      tx = Math.max(pw / 2, Math.min(GW - pw / 2, tx));
      px += (tx - px) * Math.min(1, dt * 12);
      spawn -= dt;
      if (spawn <= 0) {
        spawn = 0.45 + Math.random() * 0.4;
        const r = Math.random();
        items.push({ x: 6 + Math.random() * (GW - 12), y: -6, v: (32 + Math.random() * 28 + (30 - time) * 1.2) * HF, t: r < 0.62 ? 'fruit' : (r < 0.74 ? 'gold' : 'crab') });
      }
      stun = Math.max(0, stun - dt);
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        it.y += it.v * dt;
        if (it.y >= GH - 38 && it.y <= GH - 10 && Math.abs(it.x - px) < 15 && stun <= 0) {
          if (it.t === 'fruit') { score += 1; env.beep(660, 0.08); }
          else if (it.t === 'gold') { score += 3; env.beep(990, 0.12); }
          else { score = Math.max(0, score - 2); stun = 0.6; env.beep(140, 0.2); }
          items.splice(i, 1);
        } else if (it.y > GH + 4) items.splice(i, 1);
      }
      backdrop(g, env.sk, 0, 84);
      items.forEach((it) => {
        const x = Math.round(it.x), y = Math.round(it.y);
        if (gold && it.t === 'fruit') { disc(g, x, y + 3, 4, '#f6c344'); rect(g, x - 1, y + 1, 2, 4, '#b8851a'); rect(g, x - 2, y + 1, 1, 1, '#fff3a0'); }
        else if (gold && it.t === 'gold') { rect(g, x - 1, y - 1, 3, 9, '#2fa86f'); rect(g, x - 3, y + 2, 7, 3, '#2fa86f'); rect(g, x - 1, y + 1, 1, 1, '#c9f5d9'); }
        else if (gold && it.t === 'crab') { rect(g, x - 4, y + 1, 8, 5, '#6e737c'); rect(g, x - 3, y, 6, 2, '#9a9fa8'); }
        else if (it.t === 'fruit') { disc(g, x, y + 3, 4, '#f2a23a'); rect(g, x, y - 2, 2, 2, '#3d9a3d'); rect(g, x - 2, y + 1, 1, 1, '#ffe0a0'); }
        else if (it.t === 'gold') { disc(g, x, y + 3, 4, '#f6c344'); rect(g, x - 2, y + 1, 2, 2, '#fff3a0'); rect(g, x - 1, y - 3, 3, 2, '#4f9a4f'); }
        else { rect(g, x - 4, y + 1, 8, 4, '#d4584a'); rect(g, x - 6, y - 1, 3, 3, '#d4584a'); rect(g, x + 3, y - 1, 3, 3, '#d4584a'); rect(g, x - 2, y, 1, 1, '#2a1810'); rect(g, x + 1, y, 1, 1, '#2a1810'); }
      });
      env.petDraw(px, GH - 8, stun > 0 && Math.floor(now / 80) % 2 ? 0.4 : 1);
      env.hud('\u2B50 ' + score, '\u23F1 ' + Math.ceil(time));
    });
  }

  /* =====================================================
     5) LANES (capibara: humedal)
     ===================================================== */
  function lanes(env) {
    const g = env.g, LY = [26, 52, 78], X = 22;
    const HF = env.hard ? 1.2 : 1;
    let lane = 1, ly = LY[1], score = 0, lives = 3, speed = 48 * HF, spawn = 0.6, inv = 0, t = 0, scroll = 0;
    const items = [];
    env.onTap((x, y) => { lane = y < GH / 3 ? 0 : (y < (2 * GH) / 3 ? 1 : 2); });
    env.onKey((k, d) => { if (!d) return; if (k === 'ArrowUp') lane = Math.max(0, lane - 1); if (k === 'ArrowDown') lane = Math.min(2, lane + 1); });
    env.loop((dt) => {
      t += dt; scroll += speed * dt; speed = Math.min(115 * HF, (48 + t * 1.6) * HF);
      ly += (LY[lane] - ly) * Math.min(1, dt * 14);
      spawn -= dt;
      if (spawn <= 0) { items.push({ x: GW + 8, l: Math.floor(Math.random() * 3), k: Math.random() < 0.62 ? 'lily' : 'log' }); spawn = 0.55 + Math.random() * 0.5; }
      inv = Math.max(0, inv - dt);
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        it.x -= speed * dt;
        if (Math.abs(it.x - X) < 11 && Math.abs(LY[it.l] - ly) < 12) {
          if (it.k === 'lily') { score++; env.beep(700, 0.07); items.splice(i, 1); continue; }
          if (inv <= 0) { lives--; inv = 1; env.beep(140, 0.2); items.splice(i, 1); if (lives <= 0) { env.end(score); return; } continue; }
        }
        if (it.x < -20) items.splice(i, 1);
      }
      if (t >= 60) { env.end(score); return; }
      rect(g, 0, 0, GW, GH, '#6fb7d6');
      rect(g, 0, 0, GW, 8, env.sk.sky); rect(g, 0, GH - 6, GW, 6, '#4f8a4f');
      for (let l = 0; l < 3; l++) for (let x = -(Math.floor(scroll) % 24); x < GW; x += 24) rect(g, x + l * 8, LY[l] + 10, 8, 1, '#8fcfe6');
      items.forEach((it) => {
        const x = Math.round(it.x), y = LY[it.l];
        if (it.k === 'lily') { disc(g, x, y + 2, 6, '#4f9a4f'); rect(g, x - 1, y - 1, 3, 3, '#f0a0c0'); rect(g, x, y, 1, 1, '#f6c344'); }
        else { rect(g, x - 9, y - 2, 18, 8, '#6e4a2a'); rect(g, x - 9, y - 2, 18, 1, '#8f6a3a'); rect(g, x - 4, y + 1, 3, 2, '#5a3c1e'); rect(g, x + 4, y + 1, 3, 2, '#5a3c1e'); }
      });
      env.petDraw(X, ly + 18 + (Math.floor(t * 6) % 2), inv > 0 && Math.floor(t * 12) % 2 ? 0.4 : 1);
      env.hud('\u2B50 ' + score, '\u2764'.repeat(lives));
    });
  }

  /* =====================================================
     6) SWING (titi: amazonas) - lianas con buen tiempo
     ===================================================== */
  function swing(env) {
    const g = env.g, AX = 40, AY = -2, L = 52, NX = 92, th0 = 0.78, A = 1.0;
    const HF = env.hard ? 1.12 : 1;
    let t = 0, omega = 2.1 * HF, win = env.hard ? 0.26 : 0.3, score = 0, lives = 3, state = 'swing', anim = 0, shift = 0, from = null, fall = null;
    const pos = (a) => [AX + L * Math.sin(a), AY + L * Math.cos(a)];
    const angle = () => A * Math.sin(omega * t);
    function tap() {
      if (state !== 'swing') return;
      const a = angle(), da = A * omega * Math.cos(omega * t);
      from = pos(a);
      if (da > 0 && Math.abs(a - th0) <= win) { state = 'jump'; anim = 0; env.beep(880, 0.1); }
      else { state = 'fall'; fall = { x: from[0], y: from[1], vy: -30 }; env.beep(140, 0.25); }
    }
    env.onTap(tap);
    env.onKey((k, d) => { if (d && (k === ' ' || k === 'ArrowUp')) tap(); });
    function vine(ax, ay, px, py) {
      const n = 30;
      for (let i = 0; i <= n; i++) rect(g, ax + (px - ax) * (i / n), ay + (py - ay) * (i / n), 2, 2, i % 6 === 0 ? '#3f7a3f' : '#4f9a4f');
    }
    env.loop((dt) => {
      let p;
      if (state === 'swing') { t += dt; p = pos(angle()); }
      else if (state === 'jump') {
        anim += dt / 0.55;
        const u = Math.min(1, anim), tx = NX, ty = AY + L * 0.68;
        p = [from[0] + (tx - from[0]) * u, from[1] + (ty - from[1]) * u - Math.sin(u * Math.PI) * 14];
        if (u >= 1) { state = 'land'; anim = 0; }
      } else if (state === 'land') {
        anim += dt / 0.3;
        const u = Math.min(1, anim);
        p = [NX, AY + L * 0.68 + (L - L * 0.68) * u];
        if (u >= 1) { state = 'shift'; shift = 0; score++; omega = Math.min(3.4 * HF, omega + 0.09); win = Math.max(env.hard ? 0.1 : 0.12, (env.hard ? 0.26 : 0.3) - score * 0.015); }
      } else if (state === 'shift') {
        shift += dt / 0.45;
        const u = Math.min(1, shift);
        p = [NX - (NX - AX) * u, AY + L];
        if (u >= 1) { state = 'swing'; t = 0; }
      } else {
        fall.vy += 360 * dt; fall.y += fall.vy * dt;
        p = [fall.x, fall.y];
        if (fall.y > 84) {
          lives--;
          if (lives <= 0) { env.end(score); return; }
          state = 'swing'; t = 0;
        }
      }
      const off = state === 'shift' ? -(NX - AX) * Math.min(1, shift) : 0;
      backdrop(g, env.sk, 0, 84);
      rect(g, 0, 84, GW, GH - 84, '#5aa8c8'); rect(g, 0, 84, GW, 2, '#8fcfe6');
      // vinas
      let vx, vy;
      if (state === 'swing') { vx = p[0]; vy = p[1] - 2; }
      else if (state === 'jump') { vx = from[0]; vy = from[1] - 2; }
      else { vx = AX + off; vy = AY + L; }
      vine(AX + off, AY, vx, vy);
      const nxX = NX + off;
      if (nxX < GW + 4) { rect(g, nxX, 0, 2, L + 2, '#4f9a4f'); rect(g, nxX - 1, L - 6, 4, 2, '#3f7a3f'); }
      if (state === 'swing') {
        for (let a = th0 - win; a <= th0 + win; a += 0.04) { const q = pos(a); rect(g, q[0], q[1], 1, 1, '#f6c344'); }
        const q = pos(th0); disc(g, q[0] + 8, q[1], 2, 'rgba(246,195,68,0.8)');
      }
      env.petDraw(p[0], p[1] + 28, 1);
      env.hud('\u2B50 ' + score, '\u2764'.repeat(lives));
    });
  }

  /* =====================================================
     7) SIMON (loro: pacifico) - DOM
     ===================================================== */
  const PAD_COLORS = ['#e0505a', '#6aa7c9', '#86b86f', '#f5c842'];
  const PAD_FREQ = [330, 440, 550, 660];
  function simon(env, dom) {
    const pads = [0, 1, 2, 3].map((i) => dom.querySelector('#pad-' + i));
    let seq = [], pos = 0, accepting = false;
    const flash = (i, ms) => { pads[i].classList.add('lit'); env.beep(PAD_FREQ[i], ms / 1000); env.later(() => pads[i].classList.remove('lit'), ms); };
    function nextRound() {
      seq.push(Math.floor(Math.random() * 4));
      accepting = false;
      env.hud('Nivel ' + (seq.length - 1), 'Mira...');
      let t = 600;
      const GAPMS = env.hard ? 470 : 620, FL = env.hard ? 300 : 380;
      seq.forEach((v) => { env.later(() => flash(v, FL), t); t += GAPMS; });
      env.later(() => { pos = 0; accepting = true; env.hud('Nivel ' + (seq.length - 1), '\u00A1Tu turno!'); }, t);
    }
    pads.forEach((b, i) => {
      b.style.background = PAD_COLORS[i];
      b.onclick = () => {
        if (!accepting || !env.alive()) return;
        flash(i, 200);
        if (i === seq[pos]) {
          pos++;
          if (pos === seq.length) { accepting = false; env.hud('Nivel ' + seq.length, '\u00A1Bien!'); env.later(nextRound, 800); }
        } else {
          accepting = false;
          const score = seq.length - 1;
          env.hud('Nivel ' + score, 'Fallaste');
          env.later(() => env.end(score), 700);
        }
      };
    });
    nextRound();
  }

  /* =====================================================
     8) PAIRS (conejo: llanos) - DOM
     ===================================================== */
  function pairs(env, dom) {
    const syms = ['\uD83E\uDD55', '\uD83C\uDF3C', '\uD83C\uDF44', '\uD83D\uDC1E', '\uD83E\uDD8B', '\uD83C\uDF30'];
    const deck = syms.concat(syms).map((s) => ({ s, r: Math.random() })).sort((a, b) => a.r - b.r).map((o) => o.s);
    const grid = dom.querySelector('#pairs-grid');
    grid.textContent = '';
    let time = env.hard ? 38 : 45, found = 0, open = [], lock = false;
    const cards = deck.map((s, i) => {
      const b = document.createElement('button');
      b.className = 'pair-card';
      b.textContent = '\uD83D\uDC3E';
      grid.appendChild(b);
      return { b, s, done: false, up: false };
    });
    function hud() { env.hud('\u2B50 ' + found + '/6', '\u23F1 ' + time); }
    function finish() { env.end(found * 10 + (found === 6 ? time : 0)); }
    cards.forEach((c) => {
      c.b.onclick = () => {
        if (lock || c.done || c.up || !env.alive()) return;
        c.up = true; c.b.textContent = c.s; c.b.classList.add('up'); env.beep(500, 0.05);
        open.push(c);
        if (open.length === 2) {
          lock = true;
          const [a, b] = open;
          if (a.s === b.s) {
            a.done = b.done = true; a.b.classList.add('ok'); b.b.classList.add('ok'); found++; open = []; lock = false; env.beep(880, 0.1); hud();
            if (found === 6) env.later(finish, 500);
          } else {
            env.later(() => { a.up = b.up = false; a.b.textContent = b.b.textContent = '\uD83D\uDC3E'; a.b.classList.remove('up'); b.b.classList.remove('up'); open = []; lock = false; }, 650);
          }
        }
      };
    });
    hud();
    env.every(() => { time--; hud(); if (time <= 0) finish(); }, 1000);
  }

  /* =====================================================
     API
     ===================================================== */
  const ENGINES = { runner, whack, flappy, catch: catcher, lanes, swing, simon, pairs };
  MC.GAME_KIND_VIEW = { runner: 'canvas', whack: 'canvas', flappy: 'canvas', catch: 'canvas', lanes: 'canvas', swing: 'canvas', simon: 'simon', pairs: 'pairs' };
  MC.GAME_REWARD = { runner: 3, whack: 2, flappy: 5, catch: 2, lanes: 2.5, swing: 4, simon: 5, pairs: 0.5 };

  // api: { hud(l, r), beep(f, d), sprite(), onEnd(score) }
  MC.games = {
    start(kind, skin, cv, dom, api) {
      const env = makeEnv(cv, skin, api);
      const eng = ENGINES[kind];
      if (!eng) { setTimeout(() => api.onEnd(0), 0); return env; }
      if (kind === 'simon' || kind === 'pairs') eng(env, dom); else eng(env);
      return env;
    }
  };
})();
