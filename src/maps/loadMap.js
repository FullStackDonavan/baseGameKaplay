// src/maps/loadMap.js


// Recursively flatten group layers to get all tile/object layers
function flattenLayers(layers) {
  let result = [];
  for (const layer of layers) {
    if (layer.type === "group" && Array.isArray(layer.layers)) {
      result = result.concat(flattenLayers(layer.layers));
    } else {
      result.push(layer);
    }
  }
  return result;
}

export async function loadMap(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Failed to load map: ${url}`);
  const mapData = await response.json();
  // If the map refers to external tileset sources (.tsx), try to fetch and inline their image/name
  if (Array.isArray(mapData.tilesets)) {
    for (const ts of mapData.tilesets) {
      if (ts.source && !ts.image) {
        try {
          // ts.source is typically a relative .tsx file next to the map JSON
          const srcResp = await fetch(ts.source);
          if (srcResp.ok) {
            const xmlText = await srcResp.text();
            // Parse the TSX XML to extract tileset name and image source
            const parser = new DOMParser();
            const doc = parser.parseFromString(xmlText, 'application/xml');
            const tilesetEl = doc.querySelector('tileset');
            if (tilesetEl) {
              const nameAttr = tilesetEl.getAttribute('name');
              if (nameAttr) ts.name = nameAttr;
              const imageEl = tilesetEl.querySelector('image');
              if (imageEl) {
                const imgSrc = imageEl.getAttribute('source');
                if (imgSrc) ts.image = imgSrc;
              }
            }
          }
        } catch (e) {
          // ignore; downstream code will handle missing fields
          console.warn('Failed to inline tileset source', ts.source, e);
        }
      }
    }
  }

  // Flatten all layers (including those inside groups)
  const allLayers = flattenLayers(mapData.layers || []);

  // Prefer 'ground', else first visible tilelayer
  let groundLayer = allLayers.find(l => l.name === "ground");
  if (!groundLayer) {
    groundLayer = allLayers.find(l => l.type === "tilelayer" && l.visible !== false);
  }
  const boundariesLayer = allLayers.find(l => l.name === "boundaries");
  const spawnpointsLayer = allLayers.find(l => l.name === "spawnpoints");

  return {
    mapData,
    layers: allLayers,
    groundLayer,
    boundariesLayer,
    spawnpointsLayer,
  };
}

// Get a named spawn point (default to 'player')
export function getPlayerSpawn(layers, spawnName = "player") {
  const spawnLayer = layers.find(l => l.name === "spawnpoints");
  if (!spawnLayer) return { x: 0, y: 0 };
  const obj = spawnLayer.objects.find(obj => obj.name === spawnName);
  if (!obj) return { x: 0, y: 0 };
  return { x: obj.x, y: obj.y };
}

/**
 * Optional helper: get all ground tiles (object or tile layer)
 */
export function getGroundTiles(groundLayer) {
  if (!groundLayer) return [];

  if (groundLayer.type === "objectgroup") {
    return groundLayer.objects.map(obj => ({
      name: obj.name || "ground",
      x: obj.x,
      y: obj.y,
      width: obj.width,
      height: obj.height,
    }));
  }

  if (groundLayer.type === "tilelayer") {
    // Only return tiles with tileId > 0 (skip empty tiles)
    const tileSize = groundLayer.tilewidth || 16;
    return groundLayer.data
      .map((tileId, index) => ({
        tileId,
        x: (index % groundLayer.width) * tileSize,
        y: Math.floor(index / groundLayer.width) * tileSize,
      }))
      .filter(tile => tile.tileId > 0);
  }

  return [];
}
