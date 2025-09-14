export default class Button {
    constructor(x, y, width, height, text) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.text = text;
    }

    draw(ctx) {
        ctx.fillStyle = "black";
        ctx.fillRect(this.x, this.y, this.width, this.height);

        ctx.clearRect(this.x + 2, this.y + 2, this.width - 4, this.height - 4);

        ctx.fillStyle = "black";
        ctx.fillText(this.text, this.x + (this.width / 2), this.y + (this.height / 2));
    }

    isMouseOver(mouseX, mouseY) {
        return mouseX > this.x && mouseX < this.x + this.width &&
               mouseY > this.y && mouseY < this.y + this.height;
    }
}
