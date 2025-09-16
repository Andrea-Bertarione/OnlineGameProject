import { registerClickEvent, removeClickEvent } from "../managers/click-manager.js";

export default class TextInputBox {
    /**
     * @param {string} font - The font to use when drawing text
     */
    constructor(font = "register", fontSize = "30px", starterValue = "") {
        this.font = font;
        this.fontSize = fontSize;
        this.input = null;
        this.hasInput = false;
        this.value = starterValue;
        this.label = "";
        this.x = 0;
        this.y = 0;
        this.width = 200;
        this.height = 30;
        this.clickEventId = null;
        this.onEnter = null;
    }

    /**
     * Draws the label and current value.
     */
    draw(ctx, label, x, y, width = 200, height = 30, onEnter) {
        this.label = label;
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;

        ctx.save();
        ctx.strokeStyle = "#000";
        ctx.lineWidth = 5;
        ctx.shadowColor = "#000000aa";
        ctx.shadowOffsetX = 5;
        ctx.shadowOffsetY = 5;
        ctx.strokeRect(x, y - height / 2, width, height);
        ctx.restore();

        if (!this.hasInput) {
            ctx.save();
            ctx.font = this.fontSize + "px " + this.font;
            ctx.textAlign = "left";
            ctx.textBaseline = "middle";
            ctx.fillStyle = "#ffffffff";
            ctx.fillText(this.value, x + 10, y);

            ctx.restore();
        }

        // Register click event for the label area
        if (!this.clickEventId) {
            this.clickEventId = registerClickEvent(
                { x, y: (this.y - (this.height / 2) - 4), width, height },
                () => this.showInput(onEnter)
            );
        }
    }

    /**
     * Shows the input box at the label's position.
     */
    showInput(onEnter) {
        if (this.hasInput) return;

        this.input = document.createElement('input');
        this.input.type = 'text';
        this.input.value = this.value;
        this.input.style.position = 'fixed';
        this.input.style.left = (this.x - 4) + 'px';
        this.input.style.top = (this.y - (this.height / 2) + 1) + 'px';
        this.input.style.width = this.width + 'px';
        this.input.style.height = this.height + 'px';
        this.input.style.fontSize = this.fontSize + 'px';
        this.input.style.fontFamily = this.font + ", Arial, sans-serif";
        this.input.style.boxSizing = 'border-box';
        this.input.style.padding = '0px 20px';
        this.input.style.border = '0px solid #000'
        this.input.style.color = '#ffffffff';
        this.input.style.background = 'rgba(255, 255, 255, 0)';
        this.input.style.outline = 'none';
        this.input.style.zIndex = 1000;

        this.input.onkeydown = (e) => this.handleEnter(e, onEnter);
        this.input.onblur = () => this.removeInput();

        document.body.appendChild(this.input);
        this.input.focus();
        this.hasInput = true;
    }

    /**
     * Handles Enter key to save value and remove input.
     */
    handleEnter(e, onEnter) {
        if (e.key === "Enter" || e.keyCode === 13) {
            this.value = this.input.value;
            if (typeof onEnter === "function") {
                onEnter(this.value);
            }

            this.input.blur();
            this.input = null;
            this.hasInput = false;
        }
    }

    /**
     * Removes the input box from DOM.
     */
    removeInput() {
        if (this.input) {
            document.body.removeChild(this.input);
            this.input = null;
            this.hasInput = false;
        }
    }

    /**
     * Clean up click event when not needed.
     */
    destroy() {
        if (this.clickEventId) {
            removeClickEvent(this.clickEventId);
            this.clickEventId = null;
        }
        this.removeInput();
    }
}