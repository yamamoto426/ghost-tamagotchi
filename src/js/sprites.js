/* Monster-CO v6.0 - Sprites: chibi 16x16 (fases 1-4) y Golden 32x32 (fase 5) */
(function () {
  'use strict';
  const MC = window.MC;
  const SPECIES = MC.SPECIES;

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  /* =====================================================
     FASES 1-4: CHIBI 16x16 (cada caracter = 1 pixel)
     o contorno, b cuerpo, s secundario, l vientre, k ojos, w blanco,
     m boca, c mejilla, r rojo, y amarillo, u azul claro, a pico
     ===================================================== */
  const EARS = {
    pointy: ['..oo........oo..', '..oso......oso..', '..osbo....obso..', '...obbo..obbo...'],
    round:  ['................', '................', '...ooo....ooo...', '..obbbo..obbbo..'],
    tall:   ['...oooo..oooo...', '...olbo..oblo...', '...olbo..oblo...', '...olbo..oblo...'],
    crest:  ['................', '.......oo.......', '......oyyo......', '.....oyssyo.....']
  };
  const BASE = [
    '....oooooooo....', '...obbbbbbbbo...', '..obbbbbbbbbbo..', '..obbbbbbbbbbo..',
    '..obbbbbbbbbbo..', '..obbbbbbbbbbo..', '..obbbbbbbbbbo..', '..obbbllllbbbo..',
    '..obbllllllbbo..', '..obbllllllbbo..', '...oobbbbbboo...', '....oooooooo....'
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
  const GEM4   = [[7,5,'u'],[8,5,'u'],[7,6,'u']];

  function chibiGrid(sp, group, mood, blink) {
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
    putFace(cheeks); putFace(eyes); putFace(brows); putFace(mouth); putFace(tears);
    if (group >= 2) putFace(SCARF);
    if (group >= 4) putFace(GEM4);
    if (group >= 3) putAny(CROWN);
    return g;
  }

  function chibiPalette(sp) {
    return {
      o: sp.line || '#3b2418', b: sp.body, s: sp.sec, l: sp.belly,
      k: sp.dark ? '#f4efe6' : '#2a1810', w: sp.dark ? '#15100d' : '#fffdf5', m: '#2a1810',
      c: sp.cheek, r: '#e0505a', y: '#f6c344', u: '#7cc4f0', a: '#e08a2a'
    };
  }

  /* =====================================================
     FASE 5 GOLDEN: 32x32 mas parecido al animal real
     ===================================================== */
  const N = 32;
  const BASEPAL = { o: '#1a1210', m: '#1a1210', w: '#fffdf5', t: '#e8707a', u: '#7cc4f0', G: '#f6c344', H: '#fff3a0' };

  function newGrid() {
    const g = [];
    for (let y = 0; y < N; y++) g.push(new Array(N).fill(null));
    return g;
  }
  function put(g, x, y, c, only) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= N || y >= N) return;
    if (only && only.indexOf(g[y][x]) < 0) return;
    g[y][x] = c;
  }
  function E(g, cx, cy, rx, ry, c, only) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
        if (dx * dx + dy * dy <= 1) put(g, x, y, c, only);
      }
    }
  }
  function R(g, x, y, w, h, c, only) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(g, x + i, y + j, c, only);
  }
  function P(g, pts, c, only) {
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const px = x + 0.5, py = y + 0.5;
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) put(g, x, y, c, only);
      }
    }
  }
  function L(g, x0, y0, x1, y1, th, c, only) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      E(g, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, th / 2, th / 2, c, only);
    }
  }
  function dots(g, list, c, only) { list.forEach((p) => put(g, p[0], p[1], c, only)); }

  // Ojos segun estado de animo. x = columna izquierda de cada ojo (2 de ancho)
  function eyes(g, mood, blink, lx, rx, y, h) {
    [lx, rx].forEach((x) => {
      if (mood === 'happy') {
        put(g, x, y + h - 1, 'm'); put(g, x + 1, y + h - 2, 'm'); put(g, x + 2, y + h - 1, 'm');
      } else if (blink) {
        R(g, x, y + h - 1, 2, 1, 'm');
      } else {
        R(g, x, y, 2, h, 'm'); put(g, x, y, 'w');
      }
    });
    if (mood === 'sad') {
      dots(g, [[lx - 1, y - 2], [lx, y - 2], [lx + 1, y - 3], [rx + 2, y - 2], [rx + 1, y - 2], [rx, y - 3]], 'm');
      dots(g, [[lx, y + h], [lx, y + h + 1], [rx + 1, y + h], [rx + 1, y + h + 1]], 'u');
    } else if (mood === 'angry') {
      dots(g, [[lx - 1, y - 3], [lx, y - 3], [lx + 1, y - 2], [lx + 2, y - 2], [rx + 2, y - 3], [rx + 1, y - 3], [rx, y - 2], [rx - 1, y - 2]], 'm');
    }
  }
  function mouth(g, mood, my) {
    if (mood === 'happy') { R(g, 14, my, 4, 2, 'm'); dots(g, [[15, my + 1], [16, my + 1]], 't'); }
    else if (mood === 'sad') dots(g, [[14, my + 1], [15, my], [16, my], [17, my + 1]], 'm');
    else if (mood === 'angry') dots(g, [[14, my + 1], [15, my], [16, my + 1], [17, my]], 'm');
    else dots(g, [[14, my], [15, my + 1], [16, my + 1], [17, my]], 'm');
  }
  function goldCollar(g) {
    R(g, 11, 20, 10, 1, 'G', 'bld');
    put(g, 12, 20, 'H', 'G');
    R(g, 15, 21, 2, 2, 'G'); put(g, 15, 21, 'H');
  }
  function goldRing(g) {
    R(g, 11, 27, 4, 1, 'G'); R(g, 17, 27, 4, 1, 'G'); put(g, 11, 27, 'H'); put(g, 17, 27, 'H');
  }

  // Comunes de mamiferos sentados (cuerpo, patas)
  function legsAndPaws(g, bx, lx, rx, pawCol, w) {
    R(g, lx, 23, w, 7, bx); R(g, rx, 23, w, 7, bx);
    R(g, lx - 1, 28, w + 2, 3, bx); R(g, rx - 1, 28, w + 2, 3, bx);
    if (pawCol) { R(g, lx - 1, 29, w + 2, 2, pawCol); R(g, rx - 1, 29, w + 2, 2, pawCol); }
    dots(g, [[lx + 1, 30], [lx + 3, 30], [rx + 1, 30], [rx + 3, 30]], 'd');
  }

  const BIG = {};

  // El Guardian Dorado: igual que el jaguar pero dorado, con alas y gema en la frente
  // (se define despues de BIG.leopardo)

  BIG.leopardo = {
    pal: { b: '#e8a838', d: '#c27a22', l: '#fbe4b0', k: '#4a2a12', n: '#c05a50' },
    draw(mood, blink) {
      const g = newGrid();
      L(g, 23, 28, 28, 27, 3, 'b'); L(g, 28, 27, 30, 22, 3, 'b'); L(g, 30, 22, 28, 17, 3, 'b');
      E(g, 9.5, 26, 3.8, 4.5, 'b'); E(g, 22.5, 26, 3.8, 4.5, 'b');
      E(g, 16, 23.5, 8.5, 7, 'b'); E(g, 16, 25.5, 4.5, 5, 'l');
      legsAndPaws(g, 'b', 11, 17, 'l', 4);
      E(g, 16, 11, 10, 8, 'b'); E(g, 7.5, 14, 2.8, 3, 'b'); E(g, 24.5, 14, 2.8, 3, 'b');
      P(g, [[7, 9], [7, 1], [14, 4]], 'b'); P(g, [[25, 9], [25, 1], [18, 4]], 'b');
      P(g, [[8, 7], [8, 3], [12, 5]], 'l', 'b'); P(g, [[24, 7], [24, 3], [20, 5]], 'l', 'b');
      E(g, 16, 15.5, 5.5, 3.5, 'l'); E(g, 16, 18, 3, 2, 'l');
      // manchas (rosetas)
      dots(g, [[15, 4], [16, 4], [15, 5], [16, 5], [11, 6], [20, 6], [8, 11], [23, 11], [9, 15], [22, 15]], 'k', 'b');
      [[11, 21], [21, 21], [8, 26], [24, 26], [14, 19], [18, 19]].forEach((p) => {
        dots(g, [[p[0], p[1] - 1], [p[0] - 1, p[1]], [p[0] + 1, p[1]], [p[0], p[1] + 1]], 'k', 'bd');
      });
      dots(g, [[26, 27], [27, 28], [29, 24], [30, 21], [29, 18]], 'k', 'b');
      E(g, 28, 17, 1.6, 1.6, 'k');
      R(g, 15, 13, 2, 2, 'n'); dots(g, [[14, 13], [17, 13]], 'n');
      goldCollar(g);
      eyes(g, mood, blink, 10, 20, 9, 3);
      mouth(g, mood, 16);
      return g;
    }
  };

  BIG.oso = {
    pal: { b: '#3a3433', d: '#26211f', l: '#efe0c0', k: '#15100d', a: '#c9b48a', n: '#0b0808' },
    draw(mood, blink) {
      const g = newGrid();
      E(g, 24.5, 28, 1.6, 1.6, 'b');
      E(g, 9.5, 26, 4, 4.5, 'b'); E(g, 22.5, 26, 4, 4.5, 'b');
      E(g, 16, 23.5, 9.5, 7, 'b'); E(g, 16, 22, 3.6, 3.4, 'l'); R(g, 15, 23, 2, 4, 'l');
      legsAndPaws(g, 'b', 10, 17, null, 5);
      dots(g, [[11, 30], [13, 30], [18, 30], [20, 30]], 'l');
      E(g, 16, 11, 10, 8, 'b');
      E(g, 8, 4.5, 3.6, 3.6, 'b'); E(g, 24, 4.5, 3.6, 3.6, 'b');
      E(g, 8, 5, 1.8, 1.8, 'a'); E(g, 24, 5, 1.8, 1.8, 'a');
      E(g, 11, 11.5, 3.8, 3.8, 'l'); E(g, 21, 11.5, 3.8, 3.8, 'l');
      E(g, 16, 15.8, 4.6, 3.4, 'l');
      R(g, 15, 13, 2, 2, 'n'); dots(g, [[14, 13], [17, 13]], 'n');
      goldCollar(g);
      eyes(g, mood, blink, 10, 20, 10, 3);
      mouth(g, mood, 17);
      return g;
    }
  };

  BIG.capibara = {
    pal: { b: '#a8703c', d: '#8a5a2c', l: '#d4a574', k: '#5a3a1c', n: '#3a2410' },
    draw(mood, blink) {
      const g = newGrid();
      E(g, 16, 23.5, 11, 7, 'b'); E(g, 16, 26, 7, 4, 'l');
      R(g, 9, 26, 5, 5, 'b'); R(g, 18, 26, 5, 5, 'b'); R(g, 9, 29, 5, 2, 'd'); R(g, 18, 29, 5, 2, 'd');
      E(g, 16, 12, 9.5, 7.5, 'b'); E(g, 16, 15.5, 7, 4.5, 'b');
      E(g, 9, 6, 2.6, 2.6, 'b'); E(g, 23, 6, 2.6, 2.6, 'b'); E(g, 9, 6.4, 1.2, 1.2, 'd'); E(g, 23, 6.4, 1.2, 1.2, 'd');
      E(g, 16, 18, 4.5, 2.2, 'l');
      R(g, 13, 14, 2, 2, 'n'); R(g, 17, 14, 2, 2, 'n'); R(g, 15, 15, 2, 1, 'd');
      dots(g, [[8, 20], [10, 22], [22, 20], [24, 22], [16, 21], [13, 24], [19, 24]], 'd', 'b');
      goldCollar(g);
      eyes(g, mood, blink, 10, 20, 9, 2);
      mouth(g, mood, 18);
      return g;
    }
  };

  BIG.titi = {
    pal: { b: '#c9772e', d: '#a85d1e', l: '#ffe3b8', k: '#5a3014', n: '#3a1f0c' },
    draw(mood, blink) {
      const g = newGrid();
      L(g, 23, 27, 28, 28, 2.6, 'b'); L(g, 28, 28, 30, 23, 2.6, 'b'); L(g, 30, 23, 28, 18, 2.6, 'b'); L(g, 28, 18, 25, 17, 2.6, 'b');
      E(g, 25, 17, 1.5, 1.5, 'k');
      E(g, 16, 23.5, 7.5, 7, 'b'); E(g, 16, 25, 4.5, 5, 'l');
      E(g, 9, 25, 2.6, 5.5, 'b'); E(g, 23, 25, 2.6, 5.5, 'b');
      R(g, 7, 28, 4, 3, 'l'); R(g, 21, 28, 4, 3, 'l');
      R(g, 11, 27, 4, 4, 'b'); R(g, 17, 27, 4, 4, 'b'); R(g, 10, 29, 5, 2, 'l'); R(g, 17, 29, 5, 2, 'l');
      E(g, 16, 11, 9.5, 8, 'b'); E(g, 6.5, 11, 3, 3.2, 'w'); E(g, 25.5, 11, 3, 3.2, 'w');
      E(g, 16, 5, 6, 2.2, 'k');
      E(g, 16, 12.5, 6.8, 5.6, 'l');
      dots(g, [[15, 14], [16, 14]], 'n');
      goldCollar(g);
      eyes(g, mood, blink, 11, 19, 10, 3);
      mouth(g, mood, 16);
      return g;
    }
  };

  BIG.conejo = {
    pal: { b: '#f5b5d3', d: '#d98ab0', l: '#fff0f6', a: '#e8708f', k: '#c05a85', n: '#e0507a' },
    draw(mood, blink) {
      const g = newGrid();
      E(g, 25, 27, 2.6, 2.6, 'l');
      E(g, 9, 26.5, 4.2, 4.2, 'b'); E(g, 23, 26.5, 4.2, 4.2, 'b');
      E(g, 16, 23.5, 8, 7, 'b'); E(g, 16, 25.5, 4.5, 5, 'l');
      legsAndPaws(g, 'b', 11, 17, 'l', 4);
      E(g, 11.5, 6.5, 3, 7, 'b'); E(g, 20.5, 6.5, 3, 7, 'b');
      E(g, 11.5, 7, 1.4, 5, 'a', 'b'); E(g, 20.5, 7, 1.4, 5, 'a', 'b');
      E(g, 16, 14.5, 8.8, 6.6, 'b');
      E(g, 16, 17.5, 4.4, 2.8, 'l');
      R(g, 15, 15, 2, 1, 'n'); put(g, 14, 15, 'n'); put(g, 17, 15, 'n');
      R(g, 15, 19, 2, 2, 'w'); put(g, 16, 19, 'd', 'w');
      dots(g, [[6, 16], [5, 17], [26, 16], [27, 17]], 'k');
      goldCollar(g);
      eyes(g, mood, blink, 10, 20, 11, 3);
      if (mood === 'happy') R(g, 14, 17, 4, 1, 'm'); else dots(g, [[15, 17], [16, 17]], 'm');
      return g;
    }
  };

  BIG.pinscher = {
    pal: { b: '#3b2f2a', d: '#241a16', l: '#c27a30', k: '#15100d', n: '#0b0808' },
    draw(mood, blink) {
      const g = newGrid();
      E(g, 24.5, 28, 1.6, 2, 'b');
      E(g, 9.5, 26, 3.4, 4.5, 'b'); E(g, 22.5, 26, 3.4, 4.5, 'b');
      E(g, 16, 23.5, 7.5, 7, 'b'); E(g, 16, 21.5, 3.2, 3.2, 'l');
      legsAndPaws(g, 'b', 11, 18, 'l', 3);
      E(g, 16, 11.5, 9, 7.5, 'b');
      P(g, [[7, 9], [9, -1], [14, 4]], 'b'); P(g, [[25, 9], [23, -1], [18, 4]], 'b');
      P(g, [[9, 6], [10, 2], [12, 5]], 'd', 'b'); P(g, [[23, 6], [22, 2], [20, 5]], 'd', 'b');
      E(g, 16, 16, 5, 3.5, 'l');
      R(g, 15, 13, 2, 2, 'n'); dots(g, [[14, 13], [17, 13]], 'n');
      R(g, 9, 7, 3, 1, 'l'); R(g, 20, 7, 3, 1, 'l');
      dots(g, [[8, 14], [9, 15], [23, 14], [22, 15]], 'l', 'b');
      goldCollar(g);
      eyes(g, mood, blink, 10, 20, 9, 3);
      mouth(g, mood, 17);
      return g;
    }
  };

  BIG.pitbull = {
    pal: { b: '#8a94a3', d: '#6a7483', l: '#f3f4f6', k: '#3a4150', n: '#2a2a30' },
    draw(mood, blink) {
      const g = newGrid();
      E(g, 25, 27.5, 2.2, 2.8, 'b');
      E(g, 9, 26, 3.8, 4.5, 'b'); E(g, 23, 26, 3.8, 4.5, 'b');
      E(g, 16, 23.5, 9.5, 7, 'b'); E(g, 16, 23.5, 4, 5, 'l');
      legsAndPaws(g, 'b', 10, 17, 'l', 5);
      E(g, 16, 11.5, 10.5, 8, 'b');
      P(g, [[7, 8], [5, 2], [12, 5]], 'b'); P(g, [[25, 8], [27, 2], [20, 5]], 'b');
      P(g, [[8, 7], [7, 4], [10, 5]], 'd', 'b'); P(g, [[24, 7], [25, 4], [22, 5]], 'd', 'b');
      E(g, 16, 15.8, 6, 4, 'l'); E(g, 11, 17, 2.2, 2.2, 'l'); E(g, 21, 17, 2.2, 2.2, 'l');
      E(g, 16, 6.5, 1.5, 3, 'l', 'b');
      R(g, 14, 13, 4, 2, 'n'); dots(g, [[13, 13], [18, 13]], 'n', 'l');
      goldCollar(g);
      eyes(g, mood, blink, 9, 21, 9, 3);
      mouth(g, mood, 17);
      return g;
    }
  };

  // ----- Aves -----
  BIG.guacamaya = {
    pal: { b: '#d62d2d', d: '#a81e1e', l: '#e8553f', a: '#2563eb', c: '#f6c344', q: '#e8e4dc', f: '#6b7280', k: '#7a1414' },
    draw(mood, blink) {
      const g = newGrid();
      P(g, [[13, 22], [19, 22], [21, 31], [11, 31]], 'b');
      P(g, [[11, 28], [21, 28], [21, 31], [11, 31]], 'a', 'b');
      R(g, 15, 24, 2, 7, 'd', 'ba');
      E(g, 16, 18.5, 7.4, 9, 'b'); E(g, 16, 20.5, 4.2, 6, 'l');
      E(g, 10, 19, 3.4, 8.2, 'c'); E(g, 22, 19, 3.4, 8.2, 'c');
      R(g, 6, 22, 9, 9, 'a', 'c'); R(g, 17, 22, 9, 9, 'a', 'c');
      R(g, 6, 15, 9, 3, 'b', 'c'); R(g, 17, 15, 9, 3, 'b', 'c');
      E(g, 16, 9, 7, 6.6, 'b');
      E(g, 16, 10.5, 4.9, 3.8, 'w');
      dots(g, [[13, 12], [14, 12], [18, 12], [19, 12]], 'k', 'w');
      R(g, 14, 10, 5, 4, 'q'); R(g, 15, 14, 4, 2, 'q'); put(g, 16, 16, 'q'); put(g, 16, 17, 'm');
      R(g, 15, 15, 3, 1, 'm');
      R(g, 12, 28, 3, 2, 'f'); R(g, 17, 28, 3, 2, 'f');
      goldRing(g);
      eyes(g, mood, blink, 11, 19, 7, 2);
      return g;
    }
  };

  BIG.loro = {
    pal: { b: '#2fa84f', d: '#1f7a3a', l: '#7fd69a', a: '#2563eb', c: '#f6c344', r: '#e0505a', q: '#9ca3af', f: '#e0903a' },
    draw(mood, blink) {
      const g = newGrid();
      P(g, [[13, 22], [19, 22], [20, 30], [12, 30]], 'b'); P(g, [[12, 27], [20, 27], [20, 30], [12, 30]], 'a', 'b');
      E(g, 16, 18.5, 6.8, 8.6, 'b'); E(g, 16, 20, 4, 5.8, 'l');
      E(g, 10.5, 19, 3.2, 7.6, 'd'); E(g, 21.5, 19, 3.2, 7.6, 'd');
      R(g, 7, 24, 7, 6, 'a', 'd'); R(g, 18, 24, 7, 6, 'a', 'd');
      E(g, 16, 9, 6.6, 6.2, 'b');
      E(g, 16, 4.8, 4.2, 2.2, 'r', 'b');
      E(g, 11, 12, 2.2, 2, 'c'); E(g, 21, 12, 2.2, 2, 'c');
      R(g, 14, 10, 4, 3, 'q'); R(g, 15, 13, 3, 2, 'q'); put(g, 16, 15, 'm');
      R(g, 12, 27, 3, 2, 'f'); R(g, 17, 27, 3, 2, 'f');
      goldRing(g);
      eyes(g, mood, blink, 11, 19, 7, 2);
      return g;
    }
  };

  BIG.condor = {
    pal: { b: '#2a3441', d: '#1a222c', l: '#e5e7eb', a: '#d9776a', q: '#d8d0b8', f: '#6b7280', r: '#e0505a' },
    draw(mood, blink) {
      const g = newGrid();
      P(g, [[12, 24], [20, 24], [21, 30], [11, 30]], 'b'); R(g, 11, 29, 10, 1, 'l', 'b');
      E(g, 16, 19.5, 8.6, 9.5, 'b');
      E(g, 9.6, 21, 4, 8.5, 'd'); E(g, 22.4, 21, 4, 8.5, 'd');
      R(g, 6, 27, 8, 2, 'l', 'd'); R(g, 18, 27, 8, 2, 'l', 'd'); R(g, 6, 22, 8, 1, 'b', 'd'); R(g, 18, 22, 8, 1, 'b', 'd');
      E(g, 16, 14, 7.4, 3.4, 'l');
      dots(g, [[10, 16], [13, 17], [16, 17], [19, 17], [22, 16]], 'l');
      E(g, 16, 8.6, 4, 5.4, 'a'); E(g, 16, 3.4, 1.6, 2, 'r');
      R(g, 14, 10, 4, 3, 'q'); R(g, 15, 13, 3, 2, 'q'); put(g, 16, 15, 'm'); put(g, 15, 14, 'm');
      R(g, 12, 28, 3, 2, 'f'); R(g, 17, 28, 3, 2, 'f');
      goldRing(g);
      eyes(g, mood, blink, 12, 18, 7, 2);
      return g;
    }
  };

  BIG.dorado = {
    pal: { b: '#f6c344', d: '#c9951a', l: '#fff3a0', k: '#8a5a0a', n: '#d4584a', a: '#ffe27a', e: '#2fa86f' },
    draw(mood, blink) {
      const g = BIG.leopardo.draw(mood, blink);
      P(g, [[7, 18], [1, 9], [2, 20], [6, 25]], 'a', [null]);
      P(g, [[25, 18], [31, 9], [30, 20], [26, 25]], 'a', [null]);
      L(g, 4, 12, 4, 20, 1, 'd', ['a']); L(g, 28, 12, 28, 20, 1, 'd', ['a']);
      dots(g, [[15, 5], [16, 5], [15, 6], [16, 6]], 'e');
      return g;
    }
  };

  function finishGrid(g) {
    const out = g.map((r) => r.slice());
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        if (g[y][x] !== null) continue;
        const nb = [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]];
        for (let i = 0; i < nb.length; i++) {
          const nx = nb[i][0], ny = nb[i][1];
          if (nx >= 0 && ny >= 0 && nx < N && ny < N && g[ny][nx] !== null) { out[y][x] = 'o'; break; }
        }
      }
    }
    for (let y = 0; y < N - 1; y++) {
      for (let x = 0; x < N - 1; x++) {
        if (out[y][x] === 'b' && (out[y][x + 1] === 'o' || out[y + 1][x] === 'o')) out[y][x] = 'd';
      }
    }
    return out;
  }

  /* =====================================================
     API publica
     ===================================================== */
  const EGG = [
    '................', '......oooo......', '.....obbbbo.....', '....obbbbbbo....',
    '...obbbllbbbo...', '...obbllllbbo...', '..obbbbllbbbbo..', '..obbsbbbbbsbo..',
    '..obbkbbbbkbbo..', '..obbbsbbbsbbo..', '..obbbbbbbbbbo..', '...obbbbbbbbo...',
    '...obbbbbbbbo...', '....oobbbboo....', '.....oooooo.....', '................'
  ];
  const cache = new Map();

  // size: 16 (fases 1-4) o 32 (fase 5)
  MC.spriteSize = (stage) => (stage >= 5 ? 32 : 16);

  MC.getSprite = function (key, stage, mood, blink, white) {
    const sp = SPECIES[key] || SPECIES.leopardo;
    const group = Math.min(stage, 5);
    const ck = key + '|' + group + '|' + mood + '|' + (blink ? 1 : 0) + '|' + (white ? 1 : 0);
    if (cache.has(ck)) return cache.get(ck);

    let grid, pal, size;
    if (key === 'dorado' && group === 1) {
      size = 16;
      grid = EGG.map((r) => r.split(''));
      pal = chibiPalette(sp);
    } else if (group >= 5 && BIG[key]) {
      size = 32;
      grid = finishGrid(BIG[key].draw(mood, blink));
      pal = Object.assign({}, BASEPAL, BIG[key].pal);
    } else {
      size = 16;
      grid = chibiGrid(sp, Math.min(group, 4), mood, blink);
      pal = chibiPalette(sp);
    }
    const c = makeCanvas(size, size);
    const ctx = c.getContext('2d');
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const ch = grid[y][x];
        if (ch && ch !== '.' && pal[ch]) {
          ctx.fillStyle = white ? '#ffffff' : pal[ch];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
    cache.set(ck, c);
    return c;
  };
})();
