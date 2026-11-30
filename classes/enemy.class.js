/**
 * Represents a standard walking enemy enemy.
 * @extends MovableObject
 */
class Enemy extends MovableObject {
    height = 74;
    width = 83;
    y = 354;
    isDeadEnemy = false;
    maxEnergy = 3;
    energy = 3;
    lastStomp = 0;
    stompCooldown = 300;
    normalHeight = 74;
    normalY = 354;
    stompedHeight = 64;
    stompedY = 364;
    isStompReacting = false;
    holdUntil = 0;
    holdWhileHeroAirborne = false;
    canFlutter = true;
    isAwake = false;
    WAKE_DISTANCE = 600;
    SLEEPY_SPEED_FACTOR = 0;
    isFluttering = false;
    flutterVy = 0;
    flutterStart = 0;
    nextFlutterAt = Date.now() + 2500 + Math.random() * 3000;
    FLUTTER_JUMP_SPEED = 10.3;
    FLUTTER_GRAVITY = 0.55;
    FLUTTER_SPEED_FACTOR = 2.2;

    walkInterval;
    animationInterval;

    offset = {
        top: 8,
        bottom: 5,
        left: 10,
        right: 10
    };

    IMAGES_WALKING = [
        'img/3_enemies/hen/walk/1.webp',
        'img/3_enemies/hen/walk/2.webp',
        'img/3_enemies/hen/walk/3.webp',
        'img/3_enemies/hen/walk/4.webp',
        'img/3_enemies/hen/walk/5.webp',
        'img/3_enemies/hen/walk/6.webp',
        'img/3_enemies/hen/walk/7.webp',
        'img/3_enemies/hen/walk/8.webp'
    ];

    IMAGE_DEAD = 'img/3_enemies/hen/dead/1.webp';

    /**
     * Creates and places a enemy enemy.
     * @param {number} [x] - Initial horizontal spawn position.
     */
    constructor(x) {
        super().loadImage(this.IMAGES_WALKING[0]);
        this.loadImages(this.IMAGES_WALKING);
        this.x = x !== undefined ? x : 600 + Math.random() * 1200;
        this.speed = 0.15 + Math.random() * 0.5;
        this.animate();
    }

    /**
     * Updates the enemy's movement direction relative to Hero.
     */
    updateEnemyMovement() {
        if (!this.canUpdateEnemyMovement()) return;

        let distance = this.getCharacterDistance();

        // Stop only after the collision boxes actually touch.
        if (this.isColliding(world.character)) return;

        let baseSpeed = this.speed;
        if (Math.abs(distance) < this.WAKE_DISTANCE) this.isAwake = true;
        if (!this.isAwake) this.speed = baseSpeed * this.SLEEPY_SPEED_FACTOR;
        if (this.isFluttering) this.speed = baseSpeed * this.FLUTTER_SPEED_FACTOR;
        this.moveTowardCharacter(distance);
        this.speed = baseSpeed;
    }

    /**
     * Starts, moves and ends the hen's occasional flutter jump.
     */
    updateFlutter() {
        if (this.isDeadEnemy || isPaused || !world) return;
        if (this.isFluttering) return this.moveFlutter();
        if (!this.canFlutter) return;
        if (this.isStompReacting || this.isHoldingAfterStomp()) return;
        if (Date.now() < this.nextFlutterAt) return;
        if (Math.abs(this.getCharacterDistance()) > 450) {
            this.nextFlutterAt = Date.now() + 800;
            return;
        }
        this.isFluttering = true;
        this.flutterVy = this.FLUTTER_JUMP_SPEED;
        this.flutterStart = Date.now();
    }

    /**
     * Moves the hen along its flutter arc and lands it on the ground.
     */
    moveFlutter() {
        this.y -= this.flutterVy;
        this.flutterVy -= this.FLUTTER_GRAVITY;
        if (this.y < this.normalY) return;
        this.endFlutter();
    }

    /**
     * Puts the hen back on the ground and plans the next flutter.
     */
    endFlutter() {
        this.isFluttering = false;
        this.flutterVy = 0;
        if (!this.isStompReacting) this.y = this.normalY;
        this.nextFlutterAt = Date.now() + 3000 + Math.random() * 3500;
    }

