# SPEC 01 — MVP jugable de Arkanoid

> **Estado:** Borrador
> **Depende de:** Ninguna
> **Fecha:** 2026-12-08
> **Objetivo:** Crear un juego de Arkanoid de un solo nivel que se pueda jugar con el teclado, desde el inicio hasta la victoria o la derrota, en un navegador de escritorio.

## Alcance

**Incluye:**

- `index.html` en la raíz del repositorio con un canvas fijo de 800×600.
- Un nivel: un muro de 60 ladrillos en 10 columnas y 6 filas, con un color por fila.
- Control por teclado: `ArrowLeft` y `ArrowRight` mueven la pala, `Space` empieza y lanza, `P` pausa.
- Una bola de velocidad constante cuyo ángulo tras golpear la pala depende del punto de impacto.
- 3 vidas y 10 puntos por ladrillo. Todos los ladrillos se rompen de un golpe.
- Un marcador con puntos y vidas.
- Mensajes de inicio, lanzamiento, pausa, victoria y derrota dibujados en el canvas, en español.
- Sonidos de rebote y rotura de `assets/sounds/`.
- Una animación de explosión de ladrillos con los fotogramas de `assets/spritesheet.js`.
- Conversión de `assets/spritesheet.js` a módulo ES.

**Fuera de alcance (para futuras specs):**

- Más niveles o dificultad creciente.
- Power-ups.
- Controles de ratón y táctiles.
- Récords o cualquier otra persistencia.
- Puntos según el color y ladrillos que necesitan varios golpes.
- Escalado del canvas y diseño para móvil.
- Música, control de volumen y silencio.

## Modelo de datos

### Archivos

| Archivo                 | Responsabilidad                                                              |
| ----------------------- | ---------------------------------------------------------------------------- |
| `index.html`            | Página con el canvas. Carga `styles.css` y `src/main.js` como módulo.        |
| `styles.css`            | Fondo de página oscuro y canvas centrado.                                    |
| `src/main.js`           | Carga de los sprites, bucle del juego y transiciones de fase.                |
| `src/config.js`         | Constantes.                                                                  |
| `src/state.js`          | Creación del estado del juego y del muro de ladrillos.                       |
| `src/input.js`          | Eventos del teclado.                                                         |
| `src/physics.js`        | Movimiento de la pala y la bola, colisiones, puntos y vidas.                 |
| `src/render.js`         | Todo el dibujo en el canvas.                                                 |
| `src/audio.js`          | Reproducción de sonidos.                                                     |
| `assets/spritesheet.js` | Archivo existente. Se le añaden sentencias `export`.                         |
| `eslint.config.js`      | Archivo existente. Pierde el bloque de excepción de `assets/spritesheet.js`. |

### Constantes (`src/config.js`)

```js
export const CANVAS = { width: 800, height: 600 };
export const HUD_HEIGHT = 40; // the ball bounces on this line, not on y = 0
export const PADDLE = { width: 162, height: 14, y: 560, speed: 600 };
export const BALL = { size: 16, speed: 400, launchAngle: 30, maxAngle: 60 };
export const WALL = { columns: 10, left: 80, top: 80, brickWidth: 64, brickHeight: 32 };
export const ROW_COLORS = [ 'red', 'hotpink', 'yellow', 'cyan', 'green', 'magenta' ];
export const INITIAL_LIVES = 3;
export const POINTS_PER_BRICK = 10;
export const MAX_FRAME_TIME = 1 / 30;
```

### Estado del juego (`src/state.js`)

```js
const state = {
  phase: 'start', // 'start' | 'ready' | 'playing' | 'paused' | 'won' | 'lost'
  score: 0,
  lives: 3,
  paddle: { x: 319 },
  ball: { x: 392, y: 544, vx: 0, vy: 0 },
  bricks: [ /* { x, y, color } */ ],
  explosions: [ /* { x, y, color, elapsed } */ ],
};
```

Convenciones:

- El origen es la esquina superior izquierda. `x` e `y` son la esquina superior izquierda de cada objeto.
- Las distancias van en píxeles y las velocidades en píxeles por segundo.
- El tiempo de fotograma va en segundos. `explosion.elapsed` va en milisegundos, igual que `EXPLOSION_DURATION`.
- Los ángulos van en grados desde la vertical hacia arriba. Los ángulos positivos apuntan a la derecha.
- Un ladrillo destruido se elimina de `bricks`.

### Transiciones de fase

| Desde          | Desencadenante                          | Hasta     |
| -------------- | --------------------------------------- | --------- |
| `start`        | `Space`                                 | `ready`   |
| `ready`        | `Space` lanza la bola                   | `playing` |
| `playing`      | `P`                                     | `paused`  |
| `paused`       | `P`                                     | `playing` |
| `playing`      | Se pierde la bola y quedan vidas        | `ready`   |
| `playing`      | Se pierde la bola y no quedan vidas     | `lost`    |
| `playing`      | Se destruye el último ladrillo          | `won`     |
| `won` o `lost` | `Space` crea una partida nueva          | `ready`   |

