import loadImage from "../utils/loadImage.js";
import AnimatedSprite from "./animated-sprite.js";
import typewriterEffect from "../utils/typewriterEffect.js";
import drawQuestsUI from "./quests-ui.js";
import DialogueBox from "./dialogue-ui.js";
import { registerClickEvent, removeClickEvent } from "../managers/click-manager.js";
import { playerInstance, Quest, Weapon } from "../managers/game-manager.js";

// Button styles
const mainTextColor = "#ffffffff";
const mainOutlineColor = "#000";
const mainOutlineWidth = 5;

// Data
let worldData = {
    bounds : {
        TL: { x: 0, y: 0 },
        TR: { x: 0, y: 0 },
        BL: { x: 0, y: 0 },
        BR: { x: 0, y: 0 }
    },
    map: null
}

let characterData = {
    position: {
        x: null,
        y: null
    },
    first_join: true,
    time_elapsed: 0,
    path: [],
    pathIndex: 0,
    speed: 4,
    showTextBox: false
}

let tutorialQuestAdded = false;

const tutorialTextSequence3 = {
    text: "Now get up from your chair \nand do 10 pushups",
    index: 0,
    lastUpdate: Date.now(),
    speed: 50,
    completed: false,
    textResult: "",
    next: () => {
        if (!tutorialQuestAdded) {
            tutorialQuestAdded = true;
            playerInstance.addQuest(new Quest(
                "Get Moving!",
                "Move your ass from the chair.",
                [{ description: "Do 10 pushups", completed: false }],
                { xp: 50, gold: 10, items: [
                    new Weapon("Iron Sword", "A sharp blade", 10, 5)
                ] }
            ));
            // Set next to null so onComplete will hide the box
            characterData.showTextBox = false;
        }
    }
};
const tutorialTextSequence2 = { text: "First of all, we need to get strong \n", index: 0, lastUpdate: Date.now(), speed: 50 , completed: false, textResult: "", next: tutorialTextSequence3 };
const tutorialTextSequence = { text: "Ah finally its time to get up \nlet's be active today!", index: 0, lastUpdate: Date.now(), speed: 50 , completed: false, textResult: "", next: tutorialTextSequence2};

// Cache
const tilesetsCache = {};

// Load assets
const characterSheet = await loadImage("./assets/mystic_woods_free_2.2/sprites/characters/player.png");

// Animated sprite instance
const characterSprite = new AnimatedSprite(characterSheet, 48, 48, 6, true, 1000 / 6);

const dialogueBox = new DialogueBox({
    font: "25px Register",
    textColor: "#fff",
    outlineColor: "#000",
    outlineWidth: 5,
    boxAlpha: 0.7,
    onComplete: () => {
        // Only hide the box if there is no next dialogue
        if (
            !characterData.textBoxTypewriter ||
            !characterData.textBoxTypewriter.next
        ) {
            characterData.showTextBox = false;
        }
    }
});

