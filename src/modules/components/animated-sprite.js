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
    }

    drawFrame(ctx, x, y, scale = 1, deltaTime = 16) {
        const frameX = this.currentFrame * this.frameWidth;
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(
            this.image,
            frameX, 0, this.frameWidth, this.frameHeight,
            x, y, this.frameWidth * scale, this.frameHeight * scale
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