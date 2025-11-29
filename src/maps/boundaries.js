// src/maps/boundaries.js


import { scaleFactor } from "../constants/scale";
import { getPromptForBoundary } from "../prompts/versePrompts";
// Internal storage for boundary definitions and active collider entities
const _boundaryDefs = new Map(); // id -> def
const _boundaryColliders = new Map(); // id -> collider entity

export function addBoundariesAndCollisions(k, map, layers, player, displayGuessVerse, opts = {}) {
  // opts.layerNames: optional string or array of layer names to treat as boundary layers
  const configuredNames = Array.isArray(opts.layerNames)
    ? opts.layerNames.map(n => String(n).toLowerCase())
    : (opts.layerNames ? [String(opts.layerNames).toLowerCase()] : null);

  for (const layer of layers) {
    // Detect boundary layers in multiple ways:
    //  - explicit config via opts.layerNames
    //  - layer name that contains 'boundar' (covers 'boundaries', 'boundary', 'boundaries_extra')
    //  - a Tiled layer property named `isBoundary` set to true
    const lname = (layer.name || '').toLowerCase();
    const hasPropIsBoundary = !!(layer.properties && Array.isArray(layer.properties) && layer.properties.find(p => p.name === 'isBoundary' && (p.value === true || p.value === 'true')));
    const isBoundaryLayer = (configuredNames && configuredNames.includes(lname)) || lname.includes('boundar') || hasPropIsBoundary;
    if (isBoundaryLayer) {
      // Apply layer offset if present
      const offsetX = layer.offsetx || 0;
      const offsetY = layer.offsety || 0;
      for (const boundary of layer.objects) {
        // Polygon support
        if (boundary.polygon && Array.isArray(boundary.polygon)) {
          // Convert polygon points to world coordinates (scale and offset)
          const points = boundary.polygon.map(pt => k.vec2(pt.x * scaleFactor, pt.y * scaleFactor));
          const bx = (boundary.x + offsetX) * scaleFactor;
          const by = (boundary.y + offsetY) * scaleFactor;
          // Draw debug polygon
          const collider = k.add([
            k.area({ shape: new k.Polygon(points) }),
            k.body({ isStatic: true }),
            k.pos(bx, by),
            boundary.name,
          ]);
          // store definition and collider
          _boundaryDefs.set(boundary.id, { type: 'polygon', points, bx, by, name: boundary.name });
          _boundaryColliders.set(boundary.id, collider);
          k.add([
            k.polygon(points),
            k.color(0, 0, 255),
            k.opacity(0.2),
            k.pos(bx, by),
            "debug-boundary"
          ]);
          continue;
        }
        // Rectangle fallback (existing logic)
        if (!boundary.width || !boundary.height) continue;
        console.log("Boundary:", boundary.name);
        // Expand small named prop boundaries for easier interaction
        let bwidth = boundary.width * scaleFactor;
        let bheight = boundary.height * scaleFactor;
        let bx = (boundary.x + offsetX) * scaleFactor;
        let by = (boundary.y + offsetY) * scaleFactor;
        const MIN_SIZE = 16 * scaleFactor; // 16px (1 tile)
        if (boundary.name === "sofa-table" && bheight < 32 * scaleFactor) {
          const centerY = by + bheight / 2;
          bheight = 32 * scaleFactor;
          by = centerY - bheight / 2;
        } else if (boundary.name === "bed" && bwidth < 32 * scaleFactor) {
          const centerX = bx + bwidth / 2;
          bwidth = 32 * scaleFactor;
          bx = centerX - bwidth / 2;
        } else if (["cs-degree", "library", "projects", "resume"].includes(boundary.name) && (bwidth < MIN_SIZE || bheight < MIN_SIZE)) {
          const centerX = bx + bwidth / 2;
          const centerY = by + bheight / 2;
          bwidth = Math.max(bwidth, MIN_SIZE);
          bheight = Math.max(bheight, MIN_SIZE);
          bx = centerX - bwidth / 2;
          by = centerY - bheight / 2;
        } else if (boundary.name && (bwidth < MIN_SIZE || bheight < MIN_SIZE)) {
          const centerX = bx + bwidth / 2;
          const centerY = by + bheight / 2;
          bwidth = Math.max(bwidth, MIN_SIZE);
          bheight = Math.max(bheight, MIN_SIZE);
          bx = centerX - bwidth / 2;
          by = centerY - bheight / 2;
        }
        // Draw debug rectangle for collision area
        k.add([
          k.rect(bwidth, bheight),
          k.color(boundary.name ? 0 : 0, boundary.name ? 255 : 0, boundary.name ? 0 : 255), // green for named, blue for unnamed
          k.opacity(0.2),
          k.pos(bx, by),
          "debug-boundary"
        ]);
        const collider = k.add([
          k.area({
            shape: new k.Rect(k.vec2(0), bwidth, bheight),
          }),
          k.body({ isStatic: true }),
          k.pos(bx, by),
          boundary.name,
        ]);
        _boundaryDefs.set(boundary.id, { type: 'rect', bx, by, bwidth, bheight, name: boundary.name });
        _boundaryColliders.set(boundary.id, collider);

        // Verse triggers
        if (boundary.name && (boundary.name !== "exit" && boundary.name !== "castle" && boundary.name !== "exit_camp" && boundary.name !== "camp")) {
          const versePrompt = getPromptForBoundary(boundary.name);
          player.onCollide(boundary.name, () => {
            if (player.isInDialogue) return;
            player.isInDialogue = true;
            displayGuessVerse(versePrompt.verse, versePrompt.answer, (isCorrect) => {
              setTimeout(() => {
                player.isInDialogue = false;
                document.getElementById("textbox-container").style.display = "none";
              }, isCorrect ? 1000 : 0);
            });
          });
        }

        // Scene transition triggers
        if (boundary.name === "exit") {
          player.onCollide("exit", () => {
            console.log("Exit triggered!");
            k.go("outdoors");
          });
        }
        if (boundary.name === "castle") {
          player.onCollide("castle", () => {
            console.log("Castle triggered!");
            // When returning to outdoors, use spawn point 'castle_exit'
            k.go("main", { spawn: "castle_exit" });
          });
        }
        if (boundary.name === "camp") {
          player.onCollide("camp", () => {
            console.log("Camp triggered!");
            // When returning to outdoors, use spawn point 'camp_exit'
            k.go("camp", { spawn: "player" });
          });
        }
        if (boundary.name === "exit_camp") {
          player.onCollide("exit_camp", () => {
            console.log("Exit Camp triggered!");
            // When returning to outdoors, use spawn point 'camp_exit'
            k.go("outdoors", { spawn: "outside_camp" });
          });
        }
      }
    }
  }
}

