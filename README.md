# 🐾 Colombia Monster Tamagotchi

Un tamagotchi en pixel art con **10 animales de Colombia**. Cada uno vive en su propio cuarto, tiene su propio minijuego, colecciona sus accesorios y evoluciona en 5 fases hasta su forma **Golden**, cuando abre la puerta y queda libre en su hábitat.

Funciona en el navegador (celular, Raspberry Pi o computador), sin instalar nada y sin servicios externos.

> Creado por 山本 (Yamamoto).

## ✨ Características

- **10 monsters:** jaguar, oso de anteojos, cóndor, guacamaya, capibara, loro, tití, conejo, pinscher y pitbull.
- **Un cuarto distinto por animal** (selva, páramo, cumbre, Caribe, humedal, lluvia del Pacífico, Amazonas, llanos, hogar y costa).
- **Evolución individual en 5 fases:** cada animal avanza por su cuenta y tiene sus propios nombres de forma.
- **Un minijuego propio por animal**, ligado a su hábitat. Para evolucionar hay que superar una meta de puntos.
- **Accesorios coleccionables** (4 por animal) con pequeñas animaciones al tocarlos.
- **Tienda:** comida especial que da más XP y mejoras permanentes del cuarto.
- **Misiones diarias:** 3 retos nuevos cada día con premio en monedas.
- **Forma Golden y liberación:** al llegar a la fase 5 el animal sale por la puerta y vive libre; puedes visitarlo desde el Monsterdex.
- **Nombre propio** para cada mascota.
- **Marco de consola de juego** que se adapta a pantallas verticales y horizontales (incluida la Raspberry Pi).

## 🎮 Cómo se juega

**Botones de acción** (los 4 círculos de colores):

| Botón | Qué hace |
|---|---|
| ❤️ Acariciar | +5 monedas y mejora el ánimo |
| ⚔️ Entrenar | +15 monedas; gasta 15% de saciedad y 10% de salud (necesita saciedad ≥ 15% y salud ≥ 20%) |
| 🍎 Comer | Cae una manzana al piso y la mascota va a comerla (+25% saciedad) |
| 💊 Curar | +30% de salud |

**Toca el cuarto:** la mascota, la chimenea (+4 de salud), el librero, la planta (+3 monedas), la ventana y los accesorios que hayas comprado.

**Menú:** el botón **☰** flotante abre un abanico con Misiones, Juego, Tienda, Dex (Monsterdex) y Nombre. Cuando liberas a los 10 se suma el botón Reserva.

**Estado:** la saciedad baja con el tiempo; si cae por debajo de 25%, empieza a bajar la salud y la mascota se pone triste.

## 🧬 Cómo evoluciona

Para pasar de una fase a la siguiente se necesitan **dos cosas**:

1. **Energía llena** (la barra *Energía*): se llena con las acciones de la tabla de abajo.
2. **Superar la prueba:** conseguir la meta de puntos en el minijuego propio del animal (botón **▶ Jugar**).

XP necesaria para cada salto de fase: **80, 130, 190 y 270**. La mascota avisa con mensajes cuando va por la mitad, cuando le falta superar la prueba, y antes de evolucionar.

| Acción | XP base |
| --- | --- |
| Acariciar | 3 |
| Entrenar | 6 |
| Dar de comer | 5 |
| Curar | 2 |
| Chimenea | 3 |
| Librero | 3 |
| Planta | 3 |
| Ventana | 3 |
| Tocar a la mascota | 1 |
| Terminar un minijuego | 4 |
| Usar un accesorio | 2 |

La **acción favorita** de cada animal da el doble de XP. La comida especial multiplica el XP al comer.

### Evolución de cada animal

| Animal | Acción favorita (XP x2) | Fase 1 | Fase 2 | Fase 3 | Fase 4 | Fase 5 (Golden) |
| --- | --- | --- | --- | --- | --- | --- |
| Leopardo | entrenar | Cachorro Manchado | Felino Ágil | Jaguar Cazador | Rey de la Selva | Jaguar Golden |
| Oso | comer | Osezno Curioso | Oso Explorador | Oso Andino | Guardián del Páramo | Oso Golden |
| Cóndor | mirar por la ventana | Polluelo | Pichón Planeador | Cóndor Joven | Señor de los Andes | Cóndor Golden |
| Guacamaya | caricias | Pichón Colorido | Guacamaya Joven | Guacamaya Real | Reina del Caribe | Guacamaya Golden |
| Capibara | chimenea | Capi Bebé | Capi Nadador | Capibara Sabio | Rey del Humedal | Capibara Golden |
| Loro | leer en el librero | Lorito Parlanchín | Loro Aprendiz | Loro Charlatán | Maestro del Pacífico | Loro Golden |
| Tití | regar la planta | Tití Bebé | Tití Saltarín | Tití Acróbata | Señor de las Lianas | Tití Golden |
| Conejo | tocar a la mascota | Gazapo | Conejo Veloz | Conejo del Llano | Rey de la Sabana | Conejo Golden |
| Pinscher | entrenar | Cachorro Valiente | Pinscher Alerta | Pinscher Guardián | Campeón del Hogar | Pinscher Golden |
| Pitbull | curar | Cachorro Fuerte | Pitbull Leal | Pitbull Atleta | Campeón de la Costa | Pitbull Golden |

