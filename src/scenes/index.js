// src/scenes/index.js
import { registerMainScene } from "./mainScene";
import { registerOutsideScene } from "./outdoors";
import { registerCampScene } from "./camp";

export function registerAllScenes() {
  registerMainScene();
  registerOutsideScene();
  registerCampScene();
  // Add more scene registrations here as you modularize further scenes
}
