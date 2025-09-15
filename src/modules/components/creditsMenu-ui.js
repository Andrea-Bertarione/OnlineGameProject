import Button from "./button-ui.js";
import loadImage from "../utils/loadImage.js";
import AnimatedSprite from "./animated-sprite.js";
import { validStates, setCurrentState } from "../managers/state-manager.js";
import { registerClickEvent, removeClickEvent } from "../managers/click-manager.js";

// Button styles
const mainTextColor = "#ffffffff";
const mainOutlineColor = "#000";
const mainOutlineWidth = 5;

// Load assets
const characterSheet = await loadImage("./assets/mystic_woods_free_2.2/sprites/characters/player.png");

// Animated sprite instance
const characterSprite = new AnimatedSprite(characterSheet, 48, 48, 6, true, 1000 / 1.5);

// Button instances
const backButton = new Button({
    x: 0,
    y: 0,
    width: 300,
    height: 75,
    text: "Back",
    textColor: mainTextColor,
    outlineColor: mainOutlineColor,
    outlineWidth: mainOutlineWidth,
    font: "Register",
    fontSize: 35
});

// Button & slider event IDs
let backButtonClickEvent;

// Button click handler
const handleBackButtonClick = () => {
    setCurrentState(validStates.MAIN_MENU);
    removeClickEvent(backButtonClickEvent);
    backButtonClickEvent = null;
};

// Helper functions
const DrawCreditsTitle = (canvasContext, canvasW) => {
    canvasContext.save();
    canvasContext.fillStyle = mainTextColor;
    canvasContext.font = "50px Register";
    canvasContext.textAlign = "center";
    canvasContext.textBaseline = "top";
    canvasContext.fillText("Credits", canvasW / 2, 150);
    canvasContext.restore();
};

const DrawCharacterAnimation = (canvasContext, canvasW, canvasH) => {
    const spriteDimensions = characterSprite.getFrameDimensions();
    const x = canvasW / 2 - (spriteDimensions.width * 10) / 2;
    const y = canvasH / 2 - (spriteDimensions.height * 10) / 2 - 250;
    characterSprite.drawFrame(canvasContext, x, y, 10);
}

const drawCreditPanel = (canvasContext, canvasW) => {
    canvasContext.save();

    // Draw semi-transparent panel background
    canvasContext.fillStyle = "rgba(0, 0, 0, 0.5)";
    canvasContext.fillRect(canvasW / 2 - 400, 250, 800, 800);

    // Draw panel border with shadow
    canvasContext.strokeStyle = mainOutlineColor;
    canvasContext.lineWidth = mainOutlineWidth;
    canvasContext.shadowColor = "#000000aa";
    canvasContext.shadowOffsetX = mainOutlineWidth;
    canvasContext.shadowOffsetY = mainOutlineWidth;
    canvasContext.strokeRect(canvasW / 2 - 400, 250, 800, 800);

    canvasContext.restore();
};

const DrawDeveloperNames = (canvasContext, canvasW, canvasH) => {
    const names = [
        "Game Design: Andrea Bertarione",
        "Programming: Andrea Bertarione",
        "Art: Sprites Game-Endevour",
        "Art: Background image unknown author",
        "Music: "
    ];
    canvasContext.save();
    canvasContext.fillStyle = mainTextColor;
    canvasContext.font = "30px Register";
    canvasContext.textAlign = "center";
    canvasContext.textBaseline = "top";
    names.forEach((name, index) => {
        canvasContext.fillText(name, canvasW / 2, canvasH / 2 + index * 40);
    });
    canvasContext.restore();
}

export default (canvasContext, canvasW, canvasH, mousePos) => {
    // Draw back button
    backButton.setPosition(canvasW / 2 - 150, canvasH - 100);
    backButton.draw(canvasContext, mousePos);
    if (!backButtonClickEvent) {
        backButtonClickEvent = registerClickEvent(
            { x: backButton.x, y: backButton.y, width: backButton.width, height: backButton.height },
            handleBackButtonClick
        );
    }

    DrawCreditsTitle(canvasContext, canvasW);
    drawCreditPanel(canvasContext, canvasW);
    DrawCharacterAnimation(canvasContext, canvasW, canvasH);
    DrawDeveloperNames(canvasContext, canvasW, canvasH);
};