import loadImage from "./utils/loadImage.js";
import updateCursor from "./utils/updateCursor.js";
import drawMainMenu from "./components/mainMenu-ui.js";
import drawSettingsMenu from "./components/settingsMenu-ui.js";
import drawCreditsMenu from "./components/creditsMenu-ui.js";

import { validStates, getCurrentState, getCurrentStateData } from "./managers/state-manager.js";
import { drawMap } from "./components/mainGame-ui.js";
import { settings } from "./managers/settings-manager.js";

const titleImage = await loadImage("./assets/images/titleText.png");
const backgroundImage = await loadImage("./assets/images/background.jpg");

export default (canvasContext, canvasW, canvasH, mousePos) => {
    canvasContext.clearRect(0, 0, canvasW, canvasH);
    updateCursor('default');

    if (getCurrentStateData().drawUIBackground) {
        canvasContext.drawImage(backgroundImage, 0, 0, canvasW, canvasH);
    }
    else {
        canvasContext.fillStyle = settings.backgroundColor;
        canvasContext.fillRect(0, 0, canvasW, canvasH);
    }

    // Draw title image
    canvasContext.drawImage(titleImage, canvasW/2 - titleImage.width/2, 50);


    if (getCurrentState() === validStates.MAIN_MENU) {
        drawMainMenu(canvasContext, canvasW, canvasH, mousePos);
        return;
    }

    if (getCurrentState() === validStates.SETTINGS) {
        drawSettingsMenu(canvasContext, canvasW, canvasH, mousePos);
        return;
    }

    if (getCurrentState() === validStates.CREDITS) {
        drawCreditsMenu(canvasContext, canvasW, canvasH, mousePos);
        return;
    }

    if (getCurrentState() === validStates.IN_GAME) {
        drawMap(canvasContext, canvasW, canvasH, getCurrentStateData().map);
        return;
    }

    if (getCurrentState() === validStates.IN_COMBAT) {
        drawMap(canvasContext, canvasW, canvasH, getCurrentStateData().map);
        return;
    }
}