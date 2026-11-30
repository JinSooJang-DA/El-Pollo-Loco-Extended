/**
 * Represents a thrown bottle flying in an arc.
 * @extends MovableObject
 */
class ThrowableObject extends MovableObject {
    otherDirection = false;
    isSplashed = false;
    hasPlayedSmallEnemyHitSound = false;
    hasPlayedEnemyHitSound = false;
    throwInterval;
    animationInterval;
    splashInterval;
    splashFrame = 0;
    SPLASH_SIZE = 70;
    BURST_RADIUS = 0;

    offset = { top: 15, bottom: 15, left: 10, right: 10 };

    IMAGES_ROTATING = [
        'img/6_projectile/maraca/rotation_1.webp',
        'img/6_projectile/maraca/rotation_2.webp',
        'img/6_projectile/maraca/rotation_3.webp',
        'img/6_projectile/maraca/rotation_4.webp'
    ];

    IMAGES_SPLASH = [
        'img/6_projectile/maraca/burst/burst_1.webp',
        'img/6_projectile/maraca/burst/burst_2.webp',
        'img/6_projectile/maraca/burst/burst_3.webp',
        'img/6_projectile/maraca/burst/burst_4.webp',
        'img/6_projectile/maraca/burst/burst_5.webp',
        'img/6_projectile/maraca/burst/burst_6.webp'
    ];

    /**
     * Initializes the thrown bottle.
     * @param {number} x Horizontal start coordinate.
     * @param {number} y Vertical start coordinate.
     * @param {boolean} otherDirection Indicates if the bottle is thrown leftward.
     */
    constructor(x, y, otherDirection) {
        super();
        this.loadImage(this.IMAGES_ROTATING[0]);
        this.loadImages(this.IMAGES_ROTATING);
        this.loadImages(this.IMAGES_SPLASH);
        this.x = x;
        this.y = y;
        this.otherDirection = otherDirection;
        this.hitEnemies = new Set();
        this.applyChiliBurst();
        this.height = 60;
        this.width = 50;

        this.throw();
        this.animate();
    }

    /**
     * Sets the landing burst from the Chili Maracas costume (none without it).
     */
    applyChiliBurst() {
        if (typeof getCostumeValue !== 'function') return;
        this.BURST_RADIUS = getCostumeValue('chili', 0);
        if (this.BURST_RADIUS) this.SPLASH_SIZE = this.BURST_RADIUS * 2;
    }

    /**
     * Triggers splash effects when the bottle hits the ground floor.
     * @param {number} groundY The y position of the ground surface.
     */
    handleGroundImpact(groundY) {
        this.y = groundY - this.height;
        this.splash();

        if (typeof world !== 'undefined' && world) {
            if (typeof world.applyMaracaBurst === 'function') world.applyMaracaBurst(this);
            world.removeBottleAfterDelay(this, 450);
        }
        if (!this.hitEnemies || this.hitEnemies.size === 0) {
            playBottleSmashAt(this.x + this.width / 2);
        }
    }

    /**
     * Starts bottle flight.
     */
    throw() {
        this.speedY = 30;
        this.applyGravity();
        this.throwInterval = setInterval(() => this.updateBottleFlight(), 25);
    }

    /**
     * Updates horizontal coordinates per tick and evaluates ground collision.
     */
    updateBottleFlight() {
        if (isPaused || this.isSplashed) return;

        this.x += this.otherDirection ? -8 : 8;
        const groundY = 420;

        if (this.y + this.height >= groundY) {
            this.handleGroundImpact(groundY);
        }
    }

    /**
     * Draws the flying maraca, or a larger music burst once it has hit.
     * @param {CanvasRenderingContext2D} ctx Canvas rendering context.
     */
    draw(ctx) {
        if (!this.isSplashed) return super.draw(ctx);
        let size = this.SPLASH_SIZE;
        let centerX = this.x + this.width / 2;
        let centerY = this.y + this.height - size / 2 + 10;
        ctx.drawImage(this.img, centerX - size / 2, centerY - size / 2, size, size);
    }

    /**
     * Plays rotating animation.
     */
    animate() {
        this.animationInterval = setInterval(() => {
            if (isPaused) return;

            if (!this.isSplashed) {
                this.playAnimation(this.IMAGES_ROTATING);
            }
        }, 60);
    }

    /**
     * Executes the sequence of splash frames sequentially.
     */
    runSplashFrames() {
        this.splashFrame = 0;
        this.img = this.imageCache[this.IMAGES_SPLASH[this.splashFrame]];
        this.splashInterval = setInterval(() => this.advanceSplashFrame(), 60);
    }

    /**
     * Advances splash animation frame and stops interval upon completion.
     */
    advanceSplashFrame() {
        this.splashFrame++;
        if (this.splashFrame >= this.IMAGES_SPLASH.length) {
            clearInterval(this.splashInterval);
            return;
        }
        this.img = this.imageCache[this.IMAGES_SPLASH[this.splashFrame]];
    }

    /**
     * Breaks the bottle and halts its movement.
     */
    splash() {
        if (this.isSplashed) return;

        this.isSplashed = true;
        this.speedY = 0;

        clearInterval(this.throwInterval);
        clearInterval(this.animationInterval);
        this.runSplashFrames();
    }

    /**
     * Returns whether bottle is still airborne.
     * @returns {boolean} True while the bottle has not splashed.
     */
    isAboveGround() {
        return !this.isSplashed;
    }
}