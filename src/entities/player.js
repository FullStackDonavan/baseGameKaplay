import { scaleFactor } from "../constants/scale";

export function createPlayer(k) {
  return k.make([
    k.sprite("spritesheet", { anim: "idle-down" }),
    k.area({
      shape: new k.Rect(k.vec2(0, 3), 10, 10),
    }),
    k.body(),
    k.anchor("center"),
    k.pos(),
    k.scale(scaleFactor),
    {
      speed: 250,
      direction: "down",
      isInDialogue: false,
      z: 0, // Will be set to pos.y after spawn
    },
    "player",
  ]);
}
