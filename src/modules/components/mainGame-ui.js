import loadImage from "../utils/loadImage.js";
import AnimatedSprite from "./animated-sprite.js";

// Button styles
const mainTextColor = "#ffffffff";
const mainOutlineColor = "#000";
const mainOutlineWidth = 5;

// Data
let characterData = {
    position: {
        x: 525,
        y: 275
    },
    first_join: true,
    time_elapsed: 0
}

// Cache
const tilesetsCache = {};

// Load assets
const characterSheet = await loadImage("./assets/mystic_woods_free_2.2/sprites/characters/player.png");

// Animated sprite instance
const characterSprite = new AnimatedSprite(characterSheet, 48, 48, 6, true, 1000 / 6);

// Helper: Load tileset JSON and image
async function loadTileset(tilesetJsonPath) {
    const tileset = await fetch(tilesetJsonPath).then(res => res.json());
    // Remove any ../ from the image path for security
    const imagePath = tileset.image.replace(/\\/g, '/').replace(/\.\.\//g, '');
    console.log("fetched on path:", `./assets/${imagePath}`);
    tileset.imageObj = await loadImage(`./assets/${imagePath}`);
    return tileset;
}

// Load all tilesets for the map
async function getTilesetsForMap(map) {
    const tilesets = [];
    for (const ts of map.tilesets) {
        const tsJsonPath = ts.source.replace('.tsx', '.json').replace('../maps/tilesets/', './assets/exported_maps/exported_tilesets/');
        const tileset = await loadTileset(tsJsonPath);
        tileset.firstgid = ts.firstgid;
        tilesets.push(tileset);
    }
    return tilesets;
}

// Helper functions
const drawTile = (canvasContext, tileset, tileIndex, x, y, scale_x, scale_y, mapTilewidth, mapTileheight) => {
    canvasContext.imageSmoothingEnabled = false;

    const { imageObj, tilewidth, tileheight, columns } = tileset;
    const sx = Math.floor(tileIndex % columns) * tilewidth;
    const sy = Math.floor(tileIndex / columns) * tileheight;

    // Offset smaller tiles in the map tile
    const offsetY = Math.round((mapTileheight - tileheight) * scale_y);

    // Use Math.floor for all positions and sizes
    canvasContext.drawImage(
        imageObj,
        sx, sy, tilewidth, tileheight,
        Math.round(x), Math.round(y + offsetY),
        Math.round(tilewidth * scale_x), Math.round(tileheight * scale_y)
    );
};

function getFitScale(canvasW, canvasH, mapPixelW, mapPixelH) {
    const scale_x = Math.round(canvasW / mapPixelW);
    const scale_y = Math.round(canvasH / mapPixelH);
    // Use the smaller scale to fit and preserve aspect ratio
    const scale = Math.min(scale_x, scale_y);
    // Centering offsets
    const offsetX = Math.floor((canvasW - mapPixelW * scale) / 2);
    const offsetY = Math.floor((canvasH - mapPixelH * scale) / 2);
    return { scale, offsetX, offsetY };
}

// Draw the character between the layer 2 and layer 3 of the map.
const drawCharacter = (canvasContext, offsetX, offsetY, scale) => {
    characterSprite.drawFrame(canvasContext, offsetX, offsetY, scale, 1000/60);
}

const drawTutorialPanel = (canvasContext, canvasW, canvasH) => {
    canvasContext.save();

    const width = canvasW / 3;
    const height = 120;

    // Draw semi-transparent panel background
    canvasContext.fillStyle = "rgba(0, 0, 0, 0.5)";
    canvasContext.fillRect(canvasW / 2 - (width / 2), canvasH / 8, width, height);

    // Draw panel border with shadow
    canvasContext.strokeStyle = mainOutlineColor;
    canvasContext.lineWidth = mainOutlineWidth;
    canvasContext.shadowColor = "#000000aa";
    canvasContext.shadowOffsetX = mainOutlineWidth;
    canvasContext.shadowOffsetY = mainOutlineWidth;
    canvasContext.strokeRect(canvasW / 2 - (width / 2), canvasH / 8, width, height);

    canvasContext.restore();
}

// Draw all layers of the map, loading tilesets internally
export async function drawMap(canvasContext, canvasW, canvasH, map) {
    if (!tilesetsCache[map.name]) {
        tilesetsCache[map.name] = [];
        tilesetsCache[map.name] = await getTilesetsForMap(map);
        console.log("Cached tilesets for map:", map.name);
    }

    const antiscalingFactor = 1.4;
    const layerDrawCharacter = 1;

    const mapPixelW = Math.round(map.tilewidth * map.width);
    const mapPixelH = Math.round(map.tileheight * map.height);
    let { scale, offsetX, offsetY } = getFitScale(canvasW / antiscalingFactor, canvasH / antiscalingFactor, mapPixelW, mapPixelH);

    offsetX = offsetX + (canvasW / (antiscalingFactor * 4));
    offsetY = offsetY + (canvasH / (antiscalingFactor * 4));

    const tilesets = tilesetsCache[map.name];
    for (const layer of map.layers) {
        if (layer.type !== "tilelayer") continue;
        for (let i = 0; i < layer.data.length; i++) {
            const gid = layer.data[i];
            if (gid === 0) continue; // Empty tile
            const tileset = tilesets.slice().reverse().find(ts => gid >= ts.firstgid);
            if (!tileset) continue;
            const tileIndex = gid - tileset.firstgid;
            const x = offsetX + Math.floor((i % map.width) * map.tilewidth * scale);
            const y = offsetY + Math.floor(Math.floor(i / map.width) * map.tileheight * scale);
            drawTile(canvasContext, tileset, tileIndex, x, y, scale, scale, map.tilewidth, map.tileheight);
        }

        if (layer.id == layerDrawCharacter) {
            /*
            if (characterSprite.currentAnimation == 0 && characterSprite.getCurrentFrame() === characterSprite.getFrameCount() - 1) {
                characterSprite.changeAnimation("Swing", 6, 4, 1000 / 10);
                characterSprite.loop = false;
                characterSprite.reset();
            }
            if (characterSprite.isFinished()) {
                characterSprite.changeAnimation("Default", 0, 6, 1000 / 6);
                characterSprite.loop = true;
                characterSprite.reset()
            }
            */
            drawCharacter(canvasContext, characterData.position.x, characterData.position.y, scale);
        }
    }

    if (characterData.first_join) {
        drawTutorialPanel(canvasContext, canvasW, canvasH);
    }

    characterData.time_elapsed += 1000/60;
}