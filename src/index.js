import draw from "./modules/draw.js";

let mainCanvas;
let canvasContext;
let canvasW;
let canvasH;

let mousePos = {x: 0, y: 0};

const mouseMove = (event) => {
    const rect = mainCanvas.getBoundingClientRect();
    mousePos.x = event.clientX - rect.left;
    mousePos.y = event.clientY - rect.top;
};

const init = () => {
    mainCanvas = document.querySelector("#mainCanvas");
    mainCanvas.width = window.innerWidth;
    mainCanvas.height = window.innerHeight;
    canvasW = mainCanvas.width;
    canvasH = mainCanvas.height;

    canvasContext = mainCanvas.getContext("2d");
    mainCanvas.addEventListener('mousemove', mouseMove);
    setInterval(draw, 1000/60, canvasContext, canvasW, canvasH, mousePos);
}

init();