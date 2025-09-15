import updateCursor from '../utils/updateCursor.js';

export default class Button {
    constructor(settings) {
        this.x = settings.x;
        this.y = settings.y;
        this.width = settings.width;
        this.height = settings.height;
        this.text = settings.text || null;
        this.textColor = settings.textColor;
        this.outlineColor = settings.outlineColor;
        this.outlineWidth = settings.outlineWidth;
        this.font = settings.font;
        this.fontSize = settings.fontSize;
        this.icon = settings.icon || null;
    }

    draw(ctx, mousePos) {
        if (this.isMouseOver(mousePos.x, mousePos.y)) {
            updateCursor('pointer');
            this.drawHover(ctx);
        }
        else {
            this.drawDefault(ctx);
        }
    }

    drawDefault(ctx) {
        ctx.save();

        // Draw semi-transparent fill
        ctx.fillStyle = "rgba(0, 0, 0, 0.4)"; // dark translucent background
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // Draw the box with a thicker outline and shadow
        ctx.strokeStyle = this.outlineColor;
        ctx.lineJoin = "miter";
        ctx.lineWidth = this.outlineWidth + 1;
        ctx.shadowColor = "#000000aa";
        ctx.shadowOffsetX = this.outlineWidth - 1;
        ctx.shadowOffsetY = this.outlineWidth - 1;
        ctx.strokeRect(this.x, this.y, this.width, this.height);

        // Draw the text with a shadow
        if (this.text != null) {
            ctx.shadowColor = "#555555ff";
            ctx.shadowOffsetX = this.outlineWidth;
            ctx.shadowOffsetY = this.outlineWidth;
            ctx.fillStyle = this.textColor;
            ctx.font = `${this.fontSize}px ${this.font}`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(
                this.text,
                this.x + this.width / 2,
                this.y + this.height / 2
            );
        }
        else if (this.icon != null) {
            ctx.drawImage(
                this.icon,
                this.x + (this.width - this.width) / 2,
                this.y + (this.height - this.height) / 2,
                this.width,
                this.height
            );
        }

        ctx.restore();
    }

    drawHover(ctx) {
        ctx.save();

        // Draw semi-transparent fill
        ctx.fillStyle = "rgba(0, 0, 0, 0.4)"; // dark translucent background
        ctx.fillRect(this.x - 5, this.y - 5, this.width, this.height);

        // Draw the box with a thicker outline and shadow
        ctx.strokeStyle = this.outlineColor;
        ctx.lineJoin = "miter";
        ctx.lineWidth = this.outlineWidth + 1;
        ctx.shadowColor = "#000000aa";
        ctx.shadowOffsetX = this.outlineWidth - 1;
        ctx.shadowOffsetY = this.outlineWidth - 1;
        ctx.strokeRect(this.x - 5, this.y - 5, this.width, this.height);

        // Draw the text with a shadow
        if (this.text != null) {
            ctx.shadowColor = "#555555ff";
            ctx.shadowOffsetX = this.outlineWidth;
            ctx.shadowOffsetY = this.outlineWidth;
            ctx.fillStyle = this.textColor;
            ctx.font = `${this.fontSize}px ${this.font}`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(
                this.text,
                this.x + (this.width / 2) - 5,
                this.y + (this.height / 2) - 5
            );
        }
        else if (this.icon != null) {
            ctx.drawImage(
                this.icon,
                this.x + (this.width - this.width) / 2 - 5,
                this.y + (this.height - this.height) / 2 - 5,
                this.width,
                this.height
            );
        }
        ctx.restore();
    }

    setPosition(newX, newY) {
        this.x = newX;
        this.y = newY;
    }

    setSize(newWidth, newHeight) {
        this.width = newWidth;
        this.height = newHeight;
    }

    setText(newText) {
        this.text = newText;
    }

    isMouseOver(mouseX, mouseY) {
        return mouseX > this.x && mouseX < this.x + this.width &&
               mouseY > this.y && mouseY < this.y + this.height;
    }
}
