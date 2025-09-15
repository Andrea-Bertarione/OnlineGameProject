import loadImage from "./utils/loadImage.js";
import updateCursor from "./utils/updateCursor.js";
import drawMainMenu from "./components/mainMenu-ui.js";
import drawSettingsMenu from "./components/settingsMenu-ui.js";
import drawCreditsMenu from "./components/creditsMenu-ui.js";

import { validStates, getCurrentState } from "./managers/state-manager.js";

const titleImage = await loadImage("./assets/images/titleText.png");
const backgroundImage = await loadImage("./assets/images/background.jpg");

export default (canvasContext, canvasW, canvasH, mousePos) => {
    canvasContext.clearRect(0, 0, canvasW, canvasH);
    updateCursor('default');

    canvasContext.drawImage(titleImage, canvasW/2 - titleImage.width/2, 50);

    if (getCurrentState() === validStates.MAIN_MENU) {
        canvasContext.drawImage(backgroundImage, 0, 0, canvasW, canvasH);
        drawMainMenu(canvasContext, canvasW, canvasH, mousePos);
        return;
    }

    if (getCurrentState() === validStates.SETTINGS) {
        canvasContext.drawImage(backgroundImage, 0, 0, canvasW, canvasH);
        drawSettingsMenu(canvasContext, canvasW, canvasH, mousePos);
        return;
    }

    if (getCurrentState() === validStates.CREDITS) {
        canvasContext.drawImage(backgroundImage, 0, 0, canvasW, canvasH);
        drawCreditsMenu(canvasContext, canvasW, canvasH, mousePos);
        return;
    }

    if (getCurrentState() === validStates.IN_GAME) {
        // Future in-game drawing logic will go here
        return;
    }
}