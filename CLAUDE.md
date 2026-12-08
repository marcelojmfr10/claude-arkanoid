# CLAUDE.md

Este archivo orienta a Claude Code (claude.ai/code) cuando trabaja con el código de este repositorio.

## Proyecto

Juego de Arkanoid en HTML, CSS y JavaScript puros, con **cero dependencias de terceros**: sin frameworks, librerías, enlaces a CDN ni paso de compilación. ESLint es la única excepción, solo para desarrollo; nunca importes desde `node_modules` en el código del juego. Ejecuta `npm run lint` después de cambiar JavaScript.

El JavaScript usa módulos ES, que los navegadores bloquean con `file://`. Sirve la raíz del repositorio con `py -m http.server 8000` (`python` no está en el PATH de la máquina de desarrollo Windows).

## Flujo de trabajo

- Las funcionalidades grandes pasan por una spec: `/spec` escribe `specs/NN-slug.md` y después `/spec-impl` la implementa. Solo el usuario puede iniciar estas skills, así que sugiere `/spec` en vez de programar directamente una funcionalidad grande. Los cambios pequeños no necesitan spec.
- Solo el usuario marca una spec como aprobada.
- Las ramas de specs (`spec-NN-slug`) parten de `spec-driven-design` y se fusionan en ella, no en `main`. `/spec-impl` crea la rama desde el HEAD actual, así que comprueba antes la rama actual.

## Idioma

- Responde siempre al usuario en español.
- Escribe en español la documentación (`CLAUDE.md`, `README.md`), las specs y los textos visibles del juego.
- Escribe en inglés todo el código, incluidos los nombres y los comentarios, y los mensajes de commit. El asunto del commit va en imperativo, sin prefijos de Conventional Commits.

## Sprites (`assets/spritesheet.js`)

- Todavía es un script clásico sin exports. Antes de importarlo desde un módulo, añade `export` y elimina su bloque de excepción en `eslint.config.js`.
- La ruta de la imagen `assets/spritesheet-breakout.png` se resuelve respecto a la URL de la página, así que la página HTML debe estar en la raíz del repositorio.
- Los nombres de color de los bloques no coinciden con los gráficos: `cyan` se ve verde, `green` se ve azul, `magenta` se ve morado y `hotpink` se ve naranja.
- `gray` no tiene fotogramas de explosión propios en la hoja; reutiliza los de `red`.
- `drawSprite` no dibuja nada, sin avisar, si el nombre es desconocido o si `loadSpritesheet` no ha terminado. Los nombres de bloque llevan prefijo: `block_red`.

## Skills

`spec` y `spec-impl` son de terceros y sus versiones están fijadas en `skills-lock.json`. Git las registra tanto en `.agents/skills/` como en `.claude/skills/`; mantén idénticas las dos copias.
