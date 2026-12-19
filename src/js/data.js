/* Monster-CO v6.0 - Datos: especies, evolucion y retos */
(function () {
  'use strict';
  const MC = (window.MC = window.MC || {});

  MC.W = 128;
  MC.H = 112;
  MC.WALL_Y = 72;
  MC.FLOOR_Y = 100;
  MC.MAX_STAGE = 5;
  MC.RARITIES = ['MADERA', 'COBRE', 'PLATA', 'ORO', 'GOLDEN'];
  MC.RARITY_GEM = ['#a66a2c', '#e2762c', '#d9e1ea', '#f5c842', '#fff3a0'];

  // XP necesaria para pasar de la fase 1->2, 2->3, 3->4, 4->5 (lento a proposito)
  MC.NEED = [80, 130, 190, 270];
  // XP base por accion (x2 en la accion "foco" de cada monster)
  MC.XP_BASE = { love: 3, train: 6, feed: 5, heal: 2, fire: 3, shelf: 3, plant: 3, window: 3, pet: 1, play: 4 };
  MC.ACT_TEXT = {
    feed: 'dale de comer', love: 'acaríciale', train: 'entrénalo', heal: 'cúralo',
    fire: 'llévalo a la chimenea', shelf: 'déjalo leer en el librero',
    plant: 'déjalo regar la planta', window: 'déjalo mirar por la ventana', pet: 'tócalo',
    play: 'juega un minijuego'
  };
  MC.FOCUS_TEXT = {
    feed: 'comer', love: 'las caricias', train: 'entrenar', heal: 'los cuidados',
    fire: 'la chimenea', shelf: 'leer', plant: 'regar la planta', window: 'mirar por la ventana', pet: 'jugar contigo', play: 'los minijuegos'
  };

  // ---- Tienda: comida especial (se compra y se da cuando quieras) ----
  MC.FOODS = {
    apple: { name: 'Manzana', price: 0, hunger: 25, hp: 0, xpMul: 1, desc: 'Gratis, siempre disponible' },
    mango: { name: 'Mango dorado', price: 40, hunger: 35, hp: 0, xpMul: 2, desc: 'XP x2 al comer, +35 saciedad' },
    feast: { name: 'Banquete real', price: 90, hunger: 60, hp: 20, xpMul: 3, desc: 'XP x3, +60 saciedad, +20 salud' }
  };
  // ---- Tienda: mejoras permanentes del cuarto ----
  MC.DECOR = {
    rug:    { name: 'Alfombra real', price: 80, desc: 'Borde dorado en tu alfombra' },
    lamp:   { name: 'Lámpara de pie', price: 60, desc: 'Luz cálida junto al librero' },
    bed:    { name: 'Cama acolchada', price: 100, desc: 'Un rincón para descansar' },
    lights: { name: 'Guirnalda de luces', price: 50, desc: 'Luces que parpadean en la pared' }
  };
  // ---- Misiones diarias: [accion, veces] ----
  MC.DAILY_POOL = [
    ['love', 3], ['love', 4], ['feed', 2], ['feed', 3], ['train', 2], ['play', 1], ['play', 2],
    ['window', 2], ['shelf', 2], ['plant', 2], ['fire', 2], ['heal', 1], ['pet', 4]
  ];
  MC.DAILY_ALL_BONUS = 30;
  // Premio por liberar a un monster Golden
  MC.FREE_BONUS = 200;

  // Cada especie: aspecto chibi (fases 1-4), cuarto propio y su camino de evolucion
  // evo.focus  = accion que da el doble de XP
  // evo.quests = un reto por cada salto de fase: [accion, veces]
  MC.SPECIES = {
    leopardo: {
      name: 'LEOPARDO', label: 'Leopardo', room: 'selva', roomLabel: 'SELVA',
      ear: 'pointy', body: '#e8a838', sec: '#5a3318', belly: '#fbe4b0', cheek: '#e0705a',
      marks: [[5,5,'s'],[9,5,'s'],[7,6,'s'],[3,12,'s'],[12,12,'s'],[3,6,'s'],[12,6,'s']],
      evo: { names: ['Cachorro Manchado', 'Felino Ágil', 'Jaguar Cazador', 'Rey de la Selva', 'Jaguar Golden'],
             focus: 'train', part: 'garras', quests: [['train', 3], ['feed', 3], ['window', 4], ['train', 6]] }
    },
    oso: {
      name: 'OSO ANTEOJOS', label: 'Oso', room: 'montana', roomLabel: 'PÁRAMO',
      ear: 'round', body: '#35302f', sec: '#efe0c0', belly: '#efe0c0', cheek: '#8a5a4a', line: '#120c0b', dark: true,
      marks: [[6,9,'l'],[7,9,'l'],[8,9,'l'],[9,9,'l'],[6,10,'l'],[7,10,'l'],[8,10,'l'],[9,10,'l'],[3,7,'l'],[12,7,'l']],
      evo: { names: ['Osezno Curioso', 'Oso Explorador', 'Oso Andino', 'Guardián del Páramo', 'Oso Golden'],
             focus: 'feed', part: 'patas', quests: [['feed', 4], ['fire', 3], ['love', 4], ['feed', 6]] }
    },
    condor: {
      name: 'CÓNDOR', label: 'Cóndor', room: 'cumbre', roomLabel: 'CUMBRE',
      ear: 'crest', body: '#2a3441', sec: '#e5e7eb', belly: '#cfd5dd', cheek: '#2a3441', beak: true, line: '#120c0b', dark: true,
      marks: [[4,12,'w'],[5,12,'w'],[6,12,'w'],[7,12,'w'],[8,12,'w'],[9,12,'w'],[10,12,'w'],[11,12,'w'],[3,13,'s'],[12,13,'s']],
      evo: { names: ['Polluelo', 'Pichón Planeador', 'Cóndor Joven', 'Señor de los Andes', 'Cóndor Golden'],
             focus: 'window', part: 'alas', quests: [['window', 3], ['shelf', 3], ['train', 3], ['window', 6]] }
    },
    guacamaya: {
      name: 'GUACAMAYA', label: 'Guacamaya', room: 'caribe', roomLabel: 'CARIBE',
      ear: 'crest', body: '#d62d2d', sec: '#2563eb', belly: '#f6c344', cheek: '#d62d2d', beak: true,
      marks: [[3,11,'s'],[3,12,'s'],[3,13,'s'],[12,11,'s'],[12,12,'s'],[12,13,'s'],[5,7,'w'],[10,7,'w']],
      evo: { names: ['Pichón Colorido', 'Guacamaya Joven', 'Guacamaya Real', 'Reina del Caribe', 'Guacamaya Golden'],
             focus: 'love', part: 'alas', quests: [['love', 4], ['plant', 3], ['shelf', 3], ['love', 6]] }
    },
    capibara: {
      name: 'CAPIBARA', label: 'Capibara', room: 'humedal', roomLabel: 'HUMEDAL',
      ear: 'round', body: '#a8703c', sec: '#6b4220', belly: '#d4a574', cheek: '#c4684a',
      marks: [[7,10,'s'],[8,10,'s'],[6,5,'s'],[9,5,'s']],
      evo: { names: ['Capi Bebé', 'Capi Nadador', 'Capibara Sabio', 'Rey del Humedal', 'Capibara Golden'],
             focus: 'fire', part: 'patitas', quests: [['fire', 3], ['love', 4], ['feed', 3], ['fire', 5]] }
    },
    loro: {
      name: 'LORO', label: 'Loro', room: 'lluvia', roomLabel: 'PACÍFICO',
      ear: 'crest', body: '#2fa84f', sec: '#1f7a3a', belly: '#fde047', cheek: '#2fa84f', beak: true,
      marks: [[3,11,'s'],[3,12,'s'],[12,11,'s'],[12,12,'s'],[5,5,'y'],[10,5,'y']],
      evo: { names: ['Lorito Parlanchín', 'Loro Aprendiz', 'Loro Charlatán', 'Maestro del Pacífico', 'Loro Golden'],
             focus: 'shelf', part: 'plumas', quests: [['shelf', 3], ['love', 3], ['plant', 3], ['shelf', 6]] }
    },
    titi: {
      name: 'TITÍ', label: 'Tití', room: 'amazonas', roomLabel: 'AMAZONAS',
      ear: 'round', body: '#c9772e', sec: '#fff4e0', belly: '#ffe3b8', cheek: '#e0705a',
      marks: [[6,9,'l'],[7,9,'l'],[8,9,'l'],[9,9,'l'],[6,10,'l'],[9,10,'l'],[3,6,'w'],[12,6,'w']],
      evo: { names: ['Tití Bebé', 'Tití Saltarín', 'Tití Acróbata', 'Señor de las Lianas', 'Tití Golden'],
             focus: 'plant', part: 'manos', quests: [['plant', 3], ['play', 2], ['feed', 3], ['plant', 5]] }
    },
    conejo: {
      name: 'CONEJO', label: 'Conejo', room: 'llanos', roomLabel: 'LLANOS',
      ear: 'tall', body: '#f5b5d3', sec: '#d9608f', belly: '#fff0f6', cheek: '#e8708f',
      marks: [[7,10,'s'],[8,10,'s']],
      evo: { names: ['Gazapo', 'Conejo Veloz', 'Conejo del Llano', 'Rey de la Sabana', 'Conejo Golden'],
             focus: 'pet', part: 'orejas', quests: [['pet', 5], ['play', 2], ['train', 3], ['pet', 8]] }
    },
    pinscher: {
      name: 'PINSCHER', label: 'Pinscher', room: 'hogar', roomLabel: 'HOGAR',
      ear: 'pointy', body: '#3b2f2a', sec: '#c27a30', belly: '#c27a30', cheek: '#8a5a3a', line: '#120c0b', dark: true,
      marks: [[4,6,'y'],[11,6,'y'],[6,10,'s'],[9,10,'s']],
      evo: { names: ['Cachorro Valiente', 'Pinscher Alerta', 'Pinscher Guardián', 'Campeón del Hogar', 'Pinscher Golden'],
             focus: 'train', part: 'patas', quests: [['train', 4], ['play', 3], ['window', 3], ['train', 6]] }
    },
    pitbull: {
      name: 'PITBULL', label: 'Pitbull', room: 'costa', roomLabel: 'COSTA',
      ear: 'pointy', body: '#8a94a3', sec: '#3a4150', belly: '#f3f4f6', cheek: '#d98a8a',
      marks: [[7,5,'l'],[8,5,'l'],[7,6,'l'],[8,6,'l']],
      evo: { names: ['Cachorro Fuerte', 'Pitbull Leal', 'Pitbull Atleta', 'Campeón de la Costa', 'Pitbull Golden'],
             focus: 'heal', part: 'músculos', quests: [['heal', 2], ['train', 4], ['feed', 3], ['train', 6]] }
    }
  };
})();
