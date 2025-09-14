import draw from "./modules/draw.js";

let mainCanvas;
let canvasContext;
let canvasW;
let canvasH;

const init = () => {
    mainCanvas = document.querySelector("#mainCanvas");
    mainCanvas.width = window.innerWidth;
    mainCanvas.height = window.innerHeight;
    canvasW = mainCanvas.width;
    canvasH = mainCanvas.height;

    canvasContext = mainCanvas.getContext("2d");
    setInterval(draw, 1/60, mainCanvas, canvasContext, canvasW, canvasH);
}

init();