# Ghost Tamagotchi v3.0 - Simulador Web para Micro-Pantallas

Mascota virtual Pixel Art interactiva diseñada para pantallas pequeñas (OLED 128x64, ESP32, Raspberry Pi) y navegadores web.

## Arquitectura del Repositorio

```text
ghost-tamagotchi/
├── index.html                   # Interfaz principal y pantalla OLED simulada
├── src/
│   ├── css/
│   │   └── style.css            # Estilos retro, retícula y animaciones por pasos
│   └── js/
│       ├── sound.js             # Motor de audio chiptune 8-bit (Web Audio API)
│       └── app.js               # Lógica de estados, patrulla, evolución y localStorage
├── assets/
│   ├── ghost-stage1.svg         # Fase 1: Espectro cian malvado
│   ├── ghost-stage1-angry.svg   # Fase 1: Modo furia (rojo)
│   ├── ghost-stage2-monster.svg # Fase 2: Monstruo púrpura
│   ├── ghost-stage2-angry.svg   # Fase 2: Monstruo furioso
│   ├── ghost-stage3-titan.svg   # Fase 3: Titán del Abismo
│   └── ghost-stage3-angry.svg   # Fase 3: Titán en llamas
├── .gitignore
└── README.md
```

## Subir a GitHub desde Termux

```bash
git init
git add .
git commit -m "feat: lanzamiento Ghost Tamagotchi v3.0 con 3 fases, audio 8-bit y persistencia"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/ghost-tamagotchi.git
git push -u origin main
```

## v6.0 - Evolucion individual, formas Golden y cuartos tematicos

- Cada monster evoluciona por separado (5 fases) con su propio nombre, camino y reto.
- La fase 5 es la forma GOLDEN: una version 32x32 mas parecida al animal real.
- Cada monster vive en su propio cuarto (selva, paramo, cumbre, caribe, humedal...).
- Pantalla compacta: en horizontal usa dos columnas, pensada para pantallas de Raspberry Pi.
- Se quito el chat con IA.

## v7.0 - Tienda, misiones, minijuegos y liberacion

- Tienda: comida especial (mas XP) y mejoras permanentes del cuarto.
- Misiones diarias: 3 retos al dia con premio en monedas y bonus por completarlas.
- Minijuegos: Atrapa frutas y Memoria de huellas (dan monedas y XP).
- Al llegar a la forma GOLDEN, el monster abre la puerta y queda libre en su habitat.
  Puedes visitarlo desde el Monsterdex.

## v8.1 - Marco de consola, minijuego propio y accesorios

- Marco de consola de juego que se adapta a cualquier pantalla (vertical y horizontal, Raspberry Pi).
- Botones y barras mas grandes.
- Cada animal tiene su propio minijuego; para evolucionar debe superar una meta de puntos.
- Cada animal colecciona sus accesorios (4 por animal) con pequenas animaciones.

## v8.1 - Marco de consola, minijuego propio y accesorios

- Marco de consola de juego que se adapta a cualquier pantalla (vertical y horizontal, Raspberry Pi).
- Botones y barras mas grandes.
- Cada animal tiene su propio minijuego; para evolucionar debe superar una meta de puntos.
- Cada animal colecciona sus accesorios (4 por animal) con pequenas animaciones.