/**
 * Toggle visibility of debug boundary visuals (rects/polygons tagged `debug-boundary`).
 * This does not change collision behavior, it only shows/hides the debug geometry.
 */
export function toggleBoundaryDebug(k, show) {
  try {
    const debugs = k.get("debug-boundary") || [];
    for (const d of debugs) {
      // kaboom/kaplay exposes `hidden` on objects created via k.add
      if (typeof d.hidden !== "undefined") {
        d.hidden = !show;
      } else if (typeof d.opacity !== "undefined") {
        d.opacity = show ? 0.2 : 0;
      }
    }
    console.log(`[BOUNDARY-DEBUG] debug-boundary visibility set to ${show}`);
  } catch (e) {
    console.warn('[BOUNDARY-DEBUG] toggle failed', e);
  }
}

/**
 * Convenience: register a key to toggle debug boundary visuals. Default key: 'b'
 */
export function registerBoundaryDebugToggle(k, key = 'b') {
  let shown = true;
  k.keyPress(key, () => {
    shown = !shown;
    toggleBoundaryDebug(k, shown);
  });
}

/**
 * Disable collision bodies for boundaries (keeps debug geometry). Returns number disabled.
 */
export function disableBoundaryCollisions() {
  let count = 0;
  for (const [id, collider] of _boundaryColliders.entries()) {
    try {
      if (collider && typeof collider.destroy === 'function') {
        collider.destroy();
      }
    } catch (e) {}
    _boundaryColliders.delete(id);
    count++;
  }
  console.log(`[BOUNDARY-DEBUG] disabled ${count} boundary colliders`);
  return count;
}

/**
 * Recreate boundary colliders from stored definitions. Returns number created.
 * This will re-add static bodies and reattach the original boundary.name tag.
 */
export function enableBoundaryCollisions(k, player, displayGuessVerse) {
  let count = 0;
  for (const [id, def] of _boundaryDefs.entries()) {
    if (_boundaryColliders.has(id)) continue; // already exists
    try {
      if (def.type === 'rect') {
        const c = k.add([
          k.area({ shape: new k.Rect(k.vec2(0), def.bwidth, def.bheight) }),
          k.body({ isStatic: true }),
          k.pos(def.bx, def.by),
          def.name,
        ]);
        _boundaryColliders.set(id, c);
      } else if (def.type === 'polygon') {
        const c = k.add([
          k.area({ shape: new k.Polygon(def.points) }),
          k.body({ isStatic: true }),
          k.pos(def.bx, def.by),
          def.name,
        ]);
        _boundaryColliders.set(id, c);
      }
      count++;
    } catch (e) {
      console.warn('[BOUNDARY-DEBUG] enable failed for id', id, e);
    }
  }
  console.log(`[BOUNDARY-DEBUG] enabled ${count} boundary colliders`);
  return count;
}

/**
 * Convenience: register a key to toggle collision bodies. Default key: 'n'
 */
export function registerBoundaryCollisionToggle(k, player, displayGuessVerse, key = 'n') {
  let enabled = true;
  k.keyPress(key, () => {
    if (enabled) {
      disableBoundaryCollisions();
    } else {
      enableBoundaryCollisions(k, player, displayGuessVerse);
    }
    enabled = !enabled;
  });
}