    /**
     * Draws the hen; while fluttering it tilts, flaps and sheds feathers.
     * @param {CanvasRenderingContext2D} ctx Canvas rendering context.
     */
    draw(ctx) {
        if (!this.isFluttering || this.isDeadEnemy) return super.draw(ctx);
        let t = Date.now() - this.flutterStart;
        let flap = Math.sin(t / 40);
        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height);
        ctx.rotate(-0.12);
        ctx.scale(1 + flap * 0.06, 1 - flap * 0.08);
        ctx.drawImage(this.img, -this.width / 2, -this.height, this.width, this.height);
        this.drawFlutterFeathers(ctx, t);
        ctx.restore();
    }

    /**
     * Draws a few small feathers fluttering around the hen.
     * @param {CanvasRenderingContext2D} ctx Canvas rendering context.
     * @param {number} t Milliseconds since the flutter started.
     */
    drawFlutterFeathers(ctx, t) {
        ctx.fillStyle = 'rgba(122, 72, 36, 0.85)';
        for (let i = 0; i < 3; i++) {
            let angle = t / 260 + i * 2.1;
            let fx = Math.cos(angle) * this.width * 0.55;
            let fy = -this.height * 0.55 + ((t / 5 + i * 22) % 44);
            ctx.beginPath();
            ctx.ellipse(fx, fy, 5, 2.2, angle, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    /**
     * Returns whether the enemy may currently move.
     * @returns {boolean} True when alive, unpaused, and not stomp-reacting.
     */
    canUpdateEnemyMovement() {
        if (this.isDeadEnemy || isPaused || !world) return false;
        if (this.isHoldingAfterStomp()) return false;
        return !this.isStompReacting;
    }

    /**
     * Keeps a stomped enemy on its own spot while Hero is still bouncing,
     * so it does not slide along under Hero and get stomped again.
     * @returns {boolean} True while the enemy should stay in place.
     */
    isHoldingAfterStomp() {
        if (Date.now() < this.holdUntil) return true;
        if (!this.holdWhileHeroAirborne) return false;
        if (world.character.isAboveGround()) return true;
        this.holdWhileHeroAirborne = false;
        return false;
    }

    /**
     * Returns the horizontal distance between Hero and this enemy.
     * @returns {number} Negative when Hero stands left of the enemy.
     */
    getCharacterDistance() {
        let enemyCenter = this.x + this.width / 2;
        let heroCenter = world.character.x + world.character.width / 2;
        return heroCenter - enemyCenter;
    }

    /**
     * Moves the enemy toward Hero and faces the walking direction.
     * @param {number} distance The signed horizontal distance to Hero.
     */
    moveTowardCharacter(distance) {
        if (distance < 0) {
            this.moveLeft();
            if (Math.abs(distance) >= 50) this.otherDirection = false;
        } else {
            this.moveRight();
            if (Math.abs(distance) >= 50) this.otherDirection = true;
        }
    }

    /**
     * Runs movement and sprite animation timers.
     */
    animate() {
        this.walkInterval = setInterval(() => {
            this.updateFlutter();
            this.updateEnemyMovement();
        }, 1000 / 60);

        this.animationInterval = setInterval(() => {
            if (isPaused) return;
            if (!this.isDeadEnemy) {
                this.playAnimation(this.IMAGES_WALKING);
            }
        }, 110);
    }

    /**
     * Plays a brief squishing reaction when jumped on.
     */
    showStompReaction() {
        if (this.isDeadEnemy || this.isStompReacting) return;

        if (this.isFluttering) this.endFlutter();
        this.holdUntil = Date.now() + 400;
        this.holdWhileHeroAirborne = true;
        this.isStompReacting = true;
        this.applyStompedSize();
        this.scheduleStompReset();
    }

    /**
     * Applies the squished sprite size and position.
     */
    applyStompedSize() {
        this.height = this.stompedHeight;
        this.y = this.stompedY;
    }

    /**
     * Restores the normal sprite size after the stomp reaction.
     */
    scheduleStompReset() {
        setTimeout(() => this.resetStompReaction(), 120);
    }

    /**
     * Restores normal size unless the enemy died during the reaction.
     */
    resetStompReaction() {
        if (!this.isDeadEnemy) {
            this.height = this.normalHeight;
            this.y = this.normalY;
        }
        this.isStompReacting = false;
    }

    /**
     * Kills enemy and stops its animation timers.
     */
    die() {
        if (!this.isDeadEnemy && typeof world !== 'undefined' && world &&
            typeof world.dropEgg === 'function') world.dropEgg(this);
        this.isDeadEnemy = true;
        this.loadImage(this.IMAGE_DEAD);
        clearInterval(this.walkInterval);
        clearInterval(this.animationInterval);
    }

    /**
     * Returns whether the enemy has died.
     * @returns {boolean} True if the enemy is dead.
     */
    isDead() {
        return this.isDeadEnemy;
    }
}