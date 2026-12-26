/* Monster-CO v6.0 - Cuartos: cada monster vive en su propio entorno */
(function () {
  'use strict';
  const MC = window.MC;
  const W = MC.W, H = MC.H, WALL_Y = MC.WALL_Y;

  function px(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
  function ell(g, cx, cy, rx, ry, c) {
    g.fillStyle = c;
    for (let dy = -ry; dy <= ry; dy++) {
      const t = ry ? dy / ry : 0;
      const hw = Math.round(rx * Math.sqrt(1 - t * t));
      g.fillRect(cx - hw, cy + dy, hw * 2, 1);
    }
  }
  MC.px = px;
  MC.ell = ell;

  // wall: estilo de pared | floor: estilo de piso | view: paisaje de ventana y cuadro
  const ROOMS = {
    selva: {
      wall: '#8fae7a', wall2: '#7d9c69', wallStyle: 'leaf', base: '#5a4a2a',
      floor: '#7a5230', floor2: '#5e3d22', floorHi: '#8f6238', floorStyle: 'planks',
      rug: ['#6fa56f', '#3f7a4f', '#2f5f3c'],
      view: { type: 'hills', sky: '#a9d3a8', far: '#6fa56f', near: '#3f7a4f', sun: '#fff2b8' },
      fire: { base: '#a8603f', mortar: '#7d4630', mantel: '#5e4a2a', hl: '#8a6a3c' },
      shelf: { wood: '#5a4326', dark: '#33261a', board: '#4a3720', hl: '#7a5c34' },
      items: ['mask', 'vines']
    },
    montana: {
      wall: '#a4adb7', wall2: '#8f98a3', wallStyle: 'stone', base: '#6b7480',
      floor: '#6b7480', floor2: '#4f5863', floorHi: '#7b8590', floorStyle: 'tiles',
      rug: ['#e0a23a', '#b0433a', '#3a7a8a'],
      view: { type: 'peaks', sky: '#bcd0e2', far: '#8fa3b8', near: '#6d8299', sun: '#fff7d6' },
      fire: { base: '#8d8f96', mortar: '#6b6e76', mantel: '#5a5d66', hl: '#a9acb4' },
      shelf: { wood: '#6e4223', dark: '#3d2415', board: '#5e3720', hl: '#8a5530' },
      items: ['banner', 'pennant']
    },
    cumbre: {
      wall: '#c3d2e4', wall2: '#b3c4d9', wallStyle: 'plain', base: '#8a93a3',
      floor: '#8a8f98', floor2: '#6e737c', floorHi: '#9ca1aa', floorStyle: 'stone',
      rug: ['#e5eaf2', '#9fb4cc', '#c5d3e4'],
      view: { type: 'peaks', sky: '#cfe3f5', far: '#9db4cc', near: '#7a93ad', sun: '#ffffff', clouds: true },
      fire: { base: '#9a9da6', mortar: '#767a84', mantel: '#63666f', hl: '#b4b7c0' },
      shelf: { wood: '#7a6a58', dark: '#463c32', board: '#5f5246', hl: '#9a8a76' },
      items: ['feather', 'pennant']
    },
    caribe: {
      wall: '#7fcfd0', wall2: '#6bbcbd', wallStyle: 'wave', base: '#d9c27a',
      floor: '#e6cf8f', floor2: '#d4b872', floorHi: '#f0dca4', floorStyle: 'sand',
      rug: ['#fbe4b0', '#f2b54a', '#e07a3a'],
      view: { type: 'sea', sky: '#a8dcea', far: '#4fb3c9', near: '#e8d28a', sun: '#fff2b8' },
      fire: { base: '#c98f5a', mortar: '#a8703c', mantel: '#8a5a2b', hl: '#e0b07a' },
      shelf: { wood: '#9a6a3a', dark: '#5a3c20', board: '#7e5430', hl: '#c4905a' },
      items: ['lifering', 'palm']
    },
    humedal: {
      wall: '#c9c28c', wall2: '#b5ad78', wallStyle: 'reeds', base: '#8a7a4a',
      floor: '#a88a58', floor2: '#8a6e42', floorHi: '#bf9f68', floorStyle: 'planks',
      rug: ['#d9c9a0', '#b8a070', '#8f7a50'],
      view: { type: 'sea', sky: '#bfe0c9', far: '#5aa88a', near: '#7a9a4a', sun: '#fff2b8' },
      fire: { base: '#a0714a', mortar: '#7a5234', mantel: '#6a4a2a', hl: '#c4905a' },
      shelf: { wood: '#8a6a3a', dark: '#4a3820', board: '#6e5430', hl: '#b89458' },
      items: ['cattails', 'puddle']
    },
    lluvia: {
      wall: '#6fb59a', wall2: '#5ea286', wallStyle: 'rain', base: '#3f6a56',
      floor: '#5a7a5a', floor2: '#456245', floorHi: '#6c8c6c', floorStyle: 'planks',
      rug: ['#8fd0c0', '#3f9a8a', '#2f6a60'],
      view: { type: 'hills', sky: '#a9d4c4', far: '#4f9a86', near: '#2f7a6a', sun: '#f4f1c8', rain: true },
      fire: { base: '#8a6a50', mortar: '#6a4e3a', mantel: '#4e3c2c', hl: '#a88a6a' },
      shelf: { wood: '#4e6a4a', dark: '#2a3a28', board: '#3e5a3a', hl: '#6e8e66' },
      items: ['umbrella', 'drops']
    },
    amazonas: {
      wall: '#b9a06a', wall2: '#a28a58', wallStyle: 'bark', base: '#5a3c1e',
      floor: '#7a5a30', floor2: '#5e4424', floorHi: '#8f6a3a', floorStyle: 'leaves',
      rug: ['#6fa56f', '#c9b03a', '#3f7a4f'],
      view: { type: 'hills', sky: '#b8dcae', far: '#5a9a5a', near: '#2f6a3a', sun: '#fff2b8' },
      fire: { base: '#9a6040', mortar: '#744530', mantel: '#5a3c1e', hl: '#b88050' },
      shelf: { wood: '#6a4a26', dark: '#38261a', board: '#563a1e', hl: '#8a6a3a' },
      items: ['bananas', 'vines']
    },
    llanos: {
      wall: '#f0d9a8', wall2: '#e4cb94', wallStyle: 'plain', base: '#b8924a',
      floor: '#8fae4a', floor2: '#779a3a', floorHi: '#a4c25a', floorStyle: 'grass',
      rug: ['#c9a040', '#e0c060', '#f0dc90'],
      view: { type: 'hills', sky: '#f2cf9a', far: '#c9a24a', near: '#8f9a3a', sun: '#ffd27a', big: true },
      fire: { base: '#c07a4a', mortar: '#965a34', mantel: '#7a4a2a', hl: '#dca070' },
      shelf: { wood: '#9a6a3a', dark: '#5a3c20', board: '#7e5430', hl: '#c4905a' },
      items: ['carrot', 'hay']
    },
    hogar: {
      wall: '#d8b890', wall2: '#cba67c', wallStyle: 'plaster', base: '#8f3f2b',
      floor: '#b4553a', floor2: '#8f3f2b', floorHi: '#c46a4a', floorStyle: 'tiles',
      rug: ['#2f7a8a', '#e0a23a', '#b0433a'],
      view: { type: 'peaks', sky: '#b8d4e8', far: '#7a9a6a', near: '#5a7a4a', sun: '#fff7d6' },
      fire: { base: '#b0603f', mortar: '#8b4a32', mantel: '#7a4a2a', hl: '#a06a3c' },
      shelf: { wood: '#6e4223', dark: '#3d2415', board: '#5e3720', hl: '#8a5530' },
      items: ['pots', 'pennant']
    },
    eldorado: {
      wall: '#2f4a4a', wall2: '#264040', wallStyle: 'stone', base: '#8a6a1a',
      floor: '#b8851a', floor2: '#8a5f10', floorHi: '#e0b040', floorStyle: 'tiles',
      rug: ['#f6c344', '#2f7a6a', '#fff3a0'],
      view: { type: 'sea', sky: '#a8d4c8', far: '#2f8a7a', near: '#e0b040', sun: '#fff3a0' },
      fire: { base: '#c9951a', mortar: '#8a6a10', mantel: '#8a5f10', hl: '#f6d070' },
      shelf: { wood: '#8a6a10', dark: '#4a3a0a', board: '#6e5410', hl: '#e0b040' },
      items: ['banner', 'pennant']
    },
    costa: {
      wall: '#8fc0c9', wall2: '#7fb0ba', wallStyle: 'planksV', base: '#5a7a84',
      floor: '#8f8a80', floor2: '#757068', floorHi: '#a29d92', floorStyle: 'planks',
      rug: ['#d9c9a0', '#b8a070', '#e8dcb8'],
      view: { type: 'sea', sky: '#a8dcea', far: '#3f9ab8', near: '#e8d28a', sun: '#fff2b8' },
      fire: { base: '#8a8f96', mortar: '#6a6f76', mantel: '#5a5f66', hl: '#a9aeb6' },
      shelf: { wood: '#7a8a8a', dark: '#3e4a4a', board: '#5e6e6e', hl: '#9aaaaa' },
      items: ['surfboard', 'anchor']
    }
  };
  MC.ROOMS = ROOMS;

  function landscape(g, x, y, w, h, v) {
    px(g, x, y, w, h, v.sky);
    if (v.big) { ell(g, x + w - 8, y + 6, 5, 5, v.sun); } else { px(g, x + w - 9, y + 3, 4, 4, v.sun); }
    if (v.clouds) {
      px(g, x + 3, y + 4, 7, 2, '#ffffff'); px(g, x + 5, y + 3, 4, 1, '#ffffff');
      px(g, x + w - 14, y + 9, 8, 2, '#ffffff');
    }
    if (v.type === 'peaks') {
      for (let i = 0; i < w; i++) {
        const hh = 5 + (8 - Math.abs((i % 16) - 8));
        px(g, x + i, y + h - hh, 1, hh, v.far);
        if (hh > 11) px(g, x + i, y + h - hh, 1, 2, '#f4f7fa');
      }
      for (let i = 0; i < w; i++) px(g, x + i, y + h - 3 - Math.round(Math.sin(i / 3)), 1, 4, v.near);
    } else if (v.type === 'sea') {
      const top = y + Math.round(h * 0.55);
      px(g, x, top, w, h - Math.round(h * 0.55), v.far);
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
    if (v.rain) for (let i = 1; i < w; i += 4) for (let j = (i * 3) % 7; j < h - 2; j += 7) px(g, x + i, y + j, 1, 3, '#e8f4f8');
  }

  MC.landscape = landscape;

  function paintWall(g, r) {
    px(g, 0, 0, W, WALL_Y, r.wall);
    const s = r.wallStyle;
    if (s === 'stone') {
      for (let y = 5, row = 0; y < WALL_Y - 4; y += 8, row++) {
        px(g, 0, y, W, 1, r.wall2);
        for (let x = (row % 2) * 8; x < W; x += 16) px(g, x, y, 1, 8, r.wall2);
      }
    } else if (s === 'leaf') {
      for (let i = 0; i < 46; i++) { const x = (i * 37) % W, y = ((i * 53) % 58) + 6; px(g, x, y, 2, 1, r.wall2); px(g, x + 1, y + 1, 1, 1, r.wall2); }
    } else if (s === 'wave') {
      for (let y = 8; y < WALL_Y - 4; y += 9) for (let x = 0; x < W; x += 6) px(g, x, y + ((x / 6) % 2), 3, 1, r.wall2);
    } else if (s === 'reeds') {
      for (let x = 2; x < W; x += 5) px(g, x, 6, 1, WALL_Y - 10, r.wall2);
    } else if (s === 'rain') {
      for (let i = 0; i < 34; i++) { const x = (i * 29) % W, y = ((i * 47) % 54) + 6; px(g, x, y, 1, 3, r.wall2); }
    } else if (s === 'bark') {
      for (let x = 1; x < W; x += 6) { px(g, x, 5, 1, WALL_Y - 9, r.wall2); px(g, x + 2, 12 + (x % 5) * 4, 1, 6, r.wall2); }
    } else if (s === 'plaster') {
      for (let i = 0; i < 40; i++) px(g, (i * 41) % W, ((i * 31) % 58) + 6, 2, 1, r.wall2);
    } else if (s === 'planksV') {
      for (let x = 0; x < W; x += 8) px(g, x, 5, 1, WALL_Y - 9, r.wall2);
    } else {
      for (let i = 0; i < 40; i++) px(g, (i * 37) % W, ((i * 53) % 58) + 6, 1, 1, r.wall2);
    }
    px(g, 0, WALL_Y - 4, W, 4, r.base);
    px(g, 0, WALL_Y - 4, W, 1, r.floorHi);
  }

  function paintFloor(g, r) {
    const fh = H - WALL_Y;
    px(g, 0, WALL_Y, W, fh, r.floor);
    const st = r.floorStyle;
    if (st === 'tiles') {
      for (let y = WALL_Y, row = 0; y < H; y += 7, row++) {
        px(g, 0, y, W, 1, r.floor2);
        for (let x = (row % 2) * 8; x < W; x += 16) px(g, x, y, 1, 7, r.floor2);
      }
    } else if (st === 'sand') {
      for (let i = 0; i < 90; i++) px(g, (i * 53) % W, WALL_Y + 2 + ((i * 17) % (fh - 3)), 1, 1, i % 3 ? r.floor2 : r.floorHi);
    } else if (st === 'grass') {
      for (let i = 0; i < 60; i++) { const x = (i * 47) % W, y = WALL_Y + 3 + ((i * 19) % (fh - 6)); px(g, x, y, 1, 2, r.floor2); px(g, x + 1, y + 1, 1, 1, r.floorHi); }
    } else if (st === 'stone') {
      for (let y = WALL_Y, row = 0; y < H; y += 9, row++) {
        px(g, 0, y, W, 1, r.floor2);
        for (let x = (row % 2) * 12; x < W; x += 24) px(g, x, y, 1, 9, r.floor2);
      }
    } else if (st === 'leaves') {
      for (let y = WALL_Y, row = 0; y < H; y += 6, row++) { px(g, 0, y, W, 1, r.floor2); px(g, 0, y + 1, W, 1, r.floorHi); }
      for (let i = 0; i < 26; i++) { const x = (i * 43) % W, y = WALL_Y + 3 + ((i * 13) % (fh - 6)); px(g, x, y, 3, 1, '#6a9a3a'); px(g, x + 1, y + 1, 1, 1, '#4f7a2a'); }
    } else {
      for (let y = WALL_Y, row = 0; y < H; y += 6, row++) {
        px(g, 0, y, W, 1, r.floor2);
        px(g, 0, y + 1, W, 1, r.floorHi);
        const off = (row % 2) * 16;
        for (let x = off; x < W; x += 32) px(g, x, y, 1, 6, r.floor2);
      }
    }
  }

  const ITEMS = {
    mask(g) { px(g, 36, 20, 7, 10, '#7a4a2a'); px(g, 37, 22, 2, 2, '#f5c842'); px(g, 40, 22, 2, 2, '#f5c842'); px(g, 38, 26, 3, 2, '#3a2010'); px(g, 36, 20, 7, 1, '#a06a3c'); },
    vines(g) { [36, 42, 85, 89].forEach((x, i) => { const len = 10 + i * 5; px(g, x, 5, 1, len, '#4f8a4f'); for (let k = 3; k < len; k += 5) px(g, x + (k % 2 ? 1 : -1), 5 + k, 2, 2, '#6fb06f'); }); },
    banner(g) { px(g, 36, 18, 8, 16, '#b0433a'); px(g, 36, 22, 8, 2, '#e0a23a'); px(g, 36, 27, 8, 2, '#3a7a8a'); px(g, 36, 18, 8, 1, '#5a3a20'); px(g, 36, 34, 2, 2, '#b0433a'); px(g, 42, 34, 2, 2, '#b0433a'); },
    pennant(g) { px(g, 85, 20, 1, 22, '#6e4a2a'); px(g, 86, 21, 4, 1, '#e0a23a'); px(g, 86, 22, 3, 1, '#e0a23a'); px(g, 86, 23, 2, 1, '#e0a23a'); px(g, 86, 28, 4, 1, '#b0433a'); px(g, 86, 29, 3, 1, '#b0433a'); px(g, 86, 30, 2, 1, '#b0433a'); },
    feather(g) { px(g, 39, 18, 1, 20, '#6e5a4a'); for (let i = 0; i < 16; i += 2) { px(g, 36 + (i % 4 ? 0 : 1), 20 + i, 3, 1, '#2a3441'); px(g, 40, 20 + i, 3, 1, '#2a3441'); } },
    lifering(g) { ell(g, 39, 30, 6, 6, '#e8e4dc'); ell(g, 39, 30, 3, 3, '#7fcfd0'); px(g, 33, 30, 3, 1, '#d62d2d'); px(g, 43, 30, 3, 1, '#d62d2d'); px(g, 39, 24, 1, 3, '#d62d2d'); px(g, 39, 34, 1, 3, '#d62d2d'); },
    palm(g) { px(g, 86, 5, 1, 16, '#6a4a2a'); [[84, 5], [88, 5], [82, 8], [90, 8]].forEach((p) => { px(g, p[0], p[1], 5, 1, '#3f8a4f'); px(g, p[0] + 1, p[1] + 1, 3, 1, '#4f9a5f'); }); },
    cattails(g) { [36, 39, 42].forEach((x, i) => { px(g, x, 24 + i * 2, 1, 22 - i * 2, '#7a8a3a'); px(g, x - 1, 22 + i * 2, 3, 6, '#6a4a2a'); }); },
    puddle(g) { ell(g, 30, 94, 14, 4, '#5aa8c8'); ell(g, 30, 94, 10, 2, '#8fcfe6'); ell(g, 34, 94, 3, 1, '#4f9a4a'); },
    umbrella(g) { ell(g, 39, 24, 7, 4, '#d4584a'); px(g, 32, 24, 15, 3, '#d4584a'); px(g, 39, 24, 1, 14, '#5a3a20'); px(g, 39, 36, 3, 1, '#5a3a20'); px(g, 36, 22, 1, 5, '#e8786a'); px(g, 41, 22, 1, 5, '#e8786a'); },
    drops(g) { [[86, 16], [89, 24], [85, 32], [88, 40]].forEach((p) => { px(g, p[0], p[1], 1, 2, '#e8f4f8'); px(g, p[0] - 1, p[1] + 2, 3, 1, '#e8f4f8'); }); },
    bananas(g) { px(g, 39, 5, 1, 14, '#4f8a4f'); [[37, 19], [40, 19], [38, 22], [41, 22]].forEach((p) => { px(g, p[0], p[1], 2, 6, '#f6c344'); px(g, p[0], p[1] + 5, 2, 1, '#6a4a2a'); }); },
    carrot(g) { P3(g, 39, 22, 5, 14, '#e8903d'); px(g, 37, 19, 1, 4, '#4f9a4f'); px(g, 39, 18, 1, 5, '#4f9a4f'); px(g, 41, 19, 1, 4, '#4f9a4f'); },
    hay(g) { ell(g, 87, 36, 5, 6, '#e0c060'); for (let i = 0; i < 6; i++) px(g, 83 + i * 2, 31 + (i % 3) * 3, 3, 1, '#b89440'); },
    pots(g) { [[35, 34], [41, 34]].forEach((p) => { px(g, p[0], p[1], 5, 5, '#b4553a'); px(g, p[0], p[1], 5, 1, '#d4755a'); px(g, p[0] + 1, p[1] - 3, 1, 3, '#4f8a4f'); px(g, p[0] + 3, p[1] - 4, 1, 4, '#4f8a4f'); px(g, p[0], p[1] - 5, 2, 2, '#e0505a'); px(g, p[0] + 3, p[1] - 6, 2, 2, '#e0505a'); }); },
    surfboard(g) { ell(g, 87, 32, 3, 12, '#f6c344'); px(g, 87, 21, 1, 22, '#d4584a'); px(g, 85, 30, 5, 1, '#ffffff'); },
    anchor(g) { px(g, 39, 22, 1, 14, '#2a3a4a'); px(g, 36, 25, 7, 1, '#2a3a4a'); px(g, 36, 34, 7, 1, '#2a3a4a'); px(g, 35, 32, 1, 3, '#2a3a4a'); px(g, 43, 32, 1, 3, '#2a3a4a'); px(g, 38, 20, 3, 2, '#2a3a4a'); }
  };
  // pequeno triangulo hacia abajo (zanahoria)
  function P3(g, x, y, w, h, c) {
    g.fillStyle = c;
    for (let j = 0; j < h; j++) {
      const ww = Math.max(1, Math.round(w * (1 - j / h)));
      g.fillRect(x + Math.floor((w - ww) / 2), y + j, ww, 1);
    }
  }


  /* ====== HABITAT: donde viven libres los monsters Golden ====== */
  const HAB = {
    selva:    { ground: '#4f8a4f', g2: '#3f7a3f', tree: 'broad',  tc: '#2f6a3a', tc2: '#4f9a4f' },
    montana:  { ground: '#8a8f98', g2: '#6e737c', tree: 'pine',   tc: '#3f6a4a', tc2: '#5a8a5a' },
    cumbre:   { ground: '#dfe8f2', g2: '#b8c6d8', tree: 'none' },
    caribe:   { ground: '#e6cf8f', g2: '#d4b872', tree: 'palm',   tc: '#3f8a4f', tc2: '#5fb06f' },
    humedal:  { ground: '#6fb7d6', g2: '#5aa0c0', tree: 'reeds' },
    lluvia:   { ground: '#3f7a5a', g2: '#2f6a4a', tree: 'broad',  tc: '#2f7a5a', tc2: '#4f9a7a' },
    amazonas: { ground: '#4a7a3a', g2: '#3a6a2a', tree: 'tall',   tc: '#2f6a3a', tc2: '#4f8a4a' },
    llanos:   { ground: '#a4c25a', g2: '#8fae4a', tree: 'lone',   tc: '#5a8a3a', tc2: '#7aaa4a' },
    hogar:    { ground: '#7ab05a', g2: '#5a9a3a', tree: 'fence' },
    costa:    { ground: '#e8d8a0', g2: '#d4c080', tree: 'rocks' },
    eldorado: { ground: '#b8851a', g2: '#8a5f10', tree: 'rocks' }
  };
  function tree(g, kind, x, base, h, hb) {
    if (kind === 'broad' || kind === 'tall') {
      const th = kind === 'tall' ? h + 12 : h;
      px(g, x - 1, base - th, 3, th, '#5a3c1e');
      ell(g, x, base - th, 11, kind === 'tall' ? 7 : 8, hb.tc);
      ell(g, x - 3, base - th - 2, 7, 5, hb.tc2);
      ell(g, x + 5, base - th + 1, 5, 4, hb.tc2);
    } else if (kind === 'pine') {
      px(g, x, base - 6, 2, 6, '#5a3c1e');
      for (let i = 0; i < 3; i++) { const w = 12 - i * 3; px(g, x + 1 - Math.floor(w / 2), base - 8 - i * 6, w, 6, i % 2 ? hb.tc2 : hb.tc); }
    } else if (kind === 'palm') {
      px(g, x, base - h, 2, h, '#7a5a30');
      [[-6, 0], [4, 0], [-4, -3], [2, -3], [-1, -5]].forEach((p) => { px(g, x + p[0], base - h + p[1], 6, 2, hb.tc); px(g, x + p[0] + 1, base - h + p[1] - 1, 4, 1, hb.tc2); });
    } else if (kind === 'lone') {
      px(g, x, base - h, 2, h, '#5a3c1e');
      ell(g, x + 1, base - h - 1, 12, 4, hb.tc); ell(g, x + 1, base - h - 3, 8, 2, hb.tc2);
    }
  }
  MC.HAB_BG = {};
  Object.keys(HAB).forEach((k) => { MC.HAB_BG[k] = { sky: ROOMS[k].view.sky, ground: HAB[k].ground }; });

  MC.buildHabitat = function (roomKey) {
    const r = ROOMS[roomKey] || ROOMS.selva;
    const hb = HAB[roomKey] || HAB.selva;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const g = c.getContext('2d');
    landscape(g, 0, 0, W, 78, r.view);
    if (r.view.clouds || roomKey === 'montana' || roomKey === 'llanos') {
      px(g, 14, 12, 14, 3, '#ffffff'); px(g, 18, 10, 7, 2, '#ffffff'); px(g, 84, 18, 16, 3, '#ffffff'); px(g, 90, 16, 8, 2, '#ffffff');
    }
    px(g, 0, 70, W, H - 70, hb.ground);
    for (let i = 0; i < 90; i++) {
      const x = (i * 53) % W, y = 72 + ((i * 29) % (H - 74));
      if (hb.tree === 'reeds' || roomKey === 'humedal') px(g, x, y, 3, 1, i % 2 ? '#8fcfe6' : hb.g2);
      else { px(g, x, y, 1, 2, hb.g2); if (i % 5 === 0) px(g, x + 1, y, 1, 1, '#f6c344'); if (i % 7 === 0) px(g, x, y - 1, 1, 1, '#e0505a'); }
    }
    const t = hb.tree;
    if (t === 'broad' || t === 'tall') { tree(g, t, 18, 76, 22, hb); tree(g, t, 108, 78, 26, hb); tree(g, t, 70, 70, 16, hb); }
    else if (t === 'pine') { tree(g, t, 14, 76, 0, hb); tree(g, t, 100, 78, 0, hb); tree(g, t, 116, 74, 0, hb); }
    else if (t === 'palm') { tree(g, t, 16, 80, 34, hb); tree(g, t, 108, 82, 38, hb); }
    else if (t === 'lone') { tree(g, t, 100, 76, 26, hb); }
    else if (t === 'reeds') { [10, 16, 22, 100, 108, 116].forEach((x, i) => { px(g, x, 56 + i % 3 * 3, 1, 26, '#7a8a3a'); px(g, x - 1, 54 + i % 3 * 3, 3, 6, '#6a4a2a'); }); ell(g, 64, 96, 22, 5, '#8fcfe6'); ell(g, 78, 97, 3, 1, '#4f9a4a'); }
    else if (t === 'fence') { for (let x = 4; x < W; x += 12) { px(g, x, 62, 3, 18, '#b88a4a'); } px(g, 0, 66, W, 2, '#a07a3a'); px(g, 0, 74, W, 2, '#a07a3a'); [[20, 84], [60, 88], [100, 84]].forEach((p) => { px(g, p[0], p[1], 1, 4, '#4f8a4f'); px(g, p[0] - 1, p[1] - 2, 3, 3, '#e0505a'); }); }
    else if (t === 'rocks') { ell(g, 14, 78, 12, 6, '#7a7f88'); ell(g, 14, 76, 8, 4, '#9a9fa8'); ell(g, 112, 80, 10, 5, '#7a7f88'); ell(g, 112, 78, 6, 3, '#9a9fa8'); }
    if (r.view.rain) for (let i = 0; i < 40; i++) px(g, (i * 37) % W, (i * 23) % 100, 1, 3, '#e8f4f8');
    return c;
  };

  MC.buildScene = function (roomKey, decor) {
    decor = decor || {};
    const r = ROOMS[roomKey] || ROOMS.selva;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const g = c.getContext('2d');
    paintWall(g, r);
    paintFloor(g, r);

    // alfombra
    if (decor.rug) { ell(g, 64, 92, 43, 10, '#f6c344'); ell(g, 64, 92, 41, 9, '#b8851a'); }
    ell(g, 64, 92, 40, 9, r.rug[0]);
    ell(g, 64, 92, 37, 7, r.rug[1]);
    ell(g, 64, 92, 28, 4, r.rug[2]);

    // chimenea
    const f = r.fire;
    px(g, 2, 40, 28, 32, f.base);
    for (let y = 40, row = 0; y < 72; y += 4, row++) {
      px(g, 2, y, 28, 1, f.mortar);
      for (let x = 2 + (row % 2) * 4; x < 30; x += 8) px(g, x, y, 1, 4, f.mortar);
    }
    px(g, 8, 48, 16, 24, '#2a1410');
    px(g, 8, 48, 16, 2, '#1a0c09');
    px(g, 7, 48, 1, 24, f.mortar);
    px(g, 24, 48, 1, 24, f.mortar);
    px(g, 0, 36, 33, 4, f.mantel);
    px(g, 0, 36, 33, 1, f.hl);
    px(g, 0, 70, 33, 3, '#8d8478');
    px(g, 0, 70, 33, 1, '#b3aa9c');
    px(g, 10, 66, 12, 3, '#4a2c16');
    px(g, 12, 64, 8, 2, '#5e3a1e');

    // cuadro sobre la chimenea
    px(g, 4, 10, 20, 24, '#8a5a2b');
    px(g, 5, 11, 18, 22, '#c98f4a');
    px(g, 6, 12, 16, 20, '#8a5a2b');
    landscape(g, 7, 13, 14, 18, r.view);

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
    landscape(g, 50, 18, 28, 22, r.view);
    px(g, 63, 18, 2, 22, '#8a5a2b');
    px(g, 50, 28, 28, 2, '#8a5a2b');
    px(g, 44, 44, 40, 3, '#a06a3c');
    px(g, 44, 44, 40, 1, '#c98f4a');

    // librero
    const s = r.shelf;
    px(g, 92, 18, 36, 54, s.wood);
    let seed = 7;
    const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    const bookColors = ['#c0553a', '#e0a23a', '#4f7a9a', '#5a8f5a', '#8a5a9a', '#d9c39a', '#a8483a', '#3a5a7a'];
    [18, 32, 46].forEach((top) => {
      px(g, 93, top + 1, 34, 13, s.dark);
      let x = 94;
      while (x < 126) {
        const bw = 3 + Math.floor(rnd() * 2);
        const bh = 8 + Math.floor(rnd() * 4);
        const col = bookColors[Math.floor(rnd() * bookColors.length)];
        px(g, x, top + 14 - bh, Math.min(bw, 126 - x), bh, col);
        px(g, x, top + 14 - bh, 1, bh, 'rgba(0,0,0,0.2)');
        x += bw + (rnd() < 0.2 ? 1 : 0);
      }
      px(g, 92, top + 14, 36, 3, s.board);
      px(g, 92, top + 14, 36, 1, s.hl);
    });
    px(g, 92, 18, 36, 1, s.hl);
    px(g, 93, 61, 17, 11, s.board);
    px(g, 111, 61, 16, 11, s.board);
    px(g, 109, 65, 2, 3, '#d9b36a');
    px(g, 92, 60, 36, 1, s.hl);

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

    // adornos propios del cuarto
    (r.items || []).forEach((k) => { if (ITEMS[k]) ITEMS[k](g); });

    // cama acolchada
    if (decor.bed) {
      ell(g, 17, 99, 13, 5, '#7a2a24'); ell(g, 17, 98, 12, 4, '#b0433a'); ell(g, 17, 97, 8, 2, '#d9806a');
      px(g, 11, 96, 2, 1, '#f3d9b0'); px(g, 20, 97, 2, 1, '#f3d9b0');
    }
    // lampara de pie
    if (decor.lamp) {
      px(g, 120, 66, 2, 32, '#5a4a3a'); px(g, 116, 96, 10, 3, '#3a2e24');
      px(g, 115, 58, 12, 8, '#f6c344'); px(g, 116, 58, 10, 2, '#fff3a0'); px(g, 114, 66, 14, 1, '#b8851a');
      g.globalAlpha = 0.14; ell(g, 121, 70, 14, 12, '#ffd27a'); g.globalAlpha = 1;
    }

    // bandeja con taza
    px(g, 98, 94, 16, 4, '#6e4223');
    px(g, 98, 94, 16, 1, '#8a5530');
    px(g, 103, 91, 6, 3, '#e8e4dc');
    px(g, 104, 90, 4, 1, '#c98f4a');

    return c;
  };
})();
