/**
 * Represents a small, fast enemy enemy.
 * @extends MovableObject
 */
class SmallEnemy extends MovableObject {
    y = 376;
    height = 52;
    width = 49;
    isDeadEnemy = false;
    canDash = true;
    isAwake = false;
    WAKE_DISTANCE = 600;
    SLEEPY_SPEED_FACTOR = 0;
    gait = 'walk';
    gaitUntil = Date.now() + 1500 + Math.random() * 1500;
    lastFrameAt = 0;
    WALK_SPEED_FACTOR = 0.55;
    RUN_SPEED_FACTOR = 2.8;
    STEADY_SPEED_FACTOR = 1;
    STEADY_FRAME_MS = 100;
    WALK_FRAME_MS = 150;
    RUN_FRAME_MS = 50;

    offset = { top: 4, bottom: 3, left: 4, right: 4 };

    IMAGES_WALKING = [
        'img/3_enemies/chick/walk/1.webp',
        'img/3_enemies/chick/walk/2.webp',
        'img/3_enemies/chick/walk/3.webp',
        'img/3_enemies/chick/walk/4.webp',
        'img/3_enemies/chick/walk/5.webp',
        'img/3_enemies/chick/walk/6.webp'
    ];

    IMAGE_DEAD = 'img/3_enemies/chick/dead/1.webp';

    /**
     * Creates a small enemy enemy.
     * @param {number} [x] Horizontal spawn coordinate.
     */
    constructor(x) {
        super();
        this.loadImage(this.IMAGES_WALKING[0]);
        this.loadImages(this.IMAGES_WALKING);
        this.x = x || 600 + Math.random() * 1500;
        this.speed = 0.25 + Math.random() * 0.45;
        this.animate();
    }

    /**
     * Starts movement and walking animation loops.
     */
    animate() {
        this.startMovementInterval();
        this.startAnimationInterval();
    }

    /**
     * Tracks Hero's position and adjusts horizontal movement accordingly.
     */
    startMovementInterval() {
        setInterval(() => {
            if (this.isDeadEnemy || isPaused || !world) return;

            this.updateGait();
            // Chicks wait off screen and start running once Hero comes into view.
            if (Math.abs(world.character.x - this.x) < this.WAKE_DISTANCE) this.isAwake = true;
            let step = this.speed * (this.isAwake ? this.getGaitSpeedFactor() : this.SLEEPY_SPEED_FACTOR);
            if (world.character.x < this.x) {
                this.x -= step;
                this.otherDirection = false;
            } else if (world.character.x > this.x) {
                this.x += step;
                this.otherDirection = true;
            }
        }, 1000 / 60);
    }

    /**
     * Iterates over the walking sprites periodically.
     */
    startAnimationInterval() {
        setInterval(() => {
            if (isPaused) return;
            if (this.isDeadEnemy) return;
            let frameMs = { run: this.RUN_FRAME_MS, walk: this.WALK_FRAME_MS }[this.gait] || this.STEADY_FRAME_MS;
            if (Date.now() - this.lastFrameAt < frameMs) return;
            this.lastFrameAt = Date.now();
            this.playAnimation(this.IMAGES_WALKING);
        }, 25);
    }

    /**
     * Returns the speed factor of the current gait.
     * @returns {number} Multiplier for the chick's base speed.
     */
    getGaitSpeedFactor() {
        if (this.gait === 'run') return this.RUN_SPEED_FACTOR;
        if (this.gait === 'walk') return this.WALK_SPEED_FACTOR;
        return this.STEADY_SPEED_FACTOR;
    }

    /**
     * Switches between a slow toddle and a short, fast scurry (level 2 on).
     * On level 1 the chick walks at one steady pace.
     */
    updateGait() {
        if (!this.canDash) {
            this.gait = 'steady';
            return;
        }
        let now = Date.now();
        if (this.gait === 'steady') this.gait = 'walk';
        if (now < this.gaitUntil) return;
        if (this.gait === 'walk') {
            this.gait = 'run';
            this.gaitUntil = now + 500 + Math.random() * 500;
        } else {
            this.gait = 'walk';
            this.gaitUntil = now + 1500 + Math.random() * 1800;
        }
    }

    /**
     * Draws the chick with a little bounce; it leans forward while scurrying.
     * @param {CanvasRenderingContext2D} ctx Canvas rendering context.
     */
    draw(ctx) {
        if (this.isDeadEnemy) return super.draw(ctx);
        let run = this.gait === 'run';
        let hop = Math.abs(Math.sin(Date.now() / (run ? 60 : 160) * Math.PI)) * (run ? 4 : 2);
        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height - hop);
        if (run) ctx.rotate(-0.1);
        ctx.drawImage(this.img, -this.width / 2, -this.height, this.width, this.height);
        ctx.restore();
    }

    /**
     * Eliminates small enemy and shows flattened sprite.
     */
    die() {
        this.isDeadEnemy = true;
        this.loadImage(this.IMAGE_DEAD);
    }

    /**
     * Checks whether small enemy is dead.
     * @returns {boolean} True if the small enemy is dead.
     */
    isDead() {
        return this.isDeadEnemy;
    }
}