Cualquier otra pulsación deja la fase sin cambios.

### Reglas del juego

- La pala se mueve en `ready` y `playing`, y nunca sale del canvas.
- En `ready` la bola descansa sobre el centro de la pala y la sigue.
- El ángulo de lanzamiento es siempre de 30° a la derecha.
- La bola rebota en la pared izquierda, en la pared derecha y en la línea inferior del marcador.
- El golpe con la pala solo cuenta mientras la bola cae. El ángulo nuevo es la distancia horizontal entre ambos centros, dividida por la mitad del ancho de la pala, limitada al rango de −1 a 1 y multiplicada por 60°.
- La bola destruye como máximo un ladrillo por fotograma. Si se solapa con varios, golpea el de mayor área de solapamiento.
- El golpe con un ladrillo invierte el eje de menor penetración y saca la bola del ladrillo.
- La bola se pierde cuando su borde superior pasa de `y = 600`. La pala conserva su posición.
- Las explosiones avanzan en todas las fases excepto `paused`. Cada una muestra sus 4 fotogramas en 150 ms en total.

### Textos en pantalla

| Dónde    | Texto                                                                   |
| -------- | ----------------------------------------------------------------------- |
| Marcador | `Puntos: N` a la izquierda y `Vidas: N` a la derecha                    |
| `start`  | `ARKANOID` / `Flechas: mover · P: pausa` / `Pulsa Espacio para empezar` |
| `ready`  | `Pulsa Espacio para lanzar`                                             |
| `paused` | `PAUSA` / `Pulsa P para continuar`                                      |
| `won`    | `¡HAS GANADO!` / `Puntos: N` / `Pulsa Espacio para jugar otra vez`      |
| `lost`   | `FIN DEL JUEGO` / `Puntos: N` / `Pulsa Espacio para jugar otra vez`     |

## Plan de implementación

1. Crear `index.html`, `styles.css`, `src/config.js` y un `src/main.js` que pinte el canvas de negro. Añadir `<link rel="icon" href="data:,">` para evitar un 404 del favicon. Prueba manual: ejecutar `py -m http.server 8000`, abrir `http://localhost:8000` y ver un canvas negro centrado.
2. Exportar `loadSpritesheet`, `drawSprite`, `drawFrame`, `EXPLOSION_FRAMES` y `EXPLOSION_DURATION` desde `assets/spritesheet.js`. Eliminar su bloque de excepción de `eslint.config.js`. Crear `src/state.js` y `src/render.js`, y dibujar el muro, la pala, la bola y el marcador cuando carguen los sprites. Prueba manual: ver la escena estática completa.
3. Crear `src/input.js` y el bucle con `requestAnimationFrame` en `src/main.js`. Limitar el tiempo de fotograma a `MAX_FRAME_TIME`. Crear `src/physics.js` con el movimiento de la pala. Implementar la transición de `start` a `ready`. Prueba manual: pulsar `Space` y mover la pala hasta ambos bordes.
4. Añadir el lanzamiento, el movimiento de la bola y los rebotes en las paredes, la línea del marcador y la pala. Devolver la bola perdida a la pala sin penalización. Prueba manual: lanzar la bola y dirigirla con distintas partes de la pala.
5. Añadir las colisiones con ladrillos, su eliminación y los puntos. Prueba manual: romper ladrillos desde abajo y desde un lado, y ver que los puntos suben de 10 en 10.
6. Añadir las vidas, las fases `won` y `lost`, y la partida nueva con `Space`. Prueba manual: perder 3 bolas y empezar de nuevo.
7. Añadir los mensajes de todas las fases y la pausa con `P`. Prueba manual: recorrer cada fase y leer su texto.
8. Añadir las explosiones al estado, a la actualización y al dibujo. Prueba manual: romper un ladrillo, ver la animación y comprobar que la pausa la congela.
9. Crear `src/audio.js`. Hacer que `src/physics.js` devuelva los eventos `'bounce'` y `'break'` de cada fotograma, y reproducirlos desde `src/main.js`. Prueba manual: oír un sonido distinto para los rebotes y los ladrillos.
10. Actualizar `README.md` con la forma de ejecutar el juego y sus controles. Sustituir la nota de `CLAUDE.md` que dice que `assets/spritesheet.js` es un script clásico.

## Criterios de aceptación

