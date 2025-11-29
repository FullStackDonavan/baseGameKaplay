import { scaleFactor } from "../constants/scale";

export function createNPC(k, name, pos) {
  return k.make([
    k.sprite("spritesheet", { anim: "npc" }),
    k.area({
      shape: new k.Rect(k.vec2(0, 3), 10, 20),
    }),
    k.body({ isStatic: true }),
    k.anchor("center"),
    k.pos(pos),
    k.scale(scaleFactor),
    {
      name,
      z: pos ? pos.y : 0, // Will be set to pos.y after spawn
    },
  ]);
}