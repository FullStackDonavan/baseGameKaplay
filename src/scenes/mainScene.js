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

export function registerMainScene() {
  k.scene("main", async (args = {}) => {
    const mapUrl = "./map.json";
    const mapData = await loadMap(mapUrl);
    const layers = mapData.layers;

    // Create map entity with full mapData (for ground tiles)
    const map = createMapEntity(k, mapData, scaleFactor);

    // Player + NPC
    const player = createPlayer(k);
    //const npc = createNPC(k, "Bob", k.vec2(600, 500));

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

    // Add entities
    k.add(player);
   // k.add(npc);

    // Camera
    setCamScale(k);
    setupCameraResize(k, setCamScale);
    k.onUpdate(() => {
      updateCamera(k, player);
      // Dynamic z-index sorting for player and NPC
      player.z = player.pos.y;
      //npc.z = npc.pos.y;
    });

    // Input
    registerPlayerInput(k, player);

    // Debug: log all player objects in the scene
    const allPlayers = k.get("player");
    console.log(`[SCENE DEBUG] Number of player objects: ${allPlayers.length}`);
    if (allPlayers.length > 1) {
      console.warn("[SCENE DEBUG] Multiple player objects detected! This can cause bugs.", allPlayers);
    }

    // Fade-in at scene start
    createTransition(k, { type: "in", duration: 0.5, color: [0, 0, 0] });
  });
}