### Minijuegos

Cada partida gasta 8% de saciedad (hace falta al menos 20%) y da monedas y XP. Si superas la meta de la fase, se cumple la prueba de evolución.

| Animal | Hábitat | Minijuego | Tipo | Metas por fase |
| --- | --- | --- | --- | --- |
| Leopardo | Selva | Cacería en la selva | correr y saltar | 8 → 14 → 20 → 28 |
| Oso | Páramo | Cosecha del páramo | tocar objetivos | 12 → 18 → 24 → 32 |
| Cóndor | Cumbre | Vuelo entre picos | volar entre obstáculos | 4 → 8 → 12 → 18 |
| Guacamaya | Caribe | Frutas del Caribe | atrapar objetos | 10 → 16 → 22 → 30 |
| Capibara | Humedal | Nado del humedal | cambiar de carril | 8 → 14 → 20 → 28 |
| Loro | Pacífico | Repite el canto | memoria de secuencias | 4 → 6 → 8 → 10 |
| Tití | Amazonas | Lianas del Amazonas | tiempo justo | 4 → 7 → 10 → 14 |
| Conejo | Llanos | Madrigueras del llano | parejas de cartas | 50 → 70 → 85 → 95 |
| Pinscher | Hogar | Guardián del hogar | tocar objetivos | 12 → 18 → 24 → 32 |
| Pitbull | Costa | Carrera en la costa | correr y saltar | 8 → 14 → 20 → 28 |

## 🎀 Accesorios

Cada animal tiene 4 accesorios que se compran en la **Tienda**. Al tocarlos en el cuarto, la mascota camina hasta ellos y hace una animación (rascar, jugar con la pelota, beber, tocar el tambor, dormir, columpiarse o posarse). Cada uso da 2 monedas y un poco de XP. Al completar los 4 de un animal ganas **100 monedas** extra.

| Animal | Accesorios (precio en monedas) |
| --- | --- |
| Leopardo | Tronco rascador (40), Coco rodante (70), Tambor tribal (100), Liana colgante (140) |
| Oso | Cuenco de miel (40), Manta de lana (70), Piña gigante (100), Hamaca de lana (140) |
| Cóndor | Charco de nieve (40), Roca redonda (70), Pluma gigante (100), Percha de cumbre (140) |
| Guacamaya | Bebedero de frutas (40), Maraca (70), Tambor caribeño (100), Percha tropical (140) |
| Capibara | Bañera de lirios (40), Cojín de juncos (70), Balón de playa (100), Neumático colgante (140) |
| Loro | Marimba (40), Espejito (70), Bebedero del Pacífico (100), Percha del Pacífico (140) |
| Tití | Banano (40), Coco (70), Tronco trepador (100), Liana del Amazonas (140) |
| Conejo | Zanahoria gigante (40), Cuenco de agua (70), Cama de heno (100), Columpio de heno (140) |
| Pinscher | Pelota roja (40), Hueso (70), Cojín rojo (100), Cuerda colgante (140) |
| Pitbull | Balón de playa (40), Hueso (70), Plato de agua (100), Llanta colgante (140) |

## 🛒 Tienda, misiones y monedas

| Producto | Precio | Efecto |
|---|---|---|
| Mango dorado | 40 | +35% saciedad, XP x2 al comer |
| Banquete real | 90 | +60% saciedad, +20% salud, XP x3 al comer |
| Alfombra real | 80 | Borde dorado en tu alfombra |
| Lámpara de pie | 60 | Luz cálida junto al librero |
| Cama acolchada | 100 | Un rincón para descansar |
| Guirnalda de luces | 50 | Luces que parpadean en la pared |

**Misiones diarias:** 3 retos al día (acariciar, dar de comer, entrenar, jugar, etc.). Cada una paga entre 20 y 35 monedas y, si completas las tres, hay **30 monedas** de bonus. Se renuevan cada día.

## 🚪 Forma Golden y liberación

Al llegar a la fase 5 el animal toma su forma **Golden** (más parecida al animal real). Unos segundos después camina hasta una puerta, la abre y sale: queda **libre en su hábitat** y recibes **200 monedas**. Desde el Monsterdex puedes visitarlo, pero ya no necesita cuidados. Para seguir jugando, elige otro monster.

