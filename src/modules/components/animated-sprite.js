export default class AnimatedSprite {
    constructor(image, frameWidth, frameHeight, frameCount, loop = true, frameDuration = 100) {
        this.image = image;
        this.frameWidth = frameWidth;
        this.frameHeight = frameHeight;
        this.frameCount = frameCount;
        this.loop = loop;
        this.currentFrame = 0;
        this.elapsedTime = 0;
        this.frameDuration = frameDuration; // milliseconds per frame
        this.currentAnimation = 0;
        this.flipCharacter = false;
        this.animationsList = {
            Default: 0,
        }
    }

    drawFrame(ctx, x, y, scale = 1, deltaTime = 16) {
        const frameX = this.currentFrame * this.frameWidth;
        const frameY = this.currentAnimation * this.frameHeight;
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        if (this.flipCharacter) {
            ctx.scale(-1, 1);
            x = -x; // Invert x position when flipping
        }
        ctx.drawImage(
            this.image,
            frameX, frameY, this.frameWidth, this.frameHeight,
            Math.round(x - (this.frameWidth * scale) / 2), 
            Math.round(y - (this.frameHeight * scale) / 2), 
            this.frameWidth * scale, this.frameHeight * scale
        );
        ctx.restore();

        // Advance animation based on elapsed time
        this.elapsedTime += deltaTime;
        if (this.elapsedTime >= this.frameDuration) {
            this.elapsedTime -= this.frameDuration;
            this.currentFrame++;
            if (this.currentFrame >= this.frameCount) {
                if (this.loop) {
                    this.currentFrame = 0;
                } else {
                    this.currentFrame = this.frameCount - 1;
                }
            }
        }
    }

    changeAnimation(name, index, frameCount, frameDuration) {
        // if not already in the animation list add it
        if (!this.animationsList[name]) {
            this.animationsList[name] = index;
        }
        // Set the current animation to the specified index
        this.currentAnimation = this.animationsList[name];
        this.frameCount = frameCount;
        this.frameDuration = frameDuration;
    }

    reset() {
        this.currentFrame = 0;
        this.elapsedTime = 0;
    }

    setFrame(frameIndex) {
        if (frameIndex >= 0 && frameIndex < this.frameCount) {
            this.currentFrame = frameIndex;
            this.elapsedTime = 0;
        }
    }

    getCurrentFrame() {
        return this.currentFrame;
    }

    getFrameCount() {
        return this.frameCount;
    }

    getFrameDimensions() {
        return { width: this.frameWidth, height: this.frameHeight };
    }

    isFinished() {
        return !this.loop && this.currentFrame === this.frameCount - 1;
    }
}