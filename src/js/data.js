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
  MC.XP_BASE = { love: 3, train: 6, feed: 5, heal: 2, fire: 3, shelf: 3, plant: 3, window: 3, pet: 1, play: 4, acc: 2 };
  MC.ACT_TEXT = {
    feed: 'dale de comer', love: 'acaríciale', train: 'entrénalo', heal: 'cúralo',
    fire: 'llévalo a la chimenea', shelf: 'déjalo leer en el librero',
    plant: 'déjalo regar la planta', window: 'déjalo mirar por la ventana', pet: 'tócalo',
    play: 'juega un minijuego', acc: 'usa un accesorio'
  };
  MC.FOCUS_TEXT = {
    feed: 'comer', love: 'las caricias', train: 'entrenar', heal: 'los cuidados',
    fire: 'la chimenea', shelf: 'leer', plant: 'regar la planta', window: 'mirar por la ventana', pet: 'jugar contigo', play: 'los minijuegos', acc: 'sus accesorios'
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

  // ---- Final del juego: al liberar a los 10 monsters de Colombia ----
  MC.BASE_KEYS = ['leopardo', 'oso', 'condor', 'guacamaya', 'capibara', 'loro', 'titi', 'conejo', 'pinscher', 'pitbull'];
  MC.LEGEND_KEY = 'dorado';
  MC.TITLE_TEXT = 'Guardián de la Biodiversidad de Colombia';
  MC.TITLE_BONUS = 500;
  MC.MASTER_REWARD = 2;          // premio x2 en Modo Maestro
  MC.GIFT = { everyMin: 20, max: 3, minCoins: 30, maxCoins: 80 };
  // Accesorios exclusivos del Modo Maestro (se ven en todos los monsters)
  MC.EXCLUSIVE = {
    crown: { name: 'Corona de Guardián', price: 500, desc: 'Una corona dorada sobre tu mascota' },
    aura:  { name: 'Aura dorada', price: 400, desc: 'Un brillo dorado siempre encendido' }
  };

  // Cada especie: aspecto chibi (fases 1-4), cuarto propio y su camino de evolucion
  // evo.focus  = accion que da el doble de XP
  // evo.quests = un reto por cada salto de fase: [accion, veces]
  MC.SPECIES = {
    leopardo: {
      name: 'LEOPARDO', label: 'Leopardo', room: 'selva', roomLabel: 'SELVA',
      ear: 'pointy', body: '#e8a838', sec: '#5a3318', belly: '#fbe4b0', cheek: '#e0705a',
      marks: [[5,5,'s'],[9,5,'s'],[7,6,'s'],[3,12,'s'],[12,12,'s'],[3,6,'s'],[12,6,'s']],
      evo: { names: ['Cachorro Manchado', 'Felino Ágil', 'Jaguar Cazador', 'Rey de la Selva', 'Jaguar Golden'],
             focus: 'train', part: 'garras', game: { kind: 'runner', skin: 'selva', name: 'Cacería en la selva', desc: 'Corre por la selva y salta troncos y serpientes. Toca para saltar.', targets: [8, 14, 20, 28] } },
      acc: [
        { id: 'post_f1', arch: 'post', name: 'Tronco rascador', price: 40, c1: '#8a5a2b', c2: '#5a3c1e', shape: null, slot: 'F1' },
        { id: 'ball_f2', arch: 'ball', name: 'Coco rodante', price: 70, c1: '#8a5a2b', c2: '#d9c39a', shape: null, slot: 'F2' },
        { id: 'drum_f3', arch: 'drum', name: 'Tambor tribal', price: 100, c1: '#b0433a', c2: '#f6c344', shape: null, slot: 'F3' },
        { id: 'swing_h', arch: 'swing', name: 'Liana colgante', price: 140, c1: '#4f9a4f', c2: '#3f7a3f', shape: 'liana', slot: 'H' }
      ]
    },
    oso: {
      name: 'OSO ANTEOJOS', label: 'Oso', room: 'montana', roomLabel: 'PÁRAMO',
      ear: 'round', body: '#35302f', sec: '#efe0c0', belly: '#efe0c0', cheek: '#8a5a4a', line: '#120c0b', dark: true,
      marks: [[6,9,'l'],[7,9,'l'],[8,9,'l'],[9,9,'l'],[6,10,'l'],[7,10,'l'],[8,10,'l'],[9,10,'l'],[3,7,'l'],[12,7,'l']],
      evo: { names: ['Osezno Curioso', 'Oso Explorador', 'Oso Andino', 'Guardián del Páramo', 'Oso Golden'],
             focus: 'feed', part: 'patas', game: { kind: 'whack', skin: 'paramo', name: 'Cosecha del páramo', desc: 'Toca las bayas que asoman de los arbustos. ¡Cuidado con las abejas!', targets: [12, 18, 24, 32] } },
      acc: [
        { id: 'bowl_f1', arch: 'bowl', name: 'Cuenco de miel', price: 40, c1: '#f6c344', c2: '#8a5a2b', shape: null, slot: 'F1' },
        { id: 'pillow_f2', arch: 'pillow', name: 'Manta de lana', price: 70, c1: '#b0433a', c2: '#e0a23a', shape: null, slot: 'F2' },
        { id: 'ball_f3', arch: 'ball', name: 'Piña gigante', price: 100, c1: '#c9a03a', c2: '#4f8a4f', shape: null, slot: 'F3' },
        { id: 'swing_h', arch: 'swing', name: 'Hamaca de lana', price: 140, c1: '#3a7a8a', c2: '#e0a23a', shape: 'hammock', slot: 'H' }
      ]
    },
    condor: {
      name: 'CÓNDOR', label: 'Cóndor', room: 'cumbre', roomLabel: 'CUMBRE',
      ear: 'crest', body: '#2a3441', sec: '#e5e7eb', belly: '#cfd5dd', cheek: '#2a3441', beak: true, line: '#120c0b', dark: true,
      marks: [[4,12,'w'],[5,12,'w'],[6,12,'w'],[7,12,'w'],[8,12,'w'],[9,12,'w'],[10,12,'w'],[11,12,'w'],[3,13,'s'],[12,13,'s']],
      evo: { names: ['Polluelo', 'Pichón Planeador', 'Cóndor Joven', 'Señor de los Andes', 'Cóndor Golden'],
             focus: 'window', part: 'alas', game: { kind: 'flappy', skin: 'cumbre', name: 'Vuelo entre picos', desc: 'Toca para aletear y pasa entre las montañas sin chocar.', targets: [4, 8, 12, 18] } },
      acc: [
        { id: 'bowl_f1', arch: 'bowl', name: 'Charco de nieve', price: 40, c1: '#d6f1f7', c2: '#8a93a3', shape: null, slot: 'F1' },
        { id: 'ball_f2', arch: 'ball', name: 'Roca redonda', price: 70, c1: '#8a8f98', c2: '#b8bec8', shape: null, slot: 'F2' },
        { id: 'toy_f3', arch: 'toy', name: 'Pluma gigante', price: 100, c1: '#2a3441', c2: '#e5e7eb', shape: 'feather', slot: 'F3' },
        { id: 'perch_h', arch: 'perch', name: 'Percha de cumbre', price: 140, c1: '#7a6a58', c2: '#5f5246', shape: null, slot: 'H' }
      ]
    },
    guacamaya: {
      name: 'GUACAMAYA', label: 'Guacamaya', room: 'caribe', roomLabel: 'CARIBE',
      ear: 'crest', body: '#d62d2d', sec: '#2563eb', belly: '#f6c344', cheek: '#d62d2d', beak: true,
      marks: [[3,11,'s'],[3,12,'s'],[3,13,'s'],[12,11,'s'],[12,12,'s'],[12,13,'s'],[5,7,'w'],[10,7,'w']],
      evo: { names: ['Pichón Colorido', 'Guacamaya Joven', 'Guacamaya Real', 'Reina del Caribe', 'Guacamaya Golden'],
             focus: 'love', part: 'alas', game: { kind: 'catch', skin: 'caribe', name: 'Frutas del Caribe', desc: 'Mueve a tu mascota y atrapa frutas y cocos. ¡Esquiva los cangrejos!', targets: [10, 16, 22, 30] } },
      acc: [
        { id: 'bowl_f1', arch: 'bowl', name: 'Bebedero de frutas', price: 40, c1: '#e07a3a', c2: '#8a5a2b', shape: null, slot: 'F1' },
        { id: 'toy_f2', arch: 'toy', name: 'Maraca', price: 70, c1: '#e0505a', c2: '#f6c344', shape: 'maraca', slot: 'F2' },
        { id: 'drum_f3', arch: 'drum', name: 'Tambor caribeño', price: 100, c1: '#2563eb', c2: '#f6c344', shape: null, slot: 'F3' },
        { id: 'perch_h', arch: 'perch', name: 'Percha tropical', price: 140, c1: '#8a5a2b', c2: '#4f9a4f', shape: null, slot: 'H' }
      ]
    },
    capibara: {
      name: 'CAPIBARA', label: 'Capibara', room: 'humedal', roomLabel: 'HUMEDAL',
      ear: 'round', body: '#a8703c', sec: '#6b4220', belly: '#d4a574', cheek: '#c4684a',
      marks: [[7,10,'s'],[8,10,'s'],[6,5,'s'],[9,5,'s']],
      evo: { names: ['Capi Bebé', 'Capi Nadador', 'Capibara Sabio', 'Rey del Humedal', 'Capibara Golden'],
             focus: 'fire', part: 'patitas', game: { kind: 'lanes', skin: 'humedal', name: 'Nado del humedal', desc: 'Cambia de carril para recoger lirios y esquivar troncos.', targets: [8, 14, 20, 28] } },
      acc: [
        { id: 'bowl_f1', arch: 'bowl', name: 'Bañera de lirios', price: 40, c1: '#8fcfe6', c2: '#4f9a4f', shape: null, slot: 'F1' },
        { id: 'pillow_f2', arch: 'pillow', name: 'Cojín de juncos', price: 70, c1: '#c9b03a', c2: '#8f7a50', shape: null, slot: 'F2' },
        { id: 'ball_f3', arch: 'ball', name: 'Balón de playa', price: 100, c1: '#e0505a', c2: '#ffffff', shape: null, slot: 'F3' },
        { id: 'swing_h', arch: 'swing', name: 'Neumático colgante', price: 140, c1: '#2a2a30', c2: '#555560', shape: 'tire', slot: 'H' }
      ]
    },
    loro: {
      name: 'LORO', label: 'Loro', room: 'lluvia', roomLabel: 'PACÍFICO',
      ear: 'crest', body: '#2fa84f', sec: '#1f7a3a', belly: '#fde047', cheek: '#2fa84f', beak: true,
      marks: [[3,11,'s'],[3,12,'s'],[12,11,'s'],[12,12,'s'],[5,5,'y'],[10,5,'y']],
      evo: { names: ['Lorito Parlanchín', 'Loro Aprendiz', 'Loro Charlatán', 'Maestro del Pacífico', 'Loro Golden'],
             focus: 'shelf', part: 'plumas', game: { kind: 'simon', skin: 'pacifico', name: 'Repite el canto', desc: 'Repite la secuencia de sonidos y colores. Cada nivel es más larga.', targets: [4, 6, 8, 10] } },
      acc: [
        { id: 'drum_f1', arch: 'drum', name: 'Marimba', price: 40, c1: '#c98f4a', c2: '#f6c344', shape: null, slot: 'F1' },
        { id: 'toy_f2', arch: 'toy', name: 'Espejito', price: 70, c1: '#9ca3af', c2: '#ffffff', shape: 'mirror', slot: 'F2' },
        { id: 'bowl_f3', arch: 'bowl', name: 'Bebedero del Pacífico', price: 100, c1: '#7cc4f0', c2: '#2f6a60', shape: null, slot: 'F3' },
        { id: 'perch_h', arch: 'perch', name: 'Percha del Pacífico', price: 140, c1: '#4e6a4a', c2: '#2a3a28', shape: null, slot: 'H' }
      ]
    },
    titi: {
      name: 'TITÍ', label: 'Tití', room: 'amazonas', roomLabel: 'AMAZONAS',
      ear: 'round', body: '#c9772e', sec: '#fff4e0', belly: '#ffe3b8', cheek: '#e0705a',
      marks: [[6,9,'l'],[7,9,'l'],[8,9,'l'],[9,9,'l'],[6,10,'l'],[9,10,'l'],[3,6,'w'],[12,6,'w']],
      evo: { names: ['Tití Bebé', 'Tití Saltarín', 'Tití Acróbata', 'Señor de las Lianas', 'Tití Golden'],
             focus: 'plant', part: 'manos', game: { kind: 'swing', skin: 'amazonas', name: 'Lianas del Amazonas', desc: 'Toca en el momento justo para saltar a la siguiente liana.', targets: [4, 7, 10, 14] } },
      acc: [
        { id: 'toy_f1', arch: 'toy', name: 'Banano', price: 40, c1: '#f6c344', c2: '#6a4a2a', shape: 'banana', slot: 'F1' },
        { id: 'ball_f2', arch: 'ball', name: 'Coco', price: 70, c1: '#6a4a2a', c2: '#d9c39a', shape: null, slot: 'F2' },
        { id: 'post_f3', arch: 'post', name: 'Tronco trepador', price: 100, c1: '#7a5a30', c2: '#4f8a4f', shape: null, slot: 'F3' },
        { id: 'swing_h', arch: 'swing', name: 'Liana del Amazonas', price: 140, c1: '#4f9a4f', c2: '#3f7a3f', shape: 'liana', slot: 'H' }
      ]
    },
    conejo: {
      name: 'CONEJO', label: 'Conejo', room: 'llanos', roomLabel: 'LLANOS',
      ear: 'tall', body: '#f5b5d3', sec: '#d9608f', belly: '#fff0f6', cheek: '#e8708f',
      marks: [[7,10,'s'],[8,10,'s']],
      evo: { names: ['Gazapo', 'Conejo Veloz', 'Conejo del Llano', 'Rey de la Sabana', 'Conejo Golden'],
             focus: 'pet', part: 'orejas', game: { kind: 'pairs', skin: 'llanos', name: 'Madrigueras del llano', desc: 'Encuentra las parejas antes de que se acabe el tiempo.', targets: [50, 70, 85, 95] } },
      acc: [
        { id: 'toy_f1', arch: 'toy', name: 'Zanahoria gigante', price: 40, c1: '#e8903d', c2: '#4f9a4f', shape: 'carrot', slot: 'F1' },
        { id: 'bowl_f2', arch: 'bowl', name: 'Cuenco de agua', price: 70, c1: '#7cc4f0', c2: '#c9a040', shape: null, slot: 'F2' },
        { id: 'pillow_f3', arch: 'pillow', name: 'Cama de heno', price: 100, c1: '#e0c060', c2: '#b89440', shape: null, slot: 'F3' },
        { id: 'swing_h', arch: 'swing', name: 'Columpio de heno', price: 140, c1: '#e0c060', c2: '#b89440', shape: 'hay', slot: 'H' }
      ]
    },
    pinscher: {
      name: 'PINSCHER', label: 'Pinscher', room: 'hogar', roomLabel: 'HOGAR',
      ear: 'pointy', body: '#3b2f2a', sec: '#c27a30', belly: '#c27a30', cheek: '#8a5a3a', line: '#120c0b', dark: true,
      marks: [[4,6,'y'],[11,6,'y'],[6,10,'s'],[9,10,'s']],
      evo: { names: ['Cachorro Valiente', 'Pinscher Alerta', 'Pinscher Guardián', 'Campeón del Hogar', 'Pinscher Golden'],
             focus: 'train', part: 'patas', game: { kind: 'whack', skin: 'hogar', name: 'Guardián del hogar', desc: 'Toca a los intrusos que asoman. ¡No toques a la familia!', targets: [12, 18, 24, 32] } },
      acc: [
        { id: 'ball_f1', arch: 'ball', name: 'Pelota roja', price: 40, c1: '#e0505a', c2: '#ffffff', shape: null, slot: 'F1' },
        { id: 'toy_f2', arch: 'toy', name: 'Hueso', price: 70, c1: '#f3e7d3', c2: '#c9b08a', shape: 'bone', slot: 'F2' },
        { id: 'pillow_f3', arch: 'pillow', name: 'Cojín rojo', price: 100, c1: '#b0433a', c2: '#e0a23a', shape: null, slot: 'F3' },
        { id: 'swing_h', arch: 'swing', name: 'Cuerda colgante', price: 140, c1: '#d9c39a', c2: '#b89440', shape: 'rope', slot: 'H' }
      ]
    },
    pitbull: {
      name: 'PITBULL', label: 'Pitbull', room: 'costa', roomLabel: 'COSTA',
      ear: 'pointy', body: '#8a94a3', sec: '#3a4150', belly: '#f3f4f6', cheek: '#d98a8a',
      marks: [[7,5,'l'],[8,5,'l'],[7,6,'l'],[8,6,'l']],
      evo: { names: ['Cachorro Fuerte', 'Pitbull Leal', 'Pitbull Atleta', 'Campeón de la Costa', 'Pitbull Golden'],
             focus: 'heal', part: 'músculos', game: { kind: 'runner', skin: 'costa', name: 'Carrera en la costa', desc: 'Corre por la playa y salta cangrejos y olas. Toca para saltar.', targets: [8, 14, 20, 28] } },
      acc: [
        { id: 'ball_f1', arch: 'ball', name: 'Balón de playa', price: 40, c1: '#f6c344', c2: '#e0505a', shape: null, slot: 'F1' },
        { id: 'toy_f2', arch: 'toy', name: 'Hueso', price: 70, c1: '#f3e7d3', c2: '#c9b08a', shape: 'bone', slot: 'F2' },
        { id: 'bowl_f3', arch: 'bowl', name: 'Plato de agua', price: 100, c1: '#7cc4f0', c2: '#5a5f66', shape: null, slot: 'F3' },
        { id: 'swing_h', arch: 'swing', name: 'Llanta colgante', price: 140, c1: '#2a2a30', c2: '#555560', shape: 'tire', slot: 'H' }
      ]
    },
    dorado: {
      name: 'GUARDIÁN DORADO', label: 'Guardián', room: 'eldorado', roomLabel: 'EL DORADO', legendary: true,
      ear: 'pointy', body: '#f6c344', sec: '#8a5a1a', belly: '#fff3a0', cheek: '#e0705a',
      marks: [[5,5,'s'],[9,5,'s'],[7,6,'s'],[3,12,'s'],[12,12,'s'],[3,6,'s'],[12,6,'s']],
      evo: { names: ['Huevo Dorado', 'Cría Dorada', 'Guardián Joven', 'Guardián de Guatavita', 'Guardián de El Dorado'],
             focus: 'window', part: 'alas',
             game: { kind: 'catch', skin: 'eldorado', name: 'Tesoro de Guatavita', desc: 'Atrapa monedas y esmeraldas del tesoro. ¡Esquiva las piedras!', targets: [14, 20, 28, 38] } },
      acc: [
        { id: 'ball_f1', arch: 'ball', name: 'Esfera de oro', price: 40, c1: '#f6c344', c2: '#b8851a', shape: null, slot: 'F1' },
        { id: 'bowl_f2', arch: 'bowl', name: 'Copa sagrada', price: 70, c1: '#2fa86f', c2: '#f6c344', shape: null, slot: 'F2' },
        { id: 'pillow_f3', arch: 'pillow', name: 'Cojín muisca', price: 100, c1: '#b0433a', c2: '#f6c344', shape: null, slot: 'F3' },
        { id: 'swing_h', arch: 'swing', name: 'Balsa colgante', price: 140, c1: '#d9b36a', c2: '#8a5a1a', shape: 'hammock', slot: 'H' }
      ]
    }
  };
})();