// click event ID
let clickEventTextID = null;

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

    const x = characterData.position.x - width / 4;
    const y = characterData.position.y - height * 1.5;

    clickEventTextID = registerClickEvent( {
            x: x, y: y, width: width, height: height
        }, () => {
        if (characterData.showTextBox) {
            if (characterData.textBoxTypewriter.completed) {
                if (characterData.textBoxTypewriter.next != null) {
                    if (typeof characterData.textBoxTypewriter.next === 'function') {
                        characterData.textBoxTypewriter.next();
                    }
                    else {
                        characterData.textBoxTypewriter = characterData.textBoxTypewriter.next;
                    }
                }
                else {
                    characterData.showTextBox = false;
                }
                removeClickEvent(clickEventTextID);
                clickEventTextID = null;
            }
        }
    });

    // Draw semi-transparent panel background
    canvasContext.fillStyle = "rgba(0, 0, 0, 0.5)";
    canvasContext.fillRect(x, y, width, height);

    // Draw panel border with shadow
    canvasContext.strokeStyle = mainOutlineColor;
    canvasContext.lineWidth = mainOutlineWidth;
    canvasContext.shadowColor = "#000000aa";
    canvasContext.shadowOffsetX = mainOutlineWidth;
    canvasContext.shadowOffsetY = mainOutlineWidth;
    canvasContext.strokeRect(x, y, width, height);

    canvasContext.restore();

    // Draw lines to the character
    canvasContext.beginPath();
    canvasContext.strokeStyle = mainOutlineColor;
    canvasContext.lineWidth = mainOutlineWidth;
    canvasContext.moveTo(characterData.position.x - width / 6, (characterData.position.y - height * 1.5) + height);
    canvasContext.lineTo(characterData.position.x, characterData.position.y - 20);
    canvasContext.lineTo(characterData.position.x + width / 6, (characterData.position.y - height * 1.5) + height);
    canvasContext.closePath();

    // fill triangle
    canvasContext.fillStyle = "rgba(0, 0, 0, 0.5)";
    canvasContext.fill();

    canvasContext.stroke();

    // draw text
    canvasContext.font = "25px Register";
    canvasContext.fillStyle = mainTextColor;

    if (characterData.textBoxTypewriter.textResult != characterData.textBoxTypewriter.text) {
        characterData.textBoxTypewriter = typewriterEffect(characterData.textBoxTypewriter);
    }
    
    const lines = characterData.textBoxTypewriter.textResult.split('\n');
    lines.forEach((line, i) => {
        canvasContext.fillText(line, x + 20, y + 30 + i * 30);
    });

    // Draw animated a arrow if text is completed
    if (characterData.textBoxTypewriter.completed) {
        const arrowSize = 20;
        const arrowX = x + width - 30;
        const arrowY = y + height - 30;
        const time = Date.now() / 500;
        const offset = Math.sin(time) * 5;

        // invert it
        canvasContext.beginPath();
        canvasContext.moveTo(arrowX, arrowY + arrowSize + offset);
        canvasContext.lineTo(arrowX + arrowSize / 2, arrowY + offset);
        canvasContext.lineTo(arrowX - arrowSize / 2, arrowY + offset);
        canvasContext.closePath();
        canvasContext.fillStyle = mainTextColor;
        canvasContext.fill();
    }
}

const calculatePosition = (tileX, tileY, map, scale) => {
    return {
        x: worldData.bounds.TL.x + ((tileX + 0.5) * map.tilewidth * scale),
        y: worldData.bounds.BR.y - ((tileY + 0.5) * map.tileheight * scale)
    };
}

function updateCharacterPathing() {
    const path = characterData.path;
    const idx = characterData.pathIndex;
    if (path && idx < path.length) {
        const target = path[idx];
        const dx = target.x - characterData.position.x;
        const dy = target.y - characterData.position.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < characterData.speed) {
            // Arrived at this point, go to next
            characterData.position.x = target.x;
            characterData.position.y = target.y;
            characterData.pathIndex++;

            if (target.callback) {
                target.callback();
            }
        } else {
            // Move towards target
            characterData.position.x += (dx / dist) * characterData.speed;
            characterData.position.y += (dy / dist) * characterData.speed;
        }
    }
}

