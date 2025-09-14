import loadImage from "./utils/loadImage.js";
import button from "./components/button-ui.js";

const titleImage = await loadImage("./assets/images/titleText.png");
const backgroundImage = await loadImage("./assets/images/background.jpg");

export default (mainCanvas, canvasContext, canvasW, canvasH) => {
    canvasContext.drawImage(backgroundImage, 0, 0, canvasW, canvasH);
    canvasContext.drawImage(titleImage, canvasW/2 - titleImage.width/2, 50);

    const startButton = new button(canvasW/2 - 100, canvasH/2 - 25, 200, 50, "Start Game");
    startButton.draw(canvasContext);
}