import typewriterEffect from "../utils/typewriterEffect.js";
import { registerClickEvent, removeClickEvent } from "../managers/click-manager.js";

export default class DialogueBox {
    constructor({
        font = "25px Register",
        textColor = "#fff",
        outlineColor = "#000",
        outlineWidth = 5,
        boxAlpha = 0.5,
        onComplete = null
    } = {}) {
        this.font = font;
        this.textColor = textColor;
        this.outlineColor = outlineColor;
        this.outlineWidth = outlineWidth;
        this.boxAlpha = boxAlpha;
        this.onComplete = onComplete;

        this.active = false;
        this.typewriter = null;
        this.clickEventId = null;
        this.x = 0;
        this.y = 0;
        this.width = 0;
        this.height = 0;
    }

    /**
     * Start a new dialogue sequence.
     * @param {object} sequence - { text, speed, next, ... }
     * @param {number} x - Box X
     * @param {number} y - Box Y
     * @param {number} width - Box width
     * @param {number} height - Box height
     */
    start(sequence, x, y, width, height) {
        this.typewriter = { ...sequence };
        this.active = true;
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.registerClick();
    }

    /**
     * Draw the dialogue box and handle typewriter effect.
     */
    draw(ctx) {
        if (!this.active || !this.typewriter) return;

        // Draw box
        ctx.save();
        ctx.fillStyle = `rgba(0,0,0,${this.boxAlpha})`;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.strokeStyle = this.outlineColor;
        ctx.lineWidth = this.outlineWidth;
        ctx.shadowColor = "#000000aa";
        ctx.shadowOffsetX = this.outlineWidth;
        ctx.shadowOffsetY = this.outlineWidth;
        ctx.strokeRect(this.x, this.y, this.width, this.height);
        ctx.restore();

        // Draw text
        ctx.font = this.font;
        ctx.fillStyle = this.textColor;
        ctx.textAlign = "left";
        ctx.textBaseline = "top";

        if (this.typewriter.textResult !== this.typewriter.text) {
            this.typewriter = typewriterEffect(this.typewriter);
        }

        const lines = this.typewriter.textResult.split('\n');
        lines.forEach((line, i) => {
            ctx.fillText(line, this.x + 20, this.y + 30 + i * 30);
        });

        // Draw arrow if completed
        if (this.typewriter.completed) {
            const arrowSize = 20;
            const arrowX = this.x + this.width - 30;
            const arrowY = this.y + this.height - 30;
            const time = Date.now() / 500;
            const offset = Math.sin(time) * 5;

            ctx.beginPath();
            ctx.moveTo(arrowX, arrowY + arrowSize + offset);
            ctx.lineTo(arrowX + arrowSize / 2, arrowY + offset);
            ctx.lineTo(arrowX - arrowSize / 2, arrowY + offset);
            ctx.closePath();
            ctx.fillStyle = this.textColor;
            ctx.fill();
        }
    }

    /**
     * Register click event for advancing dialogue.
     */
    registerClick() {
        if (this.clickEventId) return;
        this.clickEventId = registerClickEvent(
            { x: this.x, y: this.y, width: this.width, height: this.height },
            () => this.advance()
        );
    }

    /**
     * Advance the dialogue or finish.
     */
    advance() {
        if (!this.active || !this.typewriter) return;
        if (this.typewriter.completed) {
            if (this.typewriter.next != null) {
                if (typeof this.typewriter.next === "function") {
                    this.typewriter.next();
                } else {
                    this.typewriter = this.typewriter.next;
                }
                // Re-register click for the next dialogue step
                this.registerClick();
            } else {
                this.active = false;
                if (typeof this.onComplete === "function") this.onComplete();
                this.destroy();
            }
        }
    }

    /**
     * Remove click event.
     */
    removeClick() {
        if (this.clickEventId) {
            removeClickEvent(this.clickEventId);
            this.clickEventId = null;
        }
    }

    /**
     * Clean up.
     */
    destroy() {
        this.removeClick();
        this.active = false;
        this.typewriter = null;
    }
}