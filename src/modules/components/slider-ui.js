export default class Slider {
    constructor({ x, y, width, height, min = 0, max = 100, value = 50, onChange = () => {} }) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.min = min;
        this.max = max;
        this.value = value;
        this.onChange = onChange;
    }

    draw(ctx) {
        ctx.save();

        // Draw track
        ctx.fillStyle = "#444";
        ctx.fillRect(this.x, this.y + this.height / 2 - 4, this.width, 8);

        // Draw thumb
        const percent = (this.value - this.min) / (this.max - this.min);
        const thumbX = this.x + percent * this.width;
        ctx.fillStyle = "#4a727cff";
        ctx.fillRect(thumbX - 10, this.y, 20, this.height);
        // Draw value text (optional)
        ctx.fillStyle = "#fff";
        ctx.font = `${this.height * 0.7}px Arial`;
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.fillText(`${Math.round(this.value * 100)}%`, this.x + this.width / 2, this.y + this.height / 2 - 20);

        ctx.restore();
    }

    setValueFromMouse(mouseX) {
        let percent = (mouseX - this.x) / this.width;
        percent = Math.max(0, Math.min(1, percent));
        this.value = this.min + percent * (this.max - this.min);
        this.onChange(this.value);
    }

    getArea() {
        // Returns the area for the hold manager to register
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }
}