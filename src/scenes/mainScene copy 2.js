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
import { addBoundariesAndCollisions } from "../maps/boundaries";
import { registerPlayerInput } from "../inputs/playerInput";
import { loadSprites } from "../assets/assetLoader";
import { createTransition } from "../ui/transition";

loadSprites(k);
k.setBackground(k.Color.fromHex("#311047"));

export function registerMainScene() {
  k.scene("main", async () => {
    const mapUrl = "./map.json";
    const mapData = await loadMap(mapUrl);
    const layers = mapData.layers;

    // Create map entity with full mapData (for ground tiles)
    const map = createMapEntity(k, mapData, scaleFactor);

    // Player + NPC
    const player = createPlayer(k);
    //const npc = createNPC(k, "Bob", k.vec2(600, 500));

    // Add collisions
    addBoundariesAndCollisions(k, map, layers, player, displayGuessVerse);

    // Set spawn point
    const spawn = getPlayerSpawn(layers);
    player.pos = k.vec2(spawn.x * scaleFactor, spawn.y * scaleFactor);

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

    // Fade-in at scene start
    createTransition(k, { type: "in", duration: 0.5, color: [0, 0, 0] });
  });
}
