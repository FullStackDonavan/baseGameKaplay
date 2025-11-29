// src/assets/assetLoader.js
/**
 * Spritesheet registry.
 * Add new sheets here and group them by scene keys if desired.
 * Each entry: key -> { path, sliceX, sliceY, anims }
 */
const SPRITES = {
  spritesheet: {
    path: "./spritesheet.png",
    sliceX: 39,
    sliceY: 31,
    anims: {
      "idle-down": 936,
      "walk-down": { from: 936, to: 939, loop: true, speed: 8 },
      "idle-side": 975,
      "walk-side": { from: 975, to: 978, loop: true, speed: 8 },
      "idle-up": 1014,
      "walk-up": { from: 1014, to: 1017, loop: true, speed: 8 },
      "npc": 866,
    },
  },
  map: { path: "./map.png" },
  outdoors: { path: "./outdoors.png" },

  // Example additional sheets grouped by scene name (not loaded by default)
  // To enable, add the scene name to SCENES mapping below or call loadSpritesForScene
  spritesheet_ui: {
    path: "./spritesheet_ui.png",
    sliceX: 8,
    sliceY: 8,
    anims: { "idle": 0 },
  },
  // Add your grass spritesheet here. Place `grass.png` in `public/`.
  // Update sliceX/sliceY and anims to match your export.
  grass: {
     // Tiled exported image lives under public/SproutLands/Tilesets/Grass.png (11 cols x 7 rows)
     // Use root-relative path to avoid module-relative resolution issues
     path: "/SproutLands/Tilesets/Grass.png",
     sliceX: 11,
     sliceY: 7,
    anims: {},
  },
    water: {
     // Tiled exported image lives under public/SproutLands/Tilesets/Grass.png (11 cols x 7 rows)
     // Use root-relative path to avoid module-relative resolution issues
     path: "/SproutLands/Tilesets/Water.png",
     sliceX: 4,
     sliceY: 1,
    anims: {},
  },
};

// Map scene -> array of sprite keys to load for that scene
const SCENE_SPRITES = {
  outdoors: ["spritesheet", "outdoors", "map", "grass", "water"],
  main: ["spritesheet", "map"],
  camp: ["spritesheet", "map"],
};

function doLoad(k, key) {
  const s = SPRITES[key];
  if (!s) return;
  console.log(`[ASSET-LOADER] Loading sprite key='${key}' path='${s.path}' sliceX=${s.sliceX || 0} sliceY=${s.sliceY || 0}`);
  if (s.sliceX && s.sliceY) {
    k.loadSprite(key, s.path, { sliceX: s.sliceX, sliceY: s.sliceY, anims: s.anims });
  } else {
    k.loadSprite(key, s.path);
  }
}

/**
 * Load a set of sprite keys. If keys is omitted, load the keys defined in SCENE_SPRITES['outdoors']
 * (keeps backward compatibility with existing scenes that call loadSprites(k)).
 */
export function loadSprites(k, keys) {
  const toLoad = keys && keys.length ? keys : SCENE_SPRITES.outdoors;
  for (const key of toLoad) doLoad(k, key);
}

/**
 * Load sprites mapped for a given scene name (if any).
 */
export function loadSpritesForScene(sceneName, k) {
  const keys = SCENE_SPRITES[sceneName] || [];
  for (const key of keys) doLoad(k, key);
}

/**
 * Helper: given a Tiled tileset object (with .image or .name), return the matching sprite key
 * if present in the SPRITES registry, otherwise null.
 */
export function getSpriteKeyForTileset(ts) {
  if (!ts) return null;
  const nameKey = (ts.name || "").toLowerCase();
  if (nameKey && SPRITES[nameKey]) return nameKey;
  if (ts.image) {
    const parts = ts.image.split("/");
    const base = parts[parts.length - 1].split(".")[0];
    const key = base.replace(/\s|\-|\./g, "_").toLowerCase();
    if (SPRITES[key]) return key;
    if (SPRITES[base.toLowerCase()]) return base.toLowerCase();
  }
  return null;
}

export function loadFonts(k) {
  // Example: k.loadFont(...)
}

export function loadSounds(k) {
  // Example: k.loadSound(...)
}
