// src/entities/mapEntity.js
import { getGroundTiles } from "../maps/loadMap";
import { getSpriteKeyForTileset } from "../assets/assetLoader";

export function createMapEntity(k, mapData, scaleFactor = 1) {
  const map = k.add([]);
  const raw = mapData.mapData || mapData;
  const tilesets = (raw && raw.tilesets) || [];
  // Build a sorted list of tilesets by firstgid
  const tilesetInfo = (tilesets || []).slice().sort((a, b) => a.firstgid - b.firstgid);

  // Debug: print tileset info for this map
  if (typeof console !== 'undefined') {
    console.log('[MAP-RENDER] tilesetInfo for map:', tilesetInfo.map(ts => ({ name: ts.name, image: ts.image, firstgid: ts.firstgid })));
  }

  function findTilesetForGid(gid) {
    if (!gid) return null;
    // find the tileset with the highest firstgid <= gid
    let found = null;
    for (const ts of tilesetInfo) {
      if (ts.firstgid <= gid) found = ts;
      else break;
    }
    return found;
  }

  function tilesetToSpriteKey(ts) {
    const key = getSpriteKeyForTileset(ts);
    if (!key) {
      console.warn('[MAP-RENDER] No matching sprite key for tileset', ts && (ts.name || ts.image));
    }
    return key || "spritesheet";
  }

  // Render all visible tile layers
  const tileLayers = mapData.layers.filter(l => l.type === "tilelayer" && l.visible !== false);

  // Debug: sample mapping for first few tiles to help diagnose missing sprites
  try {
    for (const layer of tileLayers) {
      const sample = (getGroundTiles(layer) || []).slice(0, 6);
      const sampleInfo = sample.map(t => {
        const gid = typeof t.tileId === 'number' ? t.tileId : (t.id || 0);
        const ts = findTilesetForGid(gid);
        const key = tilesetToSpriteKey(ts);
        const frame = ts && ts.firstgid ? gid - ts.firstgid : (gid - 1);
        return { layer: layer.name, x: t.x, y: t.y, gid, tileset: ts && (ts.name || ts.image), key, frame };
      });
      if (sampleInfo.length > 0) console.log('[MAP-RENDER] sample tile mappings:', sampleInfo);
    }
  } catch (e) {
    console.warn('[MAP-RENDER] failed to compute sample tile mappings', e);
  }
  for (const layer of tileLayers) {
    const tiles = getGroundTiles(layer, mapData.mapData.tilewidth);
    const lname = (layer.name || '').toLowerCase();
    const isTreeTopLayer = ['treetop','tree-top','canopy','overhead'].some(n => lname.includes(n));
    const OVERLAY_Z = 1000000; // large z so overlay layers draw above characters
    if (layer.name === "props") {
      // --- FLOOD FILL GROUPING FOR MULTI-TILE OBJECTS ---
      // Group all adjacent (4-directional) tiles with the same tileId
      const tileMap = {};
      const visited = {};
      const width = layer.width;
      const height = layer.height;
      // Build a map for fast lookup: tileMap[`${x},${y}`] = tile
      for (const tile of tiles) {
        tileMap[`${tile.x},${tile.y}`] = tile;
      }
      function getNeighbors(x, y, tileId) {
        const deltas = [ [0,1], [1,0], [0,-1], [-1,0] ];
        const neighbors = [];
        for (const [dx, dy] of deltas) {
          const nx = x + dx * 16;
          const ny = y + dy * 16;
          const nkey = `${nx},${ny}`;
          if (tileMap[nkey] && tileMap[nkey].tileId === tileId && !visited[nkey]) {
            neighbors.push(tileMap[nkey]);
          }
        }
        return neighbors;
      }
      const groups = [];
      for (const tile of tiles) {
        const key = `${tile.x},${tile.y}`;
        if (!tile.tileId || tile.tileId <= 0 || visited[key]) continue;
        // Flood fill
        const group = [];
        const stack = [tile];
        visited[key] = true;
        while (stack.length > 0) {
          const curr = stack.pop();
          group.push(curr);
          const currKey = `${curr.x},${curr.y}`;
          for (const neighbor of getNeighbors(curr.x, curr.y, curr.tileId)) {
            const nKey = `${neighbor.x},${neighbor.y}`;
            if (!visited[nKey]) {
              visited[nKey] = true;
              stack.push(neighbor);
            }
          }
        }
        groups.push(group);
      }
      for (const groupTiles of groups) {
        // Sort by y ascending
        groupTiles.sort((a, b) => a.y - b.y);
        // Use the bottom tile's y for z-sorting
        const baseTile = groupTiles[groupTiles.length - 1];
        const groupZ = baseTile.y * scaleFactor;
        // Create a parent container for the group
        const groupObj = map.add([
          k.pos(0, 0),
          { z: groupZ },
        ]);
        for (const [i, tile] of groupTiles.entries()) {
          const globalId = typeof tile.tileId === "number" ? tile.tileId : (tile.id ? tile.id : 0);
          const ts = findTilesetForGid(globalId);
          const spriteKey = tilesetToSpriteKey(ts);
          const frame = ts && ts.firstgid ? globalId - ts.firstgid : (globalId - 1);
          // Only the base tile (last in sorted group) gets the collider
          if (i === groupTiles.length - 1) {
            groupObj.add([
              k.sprite(spriteKey, { frame }),
              k.pos(tile.x * scaleFactor, tile.y * scaleFactor),
              k.scale(scaleFactor),
              k.area(),
              k.body({ isStatic: true }),
            ]);
          } else {
            groupObj.add([
              k.sprite(spriteKey, { frame }),
              k.pos(tile.x * scaleFactor, tile.y * scaleFactor),
              k.scale(scaleFactor),
            ]);
          }
        }
  if (window.DEBUG_PROP_OUTLINE) {
          // Outline the bounding box of the group
          const minX = Math.min(...groupTiles.map(t => t.x));
          const minY = Math.min(...groupTiles.map(t => t.y));
          const maxX = Math.max(...groupTiles.map(t => t.x));
          const maxY = Math.max(...groupTiles.map(t => t.y));
          const width = (maxX - minX + 1) * 16 * scaleFactor;
          const height = (maxY - minY + 1) * 16 * scaleFactor;
          console.log(`[DEBUG_PROP_GROUP] Layer: ${layer.name} group at (${minX},${minY}) z=${groupZ}`);
          groupObj.add([
            k.rect(width, height),
            k.outline(2, k.Color.fromHex("#ff0000")),
            k.pos(minX * scaleFactor, minY * scaleFactor),
            k.z(groupZ + 1),
          ]);
          groupObj.add([
            k.text(`z:${groupZ}`),
            k.color(255,0,0),
            k.pos(minX * scaleFactor, minY * scaleFactor - 10),
            k.z(groupZ + 2),
          ]);
        }
      }
    } else {
      for (const tile of tiles) {
  const globalId = typeof tile.tileId === "number" ? tile.tileId : (tile.id ? tile.id : 0);
  const ts = findTilesetForGid(globalId);
  const spriteKey = tilesetToSpriteKey(ts);
  const frame = ts && ts.firstgid ? globalId - ts.firstgid : (globalId - 1);
        const tileY = tile.y * scaleFactor;
        if (isTreeTopLayer) {
          // Render treetop/canopy layers above players
          map.add([
            k.sprite(spriteKey, { frame }),
            k.pos(tile.x * scaleFactor, tileY),
            k.scale(scaleFactor),
            k.z(OVERLAY_Z + tileY),
          ]);
        } else if (layer.name === "ground-2") {
          // For ground-2, set z for depth sorting
          map.add([
            k.sprite(spriteKey, { frame }),
            k.pos(tile.x * scaleFactor, tileY),
            k.scale(scaleFactor),
            { z: tileY },
          ]);
        } else {
          // Just visual for ground/other layers
          map.add([
            k.sprite(spriteKey, { frame }),
            k.pos(tile.x * scaleFactor, tileY),
            k.scale(scaleFactor),
          ]);
        }
      }
    }
  }

  return map;
}
