# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Arkanoid game in plain HTML, CSS and JavaScript with **zero third-party dependencies**: no frameworks, libraries, CDN links or build step. ESLint is the only exception, for development only; never import from `node_modules` in game code. Run `npm run lint` after changing JavaScript.

JavaScript uses ES modules, which browsers block over `file://`. Serve the repo root with `py -m http.server 8000` (`python` is not on PATH on the Windows dev machine).

## Workflow

- Large features go through a spec: `/spec` writes `specs/NN-slug.md`, then `/spec-impl` implements it. Only the user can start these skills, so suggest `/spec` instead of coding a large feature directly. Small changes need no spec.
- Only the user marks a spec as approved.
- Spec branches (`spec-NN-slug`) start from and merge into `spec-driven-design`, not `main`. `/spec-impl` branches from the current HEAD, so check the current branch first.
- Always reply to the user in Spanish. This applies to conversation only, not to files or commits.
- Write in-game text in Spanish. Write specs, code comments and commit messages in English. Commit subjects are imperative, without Conventional Commits prefixes.

## Sprites (`assets/spritesheet.js`)

- It is still a classic script with no exports. Before importing it from a module, add `export` and remove its override block in `eslint.config.js`.
- The image path `assets/spritesheet-breakout.png` resolves against the page URL, so the HTML page must be at the repo root.
- Block color names do not match the artwork: `cyan` looks green, `green` looks blue, `magenta` looks purple and `hotpink` looks orange.
- `gray` has no explosion frames of its own in the sheet; it reuses the `red` ones.
- `drawSprite` silently draws nothing for an unknown name or before `loadSpritesheet` finishes. Block names take a prefix: `block_red`.

## Skills

`spec` and `spec-impl` are third-party, pinned in `skills-lock.json`. Git tracks them in both `.agents/skills/` and `.claude/skills/`; keep the two copies identical.
