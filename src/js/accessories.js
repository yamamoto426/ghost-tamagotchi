/* Monster-CO v8.0 - Accesorios coleccionables con animaciones */
(function () {
  'use strict';
  const MC = window.MC;
  const px = MC.px, ell = MC.ell;

  // Posiciones fijas en el cuarto: tres en el piso y una colgante
  MC.ACC_SLOT_X = { F1: 30, F2: 49, F3: 84, H: 64 };
  MC.ACC_DESC = {
    ball: 'Una pelota para jugar', post: 'Para afilar y rascar', bowl: 'Agua fresca para beber',
    toy: 'Un juguete favorito', drum: 'Para hacer música', pillow: 'Un lugar para dormir',
    swing: 'Para columpiarse', perch: 'Para posarse y cantar'
  };
  // Duracion (s) de la animacion al interactuar y frase de la mascota
  MC.ACC_FX = {
    ball:   { dur: 1.8, say: '¡A rodar la pelota!' },
    post:   { dur: 1.6, say: '¡Qué bien se siente rascar!' },
    bowl:   { dur: 1.6, say: '¡Agua fresquita!' },
    toy:    { dur: 1.6, say: '¡Mi juguete favorito!' },
    drum:   { dur: 2.0, say: '¡Hagamos música!' },
    pillow: { dur: 2.4, say: 'Zzz... qué rico dormir.' },
    swing:  { dur: 2.4, say: '¡Wiii! ¡Más alto!' },
    perch:  { dur: 2.4, say: '¡Desde aquí se ve todo!' }
  };
  MC.accHit = function (a) {
    const x = MC.ACC_SLOT_X[a.slot];
    return a.slot === 'H' ? { x1: x - 14, y1: 0, x2: x + 14, y2: 84 } : { x1: x - 11, y1: 74, x2: x + 11, y2: 102 };
  };

  // p = segundos de animacion (null si esta quieto). now = ms.
  MC.drawAcc = function (g, a, p, now) {
    const x = MC.ACC_SLOT_X[a.slot], c1 = a.c1, c2 = a.c2, on = p !== null && p !== undefined;
    const sh = a.shape;
    switch (a.arch) {
      case 'ball': {
        const off = on ? -Math.round(Math.abs(Math.sin(p * 5)) * 14) : 0;
        ell(g, x, 99, 5, 1, 'rgba(0,0,0,0.25)');
        ell(g, x, 94 + off, 5, 5, c1);
        px(g, x - 5, 93 + off, 10, 2, c2);
        px(g, x - 2, 91 + off, 2, 2, 'rgba(255,255,255,0.55)');
        break;
      }
      case 'post': {
        const sk = on ? ((Math.floor(p * 20) % 2) ? 1 : -1) : 0;
        px(g, x - 7, 97, 14, 3, c2);
        px(g, x - 2 + sk, 77, 4, 20, c1);
        for (let i = 0; i < 5; i++) px(g, x - 2 + sk, 80 + i * 4, 4, 1, c2);
        px(g, x - 7 + sk, 75, 14, 3, c2);
        px(g, x - 7 + sk, 75, 14, 1, c1);
        break;
      }
      case 'bowl': {
        ell(g, x, 97, 9, 3, c2);
        ell(g, x, 96, 7, 2, c1);
        px(g, x - 3, 96, 5, 1, 'rgba(255,255,255,0.55)');
        if (on && Math.floor(p * 8) % 2) px(g, x - 5, 95, 10, 1, 'rgba(255,255,255,0.7)');
        break;
      }
      case 'toy': {
        const jy = on ? -Math.round(Math.abs(Math.sin(p * 6)) * 6) : 0;
        if (sh === 'bone') {
          px(g, x - 6, 95 + jy, 12, 3, c1); px(g, x - 8, 93 + jy, 3, 3, c1); px(g, x - 8, 97 + jy, 3, 3, c1);
          px(g, x + 5, 93 + jy, 3, 3, c1); px(g, x + 5, 97 + jy, 3, 3, c1); px(g, x - 6, 97 + jy, 12, 1, c2);
        } else if (sh === 'carrot') {
          for (let j = 0; j < 11; j++) px(g, x - 3 + Math.floor(j * 0.25), 88 + j + jy, Math.max(1, 7 - Math.floor(j * 0.6)), 1, c1);
          px(g, x - 3, 85 + jy, 2, 3, c2); px(g, x, 84 + jy, 2, 4, c2); px(g, x + 2, 85 + jy, 2, 3, c2);
        } else if (sh === 'banana') {
          px(g, x - 5, 96 + jy, 10, 3, c1); px(g, x - 8, 93 + jy, 3, 4, c1); px(g, x + 5, 93 + jy, 3, 4, c1);
          px(g, x - 8, 92 + jy, 2, 1, c2); px(g, x + 6, 92 + jy, 2, 1, c2);
        } else if (sh === 'feather') {
          px(g, x, 78 + jy, 1, 21, c2);
          for (let i = 0; i < 8; i++) { px(g, x - 3, 80 + i * 2 + jy, 3, 1, c1); px(g, x + 1, 81 + i * 2 + jy, 3, 1, c1); }
        } else if (sh === 'maraca') {
          px(g, x - 1, 92 + jy, 2, 8, c2); ell(g, x, 89 + jy, 5, 5, c1); px(g, x - 2, 87 + jy, 1, 1, c2); px(g, x + 1, 90 + jy, 1, 1, c2);
        } else if (sh === 'mirror') {
          px(g, x - 5, 84 + jy, 10, 14, '#8a5a2b'); px(g, x - 4, 85 + jy, 8, 12, c1); px(g, x - 3, 86 + jy, 2, 5, c2); px(g, x - 2, 98, 4, 2, '#8a5a2b');
        } else {
          ell(g, x, 94 + jy, 5, 4, c1);
        }
        break;
      }
      case 'drum': {
        const pulse = on && Math.floor(p * 9) % 2 ? 1 : 0;
        px(g, x - 7, 90 + pulse, 14, 9 - pulse, c1);
        ell(g, x, 90 + pulse, 7, 2, c2);
        px(g, x - 7, 93, 14, 1, c2); px(g, x - 7, 96, 14, 1, c2);
        if (on) { px(g, x - 9, 84 + (Math.floor(p * 9) % 2) * 3, 5, 1, '#d9b36a'); px(g, x + 4, 84 + ((Math.floor(p * 9) + 1) % 2) * 3, 5, 1, '#d9b36a'); }
        break;
      }
      case 'pillow': {
        ell(g, x, 98, 11, 3, c1);
        ell(g, x, 97, 9, 2, c2);
        px(g, x - 4, 96, 3, 1, 'rgba(255,255,255,0.4)');
        break;
      }
      case 'swing': {
        const sway = on ? Math.round(Math.sin(p * 5) * 6) : Math.round(Math.sin(now / 700) * 1.5);
        const sx = x + sway, sy = 78;
        const rope = (x0, x1, col) => { for (let i = 0; i <= 26; i++) px(g, x0 + (x1 - x0) * (i / 26), (sy * i) / 26, 1, 3, col); };
        if (sh === 'liana') {
          rope(x, sx, c1);
          for (let i = 6; i < 74; i += 12) px(g, x + (sx - x) * (i / sy) + 1, i, 3, 2, c2);
          px(g, sx - 6, sy, 12, 2, c1); px(g, sx - 6, sy - 2, 2, 2, c1); px(g, sx + 4, sy - 2, 2, 2, c1);
        } else if (sh === 'hammock') {
          rope(x - 6, sx - 9, '#d9c39a'); rope(x + 6, sx + 9, '#d9c39a');
          px(g, sx - 11, sy, 22, 3, c1); px(g, sx - 9, sy + 3, 18, 2, c1); px(g, sx - 11, sy, 22, 1, c2); px(g, sx - 6, sy + 1, 3, 2, c2); px(g, sx + 2, sy + 1, 3, 2, c2);
        } else if (sh === 'tire') {
          rope(x - 3, sx - 3, '#6e4a2a'); rope(x + 3, sx + 3, '#6e4a2a');
          ell(g, sx, sy + 5, 9, 6, c1); ell(g, sx, sy + 5, 5, 3, c2);
        } else if (sh === 'hay') {
          rope(x - 5, sx - 7, '#b89440'); rope(x + 5, sx + 7, '#b89440');
          px(g, sx - 9, sy, 18, 4, c1); for (let i = 0; i < 6; i++) px(g, sx - 8 + i * 3, sy + 4, 1, 2, c2);
        } else {
          rope(x, sx, c1);
          disc3(g, sx, sy + 2, c1, c2);
        }
        break;
      }
      case 'perch': {
        const sway = on ? Math.round(Math.sin(p * 4) * 2) : 0;
        const by = 70;
        px(g, x - 12, 0, 1, by, '#6e4a2a'); px(g, x + 12, 0, 1, by, '#6e4a2a');
        px(g, x - 15 + sway, by, 30, 3, c1); px(g, x - 15 + sway, by, 30, 1, c2);
        px(g, x - 15 + sway, by + 3, 2, 2, c1); px(g, x + 13 + sway, by - 2, 4, 2, '#4f9a4f'); px(g, x - 17 + sway, by - 2, 3, 2, '#4f9a4f');
        break;
      }
      default: break;
    }
  };
  function disc3(g, x, y, c1, c2) { ell(g, x, y, 4, 4, c1); ell(g, x, y, 2, 2, c2); }
})();