// Draw all layers of the map, loading tilesets internally
export async function drawMap(canvasContext, canvasW, canvasH, map) {
    if (!tilesetsCache[map.name]) {
        tilesetsCache[map.name] = [];
        tilesetsCache[map.name] = await getTilesetsForMap(map);
        console.log("Cached tilesets for map:", map.name);
    }

    const antiscalingFactor = 1.5;
    let layerDrawCharacter = 4;

    const spawnTile = {
        x: 8,
        y: 7.5
    }

    const mapPixelW = Math.round(map.tilewidth * map.width);
    const mapPixelH = Math.round(map.tileheight * map.height);
    let { scale, offsetX, offsetY } = getFitScale(canvasW / antiscalingFactor, canvasH / antiscalingFactor, mapPixelW, mapPixelH);

    offsetX = offsetX + (canvasW / (antiscalingFactor * 4));
    offsetY = offsetY + (canvasH / (antiscalingFactor * 4));

    if (worldData.map != map) {
        worldData.map = map;
        worldData.bounds.TL = { x: offsetX, y: offsetY };
        worldData.bounds.TR = { x: offsetX + (map.width * map.tilewidth * scale), y: offsetY };
        worldData.bounds.BL = { x: offsetX, y: offsetY + (map.height * map.tileheight * scale) };
        worldData.bounds.BR = { x: offsetX + (map.width * map.tilewidth * scale), y: offsetY + (map.height * map.tileheight * scale) };
    }

    if (characterData.position.x === null && characterData.position.y === null) {
        characterData.position = calculatePosition(spawnTile.x, spawnTile.y, map, scale);
    }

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

    drawQuestsUI(canvasContext, canvasW, canvasH);

    if (characterData.first_join) {
        characterSprite.changeAnimation("WalkLeft", 4, 6, 1000 / 6);
        characterSprite.flipCharacter = true;
        characterSprite.loop = true;
        characterSprite.reset();

        characterData.position.x =  worldData.bounds.TL.x + ((spawnTile.x + 0.5) * map.tilewidth * scale);
        characterData.position.y = worldData.bounds.BR.y - ((spawnTile.y + 0.5) * map.tileheight * scale);
        characterData.path = [
            { ...calculatePosition(spawnTile.x - 2, spawnTile.y - 0.5, map, scale), callback: () => {
                characterSprite.changeAnimation("WalkDown", 3, 6, 1000 / 6);
                characterSprite.flipCharacter = false;
                characterSprite.loop = true;
                characterSprite.reset();
            }},
            { ...calculatePosition(spawnTile.x - 2, spawnTile.y - 2.5, map, scale), callback: () => {
                characterSprite.changeAnimation("Default", 0, 6, 1000 / 6);
                characterSprite.flipCharacter = false;
                characterSprite.loop = true;
                characterSprite.reset();
                characterData.showTextBox = true;
                characterData.textBoxTypewriter = tutorialTextSequence;
                // Start the dialogue box when the path ends
                dialogueBox.start(
                    characterData.textBoxTypewriter,
                    characterData.position.x - canvasW / 6,
                    characterData.position.y - 180,
                    canvasW / 3,
                    120
                );
            }},
        ];
        characterData.pathIndex = 0;
        characterData.first_join = false;
    }

    // Show dialogue box if needed
    if (characterData.showTextBox) {
        // If not already started, start it
        if (!dialogueBox.active) {
            dialogueBox.start(
                characterData.textBoxTypewriter,
                characterData.position.x - canvasW / 6,
                characterData.position.y - 180,
                canvasW / 3,
                120
            );
        }
        dialogueBox.draw(canvasContext);
    } else {
        // Clean up if dialogue is not shown
        dialogueBox.destroy();
    }

    updateCharacterPathing();

    // Debug rects
    /*
    canvasContext.strokeStyle = "#ff0000";
    canvasContext.lineWidth = 2;
    canvasContext.strokeRect(worldData.bounds.TL.x, worldData.bounds.TL.y, map.width * map.tilewidth * scale, map.height * map.tileheight * scale);
    canvasContext.strokeRect(worldData.bounds.TL.x - 5, worldData.bounds.TL.y - 5, 10, 10);
    canvasContext.strokeRect(worldData.bounds.TR.x - 5, worldData.bounds.TR.y - 5, 10, 10);
    canvasContext.strokeRect(worldData.bounds.BL.x - 5, worldData.bounds.BL.y - 5, 10, 10);
    canvasContext.strokeRect(worldData.bounds.BR.x - 5, worldData.bounds.BR.y - 5, 10, 10);
    */

    characterData.time_elapsed += 1000/60;
}