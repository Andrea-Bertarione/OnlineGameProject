import button from "./button-ui.js";
import { registerClickEvent, removeClickEvent } from "../managers/click-manager.js";
import { validStates, setCurrentState } from "../managers/state-manager.js";

// Button styles
const mainTextColor = "#ffffffff";
const mainOutlineColor = "#000";
const mainOutlineWidth = 5;

// Button instances
const startButton = new button( {
    x: 0, 
    y: 0, 
    width: 300, 
    height: 75, 
    text: "START GAME", 
    textColor: mainTextColor, 
    outlineColor: mainOutlineColor, 
    outlineWidth: mainOutlineWidth, 
    font: "Register", 
    fontSize: 35 
});

const settingsButton = new button( {
    x: 0, 
    y: 0, 
    width: 300, 
    height: 75, 
    text: "SETTINGS", 
    textColor: mainTextColor, 
    outlineColor: mainOutlineColor, 
    outlineWidth: mainOutlineWidth, 
    font: "Register", 
    fontSize: 35 
});

const creditsButton = new button( {
    x: 0, 
    y: 0, 
    width: 300, 
    height: 75, 
    text: "CREDITS", 
    textColor: mainTextColor, 
    outlineColor: mainOutlineColor, 
    outlineWidth: mainOutlineWidth, 
    font: "Register", 
    fontSize: 35 
});

// Button IDS
let startButtonClickEvent;
let settingsButtonClickEvent;
let creditsButtonClickEvent;

// Button click handlers
const handleStartButtonClick = () => {
    setCurrentState(validStates.IN_GAME);
    removeClickEvent(startButtonClickEvent);
    removeClickEvent(settingsButtonClickEvent);
    removeClickEvent(creditsButtonClickEvent);
    startButtonClickEvent = null;
    settingsButtonClickEvent = null;
    creditsButtonClickEvent = null;
}

const handleSettingsButtonClick = () => {
    setCurrentState(validStates.SETTINGS);
    removeClickEvent(startButtonClickEvent);
    removeClickEvent(settingsButtonClickEvent);
    removeClickEvent(creditsButtonClickEvent);
    startButtonClickEvent = null;
    settingsButtonClickEvent = null;
    creditsButtonClickEvent = null;
}

const handleCreditsButtonClick = () => {
    setCurrentState(validStates.CREDITS);
    removeClickEvent(startButtonClickEvent);
    removeClickEvent(settingsButtonClickEvent);
    removeClickEvent(creditsButtonClickEvent);
    startButtonClickEvent = null;
    settingsButtonClickEvent = null;
    creditsButtonClickEvent = null;
}

export default (canvasContext, canvasW, canvasH, mousePos) => {
    startButton.setPosition(canvasW/2 - 150, canvasH/2 - 50);
    startButton.draw(canvasContext, mousePos);
    if (!startButtonClickEvent) {
        startButtonClickEvent = registerClickEvent(
            { x: startButton.x, y: startButton.y, width: startButton.width, height: startButton.height },
            handleStartButtonClick
        );
    }
    
    settingsButton.setPosition(canvasW/2 - 150, canvasH/2 + 100);
    settingsButton.draw(canvasContext, mousePos);
    if (!settingsButtonClickEvent) {
        settingsButtonClickEvent = registerClickEvent(
            { x: settingsButton.x, y: settingsButton.y, width: settingsButton.width, height: settingsButton.height },
            handleSettingsButtonClick
        );
    }

    creditsButton.setPosition(canvasW/2 - 150, canvasH/2 + 250);
    creditsButton.draw(canvasContext, mousePos);
    if (!creditsButtonClickEvent) {
        creditsButtonClickEvent = registerClickEvent(
            { x: creditsButton.x, y: creditsButton.y, width: creditsButton.width, height: creditsButton.height },
            handleCreditsButtonClick
        );
    }
}