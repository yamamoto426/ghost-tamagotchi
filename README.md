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

## v5.0 - Habitacion pixel art + Chat IA

- La mascota vive en una habitacion pixel art (canvas 128x112) y se mueve sola.
- Toca la mascota, la chimenea, el librero, la planta o la ventana para interactuar.
- Se elimino la conexion con otras mascotas (radar/duelos).
- Chat IA con lista de tareas. Para activarlo despliega `worker/worker.js` en Cloudflare Workers,
  guarda tu clave como secreto `ANTHROPIC_API_KEY` y pega la URL del Worker en el engranaje del chat.
  Sin Worker, el chat guarda tareas en local ("agrega ...", "mis tareas", "listo 1").