## 🏆 Cuando liberas a los 10

Al liberar al décimo monster pasan cuatro cosas especiales:

- **🎉 Gran fiesta y título:** fuegos artificiales y un desfile con los 10 monsters, el título permanente **Guardián de la Biodiversidad de Colombia** (🏅 en la barra de arriba y en el Monsterdex) y **500 monedas**.
- **🌿 Reserva natural:** un lugar donde los 10 viven juntos. Caminan, se saludan, puedes tocarlos para ver su nombre y su forma, y sacar una **foto** que se guarda en tus descargas. Se abre desde el botón **Reserva** del menú.
- **🥚 Monstruo legendario secreto:** en el Monsterdex aparece un **huevo dorado**. Es el **Guardián Dorado** y evoluciona como los demás: Huevo Dorado → Cría Dorada → Guardián Joven → Guardián de Guatavita → Guardián de El Dorado. Vive en un templo dorado, su minijuego es *Tesoro de Guatavita* (atrapar monedas y esmeraldas; metas 14 → 20 → 28 → 38) y también tiene 4 accesorios. Cuando llega a la fase 5 también queda libre en su hábitat.
- **👑 Modo Maestro:** se activa en la ventana de **Juego**. Los minijuegos son más difíciles (más velocidad y menos tiempo) y los premios en monedas valen **x2**. Trae dos exclusivos en la tienda: **Corona de Guardián** (500 monedas) y **Aura dorada** (400 monedas), que se ven en todos los monsters. Además los animales libres te visitan en la Reserva con **regalos** (de 30 a 80 monedas, uno cada 20 minutos y hasta 3 acumulados).

## 📱 Pantallas

El juego tiene forma de consola portátil y se adapta solo:

- **Vertical (celular):** pantalla arriba y controles abajo.
- **Horizontal ancho (Raspberry Pi 800x480, 1024x600, computador):** menú a la izquierda, pantalla al centro, botones y barras a la derecha.
- **Horizontal pequeño (480x320):** dos columnas compactas.

## 🗂️ Estructura del proyecto

```
index.html          Pantalla del juego (consola, menús y ventanas)
manifest.json       Datos de la web app
sw.js               Service worker (lista de archivos para caché)
src/css/style.css   Marco de consola y diseño adaptable
src/js/data.js      Datos: animales, evolución, metas, accesorios, tienda
src/js/sprites.js   Dibujos pixel art (fases 1-4 y forma Golden)
src/js/rooms.js     Cuartos temáticos y hábitats
src/js/accessories.js  Dibujo y animación de accesorios
src/js/games.js     Los minijuegos de cada animal
src/js/app.js       Lógica principal: estado, evolución, escena, liberación
src/js/endgame.js    Fiesta final, Reserva natural y regalos
src/js/extras.js    Tienda, misiones diarias y ventana de minijuego
```

## 🧪 Probarlo en local

No necesita instalación. Desde la carpeta del proyecto:

```bash
python3 -m http.server 8080
```

Abre `http://localhost:8080` en el navegador (en Termux funciona igual).

## 💾 Datos guardados

La partida se guarda en el navegador (`localStorage`, clave `monster_co_v8_state`; la primera vez importa, sin modificarla, la partida de la clave anterior `monster_co_v4_state`). Cada animal guarda su propia fase, energía, prueba y nombre. Borrar los datos del sitio reinicia todo. El enlace **Reiniciar** solo reinicia al animal que estás cuidando.

## 🤝 Cómo colaborar

El trabajo se organiza con **ramas e issues**:

1. Crea o elige un issue (hay plantillas para *errores* e *ideas*).
2. Trabaja en una rama nueva: `feature/nombre-corto`.
3. Abre un *pull request* que mencione el issue (`Closes #N`).
4. La rama principal no se toca hasta que la versión esté probada.

## 📜 Historial de versiones

| Versión | Novedades |
|---|---|
| v9.0 | Menú flotante en abanico, fiesta final, Reserva natural, monstruo legendario y Modo Maestro |
| v8.3 | Mensajes de la mascota en una franja bajo la pantalla, planta sin tapar, ajustes de tamaño |
| v8.1 | Marco de consola de juego, diseño adaptable, sin pantalla completa |
| v8.0 | Minijuego propio por animal, accesorios coleccionables, botones y barras grandes |
| v7.0 | Tienda, misiones diarias, minijuegos y liberación en la forma Golden |
| v6.0 | Evolución individual, formas Golden, cuartos temáticos, nombres |
| v5.0 | Habitación en pixel art con interacción |
