/**
 * Represents the main playable character (Hero).
 * @extends MovableObject
 */
class Character extends MovableObject {
    height = 280;
    width = 120;
    y = 150;
    speed = 10;
    world;
    lastActionTime = new Date().getTime();
    lastRecoveryTime = 0;
    deadFrameIndex = 0;

    offset = {
        top: 120,
        bottom: 30,
        left: 40,
        right: 30
    };

    IMAGES_IDLE = [
        'img/2_hero/v2/idle/I-1.webp'
    ];

    IMAGES_LONG_IDLE = [
        'img/2_hero/v2/idle/I-1.webp'
    ];

    IMAGES_WALKING = [
        'img/2_hero/v2/run/R-1.webp',
        'img/2_hero/v2/run/R-2.webp',
        'img/2_hero/v2/run/R-3.webp',
        'img/2_hero/v2/run/R-4.webp',
        'img/2_hero/v2/run/R-5.webp',
        'img/2_hero/v2/run/R-6.webp',
        'img/2_hero/v2/run/R-7.webp',
        'img/2_hero/v2/run/R-8.webp',
        'img/2_hero/v2/run/R-9.webp',
        'img/2_hero/v2/run/R-10.webp',
        'img/2_hero/v2/run/R-11.webp',
        'img/2_hero/v2/run/R-12.webp',
        'img/2_hero/v2/run/R-13.webp',
        'img/2_hero/v2/run/R-14.webp',
        'img/2_hero/v2/run/R-15.webp',
        'img/2_hero/v2/run/R-16.webp'
    ];

IMAGES_THROW = [
        'img/2_hero/v2/throw/T-1.webp',
        'img/2_hero/v2/throw/T-2.webp',
        'img/2_hero/v2/throw/T-3.webp',
        'img/2_hero/v2/throw/T-4.webp',
        'img/2_hero/v2/throw/T-5.webp'
    ];

    IMAGES_JUMPING = [
        'img/2_hero/v2/jump/J-1.webp',
        'img/2_hero/v2/jump/J-2.webp',
        'img/2_hero/v2/jump/J-3.webp',
        'img/2_hero/v2/jump/J-4.webp',
        'img/2_hero/v2/jump/J-5.webp',
        'img/2_hero/v2/jump/J-6.webp',
        'img/2_hero/v2/jump/J-7.webp',
        'img/2_hero/v2/jump/J-8.webp',
        'img/2_hero/v2/jump/J-9.webp'
    ];

    IMAGES_HURT = [
        'img/2_hero/v2/hurt/H-1.webp',
        'img/2_hero/v2/hurt/H-2.webp',
        'img/2_hero/v2/hurt/H-3.webp',
        'img/2_hero/v2/hurt/H-4.webp'
    ];

    IMAGES_DEAD = [
        'img/2_hero/v2/dead/D-1.webp',
        'img/2_hero/v2/dead/D-2.webp',
        'img/2_hero/v2/dead/D-3.webp',
        'img/2_hero/v2/dead/D-4.webp',
        'img/2_hero/v2/dead/D-5.webp',
        'img/2_hero/v2/dead/D-6.webp',
        'img/2_hero/v2/dead/D-7.webp',
        'img/2_hero/v2/dead/D-8.webp'
    ];

    DEAD_FRAME_ALPHA_BOUNDS = [
        { left: 648, top: 462, right: 990, bottom: 1192 },
        { left: 648, top: 506, right: 1115, bottom: 1192 },
        { left: 660, top: 531, right: 1180, bottom: 1193 },
        { left: 655, top: 575, right: 1231, bottom: 1186 },
        { left: 571, top: 653, right: 1231, bottom: 1172 },
        { left: 475, top: 681, right: 1365, bottom: 1185 },
        { left: 471, top: 709, right: 1504, bottom: 1193 },
        { left: 437, top: 791, right: 1527, bottom: 1193 }
    ];

    DEAD_FRAME_RENDER_Y = [0, 0, 0, 0, 0, 0, 0, 0];

    /** Width of the death frames; they are wider than the 610 px walk frames to fit the lying pose. */
    DEAD_FRAME_WIDTH = 1620;

    /**
     * Loads initial images and starts gravity and animations.
     */
    constructor() {
        super();
        this.loadImage('img/2_hero/v2/walk/W-1.webp');
        this.loadCharacterImages();
        this.applyGravity();
        this.animate();
    }

    /**
     * Loads all state-specific image arrays into the cache.
     */
    loadCharacterImages() {
        [this.IMAGES_IDLE, this.IMAGES_LONG_IDLE, this.IMAGES_WALKING,
         this.IMAGES_JUMPING, this.IMAGES_HURT, this.IMAGES_DEAD, this.IMAGES_THROW]
         .forEach(images => this.loadImages(images));
    }

    /**
     * Performs standard rendering when alive, and special rendering when dead.
     * @param {CanvasRenderingContext2D} ctx The canvas rendering context.
     */
    draw(ctx) {
        if (!this.isDead()) {
            super.draw(ctx);
            return;
        }
        this.drawDeadFrame(ctx);
    }

