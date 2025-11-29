// src/scenes/main.js
import { k } from "../kaplayCtx";
import { displayGuessVerse } from "../utils/dialogueUtils";
import { setCamScale } from "../utils/cameraUtils";
import { updateCamera, setupCameraResize } from "../camera/cameraManager";

import { scaleFactor } from "../constants/scale";
import { createPlayer } from "../entities/player";
import { createMapEntity } from "../entities/mapEntity";
import { createNPC } from "../entities/npc";

import { loadMap, getPlayerSpawn } from "../maps/loadMap";
import { addBoundariesAndCollisions, toggleBoundaryDebug } from "../maps/boundaries";
import { registerPlayerInput } from "../inputs/playerInput";
import { loadSprites } from "../assets/assetLoader";
import { createTransition } from "../ui/transition";

loadSprites(k);
k.setBackground(k.Color.fromHex("#311047"));

export function registerOutsideScene() {
  k.scene("outdoors", async (args = {}) => {
    const mapUrl = "./outdoors1.json";
    const mapData = await loadMap(mapUrl);
    const layers = mapData.layers;

    // Create map entity with full mapData (for ground tiles)
    const map = createMapEntity(k, mapData, scaleFactor);

    // Player + NPC
    const player = createPlayer(k);
    const npc = createNPC(k, "Bob", k.vec2(600, 500));

    // Add collisions (keep colliders, hide debug visuals by default)
    addBoundariesAndCollisions(k, map, layers, player, displayGuessVerse);
    try {
      toggleBoundaryDebug(k, false);
    } catch (e) {
      console.warn('[SCENE] Failed to hide boundary debug visuals by default', e);
    }

    // Set spawn point (use args.spawn if provided, else default to 'player')
    const spawnName = args.spawn || "player";
    const spawnLayer = layers.find(l => l.name === "spawnpoints");
    const spawnObj = spawnLayer?.objects?.find(obj => obj.name === spawnName);
    if (spawnObj) {
      const offsetx = spawnLayer.offsetx || 0;
      const offsety = spawnLayer.offsety || 0;
      let px = spawnObj.x + offsetx;
      let py = spawnObj.y + offsety;
      if (spawnObj.width && spawnObj.height) {
        px += spawnObj.width / 2;
        py += spawnObj.height / 2;
      }
      player.pos = k.vec2(px * scaleFactor, py * scaleFactor);
      console.log(`[SPAWN DEBUG] Final player.pos: x=${player.pos.x}, y=${player.pos.y}`);
    } else {
      // fallback: use 0,0
      player.pos = k.vec2(0, 0);
      console.error(`[SPAWN] Could not find spawn named '${spawnName}', defaulting to (0,0)`);
    }

    // Add player and NPC to the map container for unified z-sorting
    map.add(player);
    map.add(npc);

    // Camera
    setCamScale(k);
    setupCameraResize(k, setCamScale);
    k.onUpdate(() => {
      updateCamera(k, player);
      // Dynamic z-index sorting for player and NPC
      player.z = player.pos.y;
      npc.z = npc.pos.y;

      // Debug: log z-sorting order of all game objects
      if (window.DEBUG_Z_SORT) {
        if (!window._lastZSortDebug || Date.now() - window._lastZSortDebug > 500) {
          window._lastZSortDebug = Date.now();
          // Get all game objects in the scene
          const allObjs = k.get("*");
          // Sort by z
          const sorted = [...allObjs].sort((a, b) => (a.z || 0) - (b.z || 0));
          // Print a summary (type, z, pos)
          console.clear();
          console.log("[Z-SORT DEBUG] Draw order (bottom to top):");
          sorted.forEach(obj => {
            const type = obj.name || obj.tags?.[0] || obj.type || "?";
            console.log(`${type.padEnd(10)} z=${obj.z || 0} pos=(${obj.pos?.x?.toFixed(1)},${obj.pos?.y?.toFixed(1)})`);
          });
        }
      }
      // Transition fade debug
      const fadeObj = k.get("transition-fade");
      if (fadeObj && fadeObj.length > 0) {
        if (typeof fadeObj[0].opacity !== "undefined") {
          fadeObj[0].color = k.Color.fromHex("#000000"); // Make fade magenta for debug
        }
      }
    });

    // Input
    registerPlayerInput(k, player);

    // Fade-in at scene start
    const fade = createTransition(k, { type: "in", duration: .5, color: [0, 0, 0] }); // magenta for debug
    console.log("[TRANSITION DEBUG] Fade rect:", fade);
    setTimeout(() => {
      console.log("[TRANSITION DEBUG] Fade rect after 1s:", fade);
      console.log(`[TRANSITION DEBUG] Fade opacity after 1s: ${fade.opacity}, hidden: ${fade.hidden}`);
      if (typeof fade.opacity === "undefined" || isNaN(fade.opacity)) {
        console.error("[TRANSITION DEBUG] Fade rect opacity is undefined or NaN. Fade object:", fade);
        console.error("[TRANSITION DEBUG] Fade object keys:", Object.keys(fade));
      }
    }, 1000);
    k.onUpdate(() => {
      const fadeObj = k.get("transition-fade");
      if (fadeObj && fadeObj.length > 0) {
        console.log(`[TRANSITION DEBUG] Fade opacity: ${fadeObj[0].opacity}, visible: ${fadeObj[0].hidden === false}`);
      }
    });
  });
}