- [ ] `http://localhost:8000` carga sin errores en la consola del navegador.
- [ ] `npm run lint` termina sin errores.
- [ ] El juego no carga ningún recurso externo al repositorio.
- [ ] La pantalla de inicio muestra `Pulsa Espacio para empezar`.
- [ ] Una partida nueva muestra 60 ladrillos en 10 columnas y 6 filas, `Puntos: 0` y `Vidas: 3`.
- [ ] `ArrowLeft` y `ArrowRight` mueven la pala, que se detiene en ambos bordes del canvas.
- [ ] Antes del lanzamiento, la bola sigue a la pala.
- [ ] `Space` lanza la bola hacia arriba y a la derecha.
- [ ] Mantener pulsado `Space` en la pantalla de inicio no lanza la bola.
- [ ] Un golpe en la mitad izquierda de la pala envía la bola a la izquierda, y uno en la mitad derecha la envía a la derecha.
- [ ] Cada ladrillo desaparece de un golpe y suma exactamente 10 puntos.
- [ ] Cada ladrillo destruido muestra una explosión en su lugar.
- [ ] Los rebotes en las paredes, la línea del marcador y la pala reproducen `ball-bounce.mp3`.
- [ ] Los ladrillos destruidos reproducen `break-sound.mp3`.
- [ ] `P` durante el juego detiene la bola, la pala y las explosiones, y muestra `PAUSA`. Un segundo `P` reanuda la partida.
- [ ] Perder una bola con vidas restantes resta una vida, conserva los puntos y los ladrillos que quedan, y devuelve la bola a la pala.
- [ ] Perder la tercera bola muestra `FIN DEL JUEGO` y la puntuación final.
- [ ] Destruir el último ladrillo muestra `¡HAS GANADO!` y `Puntos: 600`.
- [ ] `Space` tras ganar o perder inicia una partida nueva con 60 ladrillos, 0 puntos y 3 vidas, sin mostrar la pantalla de inicio.
- [ ] Las flechas y `Space` no desplazan la página.

## Decisiones

- **Sí:** un solo nivel. Es el juego más pequeño con un ciclo completo de victoria y derrota.
- **No:** tres niveles o un nivel infinito. Necesitan datos de niveles o transiciones que el MVP no necesita.
- **Sí:** solo teclado. El usuario lo eligió frente a teclado y ratón; es el control más simple.
- **Sí:** 10 puntos por cualquier ladrillo. Los valores por color añaden reglas sin cambiar el juego.
- **No:** récord guardado. El máximo siempre es de 600 puntos, así que un récord aporta poco con un solo nivel.
- **Sí:** sonidos, explosiones y pausa. Los assets de los dos primeros ya existen y la pausa cuesta poco.
- **No:** power-ups. Son lo bastante grandes para tener su propia spec.
- **Sí:** canvas de 800×600 con ladrillos de 64×32. Los ladrillos miden exactamente el doble que su sprite, así que escalan con limpieza.
- **No:** ladrillos grises. Las seis filas usan los seis colores que tienen fotogramas de explosión propios.
- **Sí:** orden de filas `red`, `hotpink`, `yellow`, `cyan`, `green`, `magenta`. En los gráficos se ven rojo, naranja, amarillo, verde, azul y morado.
- **Sí:** ángulo según el punto de impacto. Permite al jugador apuntar.
- **No:** reflejo simple en la pala. El jugador apenas podría dirigir la bola.
- **Sí:** velocidad constante de la bola. La velocidad creciente puede llegar con una spec de dificultad.
- **Sí:** límite de 60° desde la vertical. La bola conserva siempre al menos la mitad de su velocidad en el eje vertical, así que no puede quedarse atascada moviéndose de lado.
- **Sí:** ángulo de lanzamiento fijo. Hace que el inicio de cada bola sea predecible y fácil de probar.
- **Sí:** pala con el tamaño original de su sprite, 162×14. Evita la distorsión.
- **Sí:** módulos pequeños en `src/`. Las specs posteriores pueden ampliarlos por separado.
- **No:** un único `game.js`. Es más corto ahora, pero más difícil de ampliar.
- **Sí:** la física devuelve eventos y `src/main.js` reproduce los sonidos. La física queda independiente de la API de audio del navegador.
- **Sí:** documentación y specs en español; código, comentarios y commits en inglés. Lo decidió el usuario.

## Riesgos

| Riesgo                                                                | Mitigación                                                                                                |
| --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Un fotograma largo hace que la bola atraviese un ladrillo o la pala   | `MAX_FRAME_TIME` limita la bola a unos 13 px por fotograma, menos que la altura de la pala.               |
| El navegador bloquea un sonido o no puede reproducirlo                | Capturar la promesa rechazada de `play()`. El juego continúa sin ese sonido.                              |
| La repetición automática de teclas salta una fase                     | Ignorar los eventos `keydown` con `event.repeat` para `Space` y `P`.                                      |
| La ventana pierde el foco con una flecha pulsada                      | Soltar todas las teclas en el evento `blur` de la ventana.                                                |
| La hoja de sprites no carga                                           | `assets/spritesheet.js` ya registra el error. El bucle no arranca y el canvas se queda en negro.          |

## Qué **no** está en esta spec

- Más niveles o dificultad creciente.
- Power-ups.
- Controles de ratón y táctiles.
- Récords o cualquier otra persistencia.
- Puntos según el color y ladrillos que necesitan varios golpes.
- Escalado del canvas y diseño para móvil.
- Música, control de volumen y silencio.

Cada uno de esos puntos, si llega, va en su propia spec.
