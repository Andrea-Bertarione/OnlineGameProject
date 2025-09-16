import Button from "./button-ui.js";
import Slider from "./slider-ui.js";
import loadImage from "../utils/loadImage.js";
import TextInputBox from "./textinput-ui.js";
import { registerClickEvent, removeClickEvent } from "../managers/click-manager.js";
import { registerHoldEvent, removeHoldEvent } from "../managers/hold-manager.js";
import { validStates, setCurrentState } from "../managers/state-manager.js";
import { settings, updateSetting } from "../managers/settings-manager.js";

// Button styles
const mainTextColor = "#ffffffff";
const mainOutlineColor = "#000";
const mainOutlineWidth = 5;

const turnBackArrowImage = await loadImage("./assets/images/turnBackArrow.png");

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

// Slider instance
const volumeSlider = new Slider({
    x: 0, // will be set dynamically
    y: 0, // will be set dynamically
    width: 400,
    height: 40,
    min: 0,
    max: 1,
    value: settings.volume,
    onChange: (val) => updateSetting('volume', val)
});

const musicSlider = new Slider({
    x: 0, // will be set dynamically
    y: 0, // will be set dynamically
    width: 400,
    height: 40,
    min: 0,
    max: 1,
    value: settings.music,
    onChange: (val) => updateSetting('music', val)
});

// Input instance
const colorInput = new TextInputBox("register", 30, settings.backgroundColor);

// Button & slider event IDs
let backButtonClickEvent;
let volumeSliderHoldEvent;
let musicSliderHoldEvent;
let resetVolumeButtonClickEvent;
let resetMusicButtonClickEvent;

// Button click handler
const handleBackButtonClick = () => {
    setCurrentState(validStates.MAIN_MENU);
    if (volumeSliderHoldEvent)  {
        removeHoldEvent(volumeSliderHoldEvent);
        volumeSliderHoldEvent = null;
    }

    if (musicSliderHoldEvent) {
        removeHoldEvent(musicSliderHoldEvent);
        musicSliderHoldEvent = null;
    }
    
    removeClickEvent(backButtonClickEvent);
    backButtonClickEvent = null;

    colorInput.destroy();
};

// Helper functions
const DrawSettingsTitle = (canvasContext, canvasW, canvasH) => {
    canvasContext.save();
    canvasContext.fillStyle = mainTextColor;
    canvasContext.font = "50px Register";
    canvasContext.textAlign = "center";
    canvasContext.textBaseline = "top";
    canvasContext.fillText("Settings", canvasW / 2, canvasH/8 + 20);
    canvasContext.restore();
};

const drawSettingsPanel = (canvasContext, canvasW, canvasH) => {
    canvasContext.save();

    const width = canvasW - (canvasW / 10);
    const height = canvasH / 1.5;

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
};

const drawColorInput = (canvasContext, canvasW, canvasH) => {
    canvasContext.save();
    canvasContext.fillStyle = mainTextColor;
    canvasContext.font = "30px Register";
    canvasContext.textAlign = "left";
    canvasContext.textBaseline = "middle";
    canvasContext.fillText("Background Color (hex):", canvasW / 2 - 350, canvasH / 2 - 210);
    canvasContext.restore();

    const label = "";
    const x = canvasW / 2 + 160;
    const y = canvasH / 2 - 210;
    const width = 300;
    const height = 40;

    // Draw the label and current value
    colorInput.draw(canvasContext, label, x, y, width, height, (newValue) => {
        // Validate hex color
        if (/^#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})$/.test(newValue)) {
            updateSetting('backgroundColor', newValue);
        } else {
            // Revert to previous valid color if invalid
            colorInput.value = settings.backgroundColor;
        }
    });
};

const drawVolumeSlider = (canvasContext, canvasW, canvasH, mousePos) => {
    // Draw volume label
    canvasContext.save();
    canvasContext.fillStyle = mainTextColor;
    canvasContext.font = "30px Register";
    canvasContext.textAlign = "left";
    canvasContext.textBaseline = "middle";
    canvasContext.fillText("Volume", canvasW / 2 - 350, canvasH / 2 - 105);
    canvasContext.restore();

    // Set slider position and value from settings
    volumeSlider.x = canvasW / 2 - 105;
    volumeSlider.y = canvasH / 2 - 105;
    volumeSlider.value = settings.volume;

    // Draw the slider
    volumeSlider.draw(canvasContext);

    // Draw reset button
    const resetButton = new Button({
        x: canvasW / 2 + 350, 
        y: canvasH / 2 - 105,
        width: 30,
        height: 30,
        icon: turnBackArrowImage,
        textColor: mainTextColor,
        outlineColor: mainOutlineColor,
        outlineWidth: 0,
    });
    resetButton.draw(canvasContext, mousePos);
    if (!resetVolumeButtonClickEvent) {
        resetVolumeButtonClickEvent = registerClickEvent(
            { x: resetButton.x, y: resetButton.y, width: resetButton.width, height: resetButton.height },
            () => {
                volumeSlider.value = 0.5;
                updateSetting('volume', 0.5);
                removeClickEvent(resetVolumeButtonClickEvent);
                resetVolumeButtonClickEvent = null;
            }
        );
    }
};

const drawMusicSlider = (canvasContext, canvasW, canvasH, mousePos) => {
    // Draw Music label
    canvasContext.save();
    canvasContext.fillStyle = mainTextColor;
    canvasContext.font = "30px Register";
    canvasContext.textAlign = "left";
    canvasContext.textBaseline = "middle";
    canvasContext.fillText("Music", canvasW / 2 - 350, canvasH / 2);
    canvasContext.restore();

    // Set slider position and value from settings
    musicSlider.x = canvasW / 2 - 105;
    musicSlider.y = canvasH / 2;
    musicSlider.value = settings.music;

    // Draw the slider
    musicSlider.draw(canvasContext);

    // Draw reset button
    const resetButton = new Button({
        x: canvasW / 2 + 350, 
        y: canvasH / 2,
        width: 30,
        height: 30,
        icon: turnBackArrowImage,
        textColor: mainTextColor,
        outlineColor: mainOutlineColor,
        outlineWidth: 0,
    });
    resetButton.draw(canvasContext, mousePos);
    if (!resetMusicButtonClickEvent) {
        resetMusicButtonClickEvent = registerClickEvent(
            { x: resetButton.x, y: resetButton.y, width: resetButton.width, height: resetButton.height },
            () => {
                musicSlider.value = 0.5;
                updateSetting('music', 0.5);
                removeClickEvent(resetMusicButtonClickEvent);
                resetMusicButtonClickEvent = null;
            }
        );
    }
};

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

    drawSettingsPanel(canvasContext, canvasW, canvasH);
    DrawSettingsTitle(canvasContext, canvasW, canvasH);

    drawColorInput(canvasContext, canvasW, canvasH);

    drawVolumeSlider(canvasContext, canvasW, canvasH, mousePos);
    if (!volumeSliderHoldEvent) {
        volumeSliderHoldEvent = registerHoldEvent(
            volumeSlider.getArea(),
            () => {
                volumeSlider.setValueFromMouse(mousePos.x);
            }
        );
    }

    drawMusicSlider(canvasContext, canvasW, canvasH, mousePos);
    if (!musicSliderHoldEvent) {
        musicSliderHoldEvent = registerHoldEvent(
            musicSlider.getArea(),
            () => {
                musicSlider.setValueFromMouse(mousePos.x);
            }
        );
    }
};