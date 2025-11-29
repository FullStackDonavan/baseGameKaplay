```markdown
# Copilot Instructions for AI Agents

This file contains concise, repository-specific guidance to help AI agents be productive in this Kaplay/Kaboom + Vite 2D game template.

## Big picture
- Scenes are the primary units: `src/scenes/*` (examples: `mainScene.js`, `outdoors.js`, `camp.js`). Each scene loads a Tiled map, creates a player and NPCs, and wires collisions & transitions.
- Maps are JSON files in `public/`; `src/maps/loadMap.js` flattens group layers and exposes `groundLayer`, `boundariesLayer`, and `spawnpointsLayer`.
- Entities live in `src/entities/` (e.g., `player.js`, `npc.js`) and are created via factory functions using the engine `k` context. Entities rely on a `z` property set to `pos.y` for depth ordering.

## Key integration points (examples)
- Map loading: `src/maps/loadMap.js` (flattenLayers, getPlayerSpawn). Use `getPlayerSpawn(layers, spawnName)` to find spawn coordinates.
- Boundaries & collisions: `src/maps/boundaries.js` — supports rectangles and polygons, applies layer offsets, scales coordinates with `scaleFactor`, and registers named collision handlers (e.g., `exit`, `castle`, `camp`).
- Transitions: `src/ui/transition.js` — provides `createTransition(k, opts)` and uses a manual opacity tween fallback to handle different Kaplay/Kaboom APIs.
- Player factory: `src/entities/player.js` — uses `k.make(...)` with components `sprite`, `area`, `body`, `pos`, and an object containing `speed`, `direction`, `isInDialogue`, and `z`.

## Project-specific conventions
- Depth sorting: set entity.z = entity.pos.y after placement. Example: `player.z = player.pos.y` (see `src/scenes/*`).
- Scale: visuals and coordinates are scaled via `scaleFactor` from `src/constants/scale.js` — apply when converting Tiled pixels to world coordinates.
- Spawn naming: spawn objects live in the `spawnpoints` layer; scenes pass a `spawn` param to `k.go(...)` when changing scenes (see `boundaries.js` triggers using `k.go("main", { spawn: "castle_exit" })`).
- Collision naming: object `name` in the `boundaries` layer is used as the collision tag and handler key. Small prop boundaries are expanded in `boundaries.js` for reliability (e.g., `sofa-table`, `bed`).

## Developer workflows (what works here)
- Run locally: `npm install` then `npm run dev` (Vite dev server). See `README.MD`.
- Build: `npm run build` → outputs `dist/`.
- Preview production build: `npm run preview`.
- Deploy: follow `HOW_TO_DEPLOY.MD` (update `vite.config.js` base for GitHub Pages if needed).

## Debugging tips for agents
- Many debug logs exist (look for `console.log` in `src/scenes/` and `src/ui/transition.js`). Enable `window.DEBUG_Z_SORT = true` if present in codepaths to inspect draw-order behavior.
- Visual debug geometry: `boundaries.js` adds `debug-boundary` rects/polygons. Use these to verify collision area placement and scaling.
- Transition opacity: `createTransition` sets opacity defensively; if a fade doesn't work, check for differences between `fade.opacity` property vs a function API.

## Safe edit patterns
- When changing scene or map-loading logic, update both `src/maps/loadMap.js` and scenes that call it (`src/scenes/*`) — spawn offsets and layer flattening are relied upon by multiple scenes.
- Prefer non-breaking defensive code when interfacing with Kaboom/Kaplay APIs (see `createTransition` manual tween pattern).
- When adding new named boundaries in Tiled, mirror any game logic by name in `src/maps/boundaries.js` (e.g., triggers for `exit`, `castle`, `camp`).

## Files to inspect for common tasks
- Spawn/scene flow: `src/maps/loadMap.js`, `src/maps/boundaries.js`, `src/scenes/outdoors.js`.
- Entity creation: `src/entities/player.js`, `src/entities/npc.js`, `src/entities/mapEntity.js`.
- UI & prompts: `src/ui/transition.js`, `src/ui/dialogueBox.js`, `src/prompts/versePrompts.js`.

---

If any section is unclear or you want more examples (e.g., a short walkthrough for adding a new boundary-triggered interaction), tell me which area to expand and I will iterate.

_Last updated: October 16, 2025_
```
```js