    /**
     * Draws the death animation frame applying rotation and offsets.
     * @param {CanvasRenderingContext2D} ctx The canvas rendering context.
     */
    drawDeadFrame(ctx) {
        let frameIndex = this.IMAGES_DEAD.findIndex(path => this.imageCache[path] === this.img);
        if (frameIndex < 0) return ctx.drawImage(this.img, this.x, this.y, this.width, this.height);
        let rotation = this.getDeathRotation(frameIndex);
        let floorOffset = this.getDeathFloorOffset(frameIndex, rotation);
        let visualOffset = this.getDeathVisualOffset(frameIndex);
        let edgeOffset = this.getDeathEdgeOffset(frameIndex);

        let scale = this.height / 1200;
        let drawWidth = this.DEAD_FRAME_WIDTH * scale;
        let centerX = this.x + this.width / 2 + edgeOffset;
        ctx.drawImage(this.img, centerX - drawWidth / 2, this.y + floorOffset + visualOffset, drawWidth, this.height);
    }

    /**
     * Returns the screen rotation angle per frame.
     * @param {number} frameIndex The current death frame index.
     * @returns {number} The rotation value in radians.
     */
    getDeathRotation(frameIndex) {
        return 0;
    }

    /**
     * Returns the visual height offset exclusively for rendering.
     * @param {number} frameIndex The current death frame index.
     * @returns {number} The Y-axis pixel offset.
     */
    getDeathVisualOffset(frameIndex) {
        return this.DEAD_FRAME_RENDER_Y[frameIndex] || 0;
    }

    /**
     * Returns the correction value to keep the death sprite within the canvas.
     * @param {number} frameIndex The current death frame index.
     * @returns {number} The offset for screen position correction.
     */
    getDeathEdgeOffset(frameIndex) {
        if (!this.world?.canvas || frameIndex < 0) return 0;
        let targetScreenOffset = this.getDeathScreenCorrection();

        let progress = frameIndex / (this.IMAGES_DEAD.length - 1);
        let localOffset = targetScreenOffset * progress;

        return this.otherDirection ? -localOffset : localOffset;
    }

    /**
     * Calculates how far the whole death animation must shift to stay visible.
     * @returns {number} The screen-space correction in pixels.
     */
    getDeathScreenCorrection() {
        let allBounds = this.IMAGES_DEAD.map((_, i) => this.getDeathScreenBounds(i, this.getDeathRotation(i)));

        let animLeft = Math.min(...allBounds.map(b => b.left));
        let animRight = Math.max(...allBounds.map(b => b.right));

        return this.getCanvasBoundsCorrection(animLeft, animRight);
    }

    /**
     * Returns the shift needed to keep the animation inside the canvas margins.
     * @param {number} animLeft The leftmost animation bound.
     * @param {number} animRight The rightmost animation bound.
     * @returns {number} The screen offset in pixels.
     */
    getCanvasBoundsCorrection(animLeft, animRight) {
        let margin = 8;

        if (animLeft < margin) return margin - animLeft;
        if (animRight > this.world.canvas.width - margin) {
            return this.world.canvas.width - margin - animRight;
        }

        return 0;
    }

    /**
     * Calculates the screen corner coordinates with rotation applied.
     * @param {Object} bounds The bounding box excluding transparency.
     * @param {number} rotation The rotation value in radians.
     * @returns {number[]} The array of canvas screen X coordinates.
     */
    calculateScreenVertices(bounds, rotation) {
        let scaleY = this.height / 1200, half = this.DEAD_FRAME_WIDTH / 2;
        let xVals = [(bounds.left - half) * scaleY, (bounds.right - half) * scaleY];
        let yVals = [bounds.top * scaleY - this.height, bounds.bottom * scaleY - this.height];
        let cos = Math.cos(rotation), sin = Math.sin(rotation);
        let mirror = this.otherDirection ? -1 : 1;
        let worldX = this.otherDirection ? -this.x : this.x;
        let pivotX = worldX + this.width / 2 + (this.world?.camera_x || 0);

        return xVals.flatMap(x => yVals.map(y => pivotX + mirror * (cos * x - sin * y)));
    }

    /**
     * Returns the left and right endpoints of the visible death sprite on screen.
     * @param {number} frameIndex The current death frame index.
     * @param {number} rotation The rotation value in radians.
     * @returns {Object} An object containing the min (left) and max (right) screen coordinates.
     */
    getDeathScreenBounds(frameIndex, rotation) {
        let bounds = this.DEAD_FRAME_ALPHA_BOUNDS[frameIndex];
        if (!bounds) return { left: 0, right: 0 };

        let screenX = this.calculateScreenVertices(bounds, rotation);
        return { left: Math.min(...screenX), right: Math.max(...screenX) };
    }

    /**
     * Calculates the Y offset touching the floor, ignoring transparency.
     * @param {number} frameIndex The current death frame index.
     * @param {number} rotation The rotation value in radians.
     * @returns {number} The offset for floor correction.
     */
    getDeathFloorOffset(frameIndex, rotation) {
        let bounds = this.DEAD_FRAME_ALPHA_BOUNDS[frameIndex];
        if (!bounds) return 0;

        let scaleY = this.height / 1200, half = this.DEAD_FRAME_WIDTH / 2;
        let sin = Math.sin(rotation), cos = Math.cos(rotation);
        let xValues = [(bounds.left - half) * scaleY, (bounds.right - half) * scaleY];
        let yValues = [bounds.top * scaleY - this.height, bounds.bottom * scaleY - this.height];
        let lowestPixel = Math.max(...xValues.flatMap(x => yValues.map(y => sin * x + cos * y)));

        return -lowestPixel;
    }
}