/**
 * Represents the final Endboss enemy.
 * @extends MovableObject
 */
class Endboss extends MovableObject {
    height = 290;
    width = 345;
    y = 159;
    speed = 3;
    /**
     * Multiplies chase and charge speed; set per level by the World.
     * @type {number}
     */
    speedMultiplier = 1;
    energy = 100;
    hadFirstContact = false;
    deathAnimationFinished = false;
    animationStep = 0;
    lastSpecialAttack = Date.now();
    isPreparingAttack = false;
    isCharging = false;
    specialAttackTimer = null;
    specialAttackDeadline = 0;
    specialAttackNextPhase = null;
    specialAttackRemaining = 0;
    isGentle = false;
    gentleDashUntil = 0;
    GENTLE_WALK_STEP = 2;
    GENTLE_DASH_STEP = 9;
    GENTLE_DASH_MS = 700;

    offset = {
        top: 50,
        bottom: 10,
        left: 80,
        right: 80
    };

    IMAGES_WALKING = [
        'img/4_boss/v2/walk/1.webp',
        'img/4_boss/v2/walk/2.webp',
        'img/4_boss/v2/walk/3.webp',
        'img/4_boss/v2/walk/4.webp',
        'img/4_boss/v2/walk/5.webp',
        'img/4_boss/v2/walk/6.webp',
        'img/4_boss/v2/walk/7.webp',
        'img/4_boss/v2/walk/8.webp'
    ];

    IMAGES_ALERT = [
        'img/4_boss/v2/alert/1.webp',
        'img/4_boss/v2/alert/2.webp',
        'img/4_boss/v2/alert/3.webp',
        'img/4_boss/v2/alert/4.webp',
        'img/4_boss/v2/alert/5.webp',
        'img/4_boss/v2/alert/6.webp',
        'img/4_boss/v2/alert/7.webp'
    ];

    IMAGES_ATTACK = [
        'img/4_boss/v2/attack/1.webp',
        'img/4_boss/v2/attack/2.webp',
        'img/4_boss/v2/attack/3.webp',
        'img/4_boss/v2/attack/4.webp',
        'img/4_boss/v2/attack/5.webp',
        'img/4_boss/v2/attack/6.webp',
        'img/4_boss/v2/attack/7.webp',
        'img/4_boss/v2/attack/8.webp'
    ];

    IMAGES_HURT = [
        'img/4_boss/v2/hurt/1.webp',
        'img/4_boss/v2/hurt/2.webp',
        'img/4_boss/v2/hurt/3.webp',
        'img/4_boss/v2/hurt/4.webp'
    ];

    IMAGES_DEAD = [
        'img/4_boss/v2/dead/1.webp',
        'img/4_boss/v2/dead/2.webp',
        'img/4_boss/v2/dead/3.webp',
        'img/4_boss/v2/dead/4.webp',
        'img/4_boss/v2/dead/5.webp',
        'img/4_boss/v2/dead/6.webp'
    ];

    /**
     * Initializes the Endboss position, images, and loop.
     */
    constructor() {
        super().loadImage(this.IMAGES_ALERT[0]);
        this.loadImages(this.IMAGES_ALERT);
        this.loadImages(this.IMAGES_WALKING);
        this.loadImages(this.IMAGES_ATTACK);
        this.loadImages(this.IMAGES_HURT);
        this.loadImages(this.IMAGES_DEAD);
        this.x = 2000;
        this.animate();
    }

    /**
     * Evaluates if a bottle collision struck the boss's head area.
     * @param {ThrowableObject} bottle The thrown bottle to test.
     * @returns {boolean} True if the bottle overlaps the head area.
     */
    isHitOnHead(bottle) {
        let headX = this.otherDirection
            ? this.x + this.width * 0.52
            : this.x + this.width * 0.08;

        let headY = this.y + this.height * 0.13;
        let headWidth = this.width * 0.38;
        let headHeight = this.height * 0.30;

        return bottle.x + bottle.width > headX &&
            bottle.x < headX + headWidth &&
            bottle.y + bottle.height > headY &&
            bottle.y < headY + headHeight;
    }

    /**
     * Reduces boss energy when hit by a thrown bottle.
     */
    hit() {
        this.energy -= 10;
        if (this.energy < 0) {
            this.energy = 0;
        } else {
            this.lastHit = new Date().getTime();
            if (this.isGentle) this.gentleDashUntil = this.lastHit + 1500 + this.GENTLE_DASH_MS;
        }
    }

    /**
     * Level 1 boss: walks slowly toward Hero and only runs for a moment after a maraca hit.
     */
    updateGentleMovement() {
        let dashing = Date.now() < this.gentleDashUntil;
        this.chaseCharacter(dashing ? this.GENTLE_DASH_STEP : this.GENTLE_WALK_STEP);
    }

    /**
     * Moves the boss according to its current combat phase.
     */
    updateBossMovement() {
        if (isPaused || this.isDead()) return;
        if (!this.hadFirstContact || this.animationStep < 10) return;
        if (this.isHurt() || this.isPreparingAttack) return;
        if (this.isGentle) return this.updateGentleMovement();

        if (this.isCharging) {
            this.chargeCharacter(18 * this.speedMultiplier);
        } else {
            this.chaseCharacter(6 * this.speedMultiplier);
        }
    }

    /**
     * Initiates main animation and state loop for the boss.
     */
    animate() {
        let mainInterval = setInterval(() => this.runMainLoop(mainInterval, moveInterval), 150);

        let moveInterval = setInterval(() => this.updateBossMovement(), 50);
    }

    /**
     * Runs one boss animation tick or starts the death sequence.
     * @param {number} mainInterval The main animation interval ID.
     * @param {number} moveInterval The movement interval ID.
     */
    runMainLoop(mainInterval, moveInterval) {
        if (isPaused) return;

        if (!this.isDead()) return this.handleBossActions();

        clearInterval(mainInterval);
        clearInterval(moveInterval);
        this.startDeathSequence();
    }

    /**
     * Manages the animation sequences during combat engagement.
     */
    handleActiveBossAnimation() {
        if (this.isGentle) {
            let dashing = Date.now() < this.gentleDashUntil;
            return this.playAnimation(dashing ? this.IMAGES_ATTACK : this.IMAGES_WALKING);
        }
        if (this.isPreparingAttack) {
            this.playAnimation(this.IMAGES_ALERT);
        } else if (this.isCharging) {
            this.playAnimation(this.IMAGES_ATTACK);
        } else {
            this.playAnimation(this.IMAGES_WALKING);
            this.checkSpecialAttack();
        }
    }

    /**
     * Handles hurt, alert, and attack behaviors depending on current state.
     */
    handleBossActions() {
        this.checkContactTrigger();

        if (this.isHurt()) {
            this.playAnimation(this.IMAGES_HURT);
        } else if (!this.hadFirstContact || this.animationStep < 10) {
            this.playAnimation(this.IMAGES_ALERT);
        } else {
            this.handleActiveBossAnimation();
        }

        if (this.hadFirstContact) this.animationStep++;
    }

    /**
     * Determines if the boss should trigger a special charge attack.
     */
    checkSpecialAttack() {
        if (Date.now() - this.lastSpecialAttack < 4000) return;

        this.isPreparingAttack = true;
        this.lastSpecialAttack = Date.now();
        this.scheduleSpecialAttackPhase('charge', 1000);
    }

    /**
     * Schedules one pause-aware Endboss attack phase.
     * @param {'charge'|'finish'} nextPhase The attack phase to run next.
     * @param {number} delay Delay in milliseconds before the phase starts.
     */
    scheduleSpecialAttackPhase(nextPhase, delay) {
        this.specialAttackNextPhase = nextPhase;
        this.specialAttackDeadline = Date.now() + delay;
        this.specialAttackTimer = setTimeout(() => {
            this.completeSpecialAttackPhase();
        }, delay);
    }

    /**
     * Applies the current Endboss attack phase after its delay finishes.
     */
    completeSpecialAttackPhase() {
        this.specialAttackTimer = null;
        if (this.isDead()) return;

        if (this.specialAttackNextPhase === 'charge') {
            return this.startChargePhase();
        }

        this.finishAttackPhase();
    }

    /**
     * Switches the boss into its charge phase and schedules the finish.
     */
    startChargePhase() {
        this.isPreparingAttack = false;
        this.isCharging = true;
        this.scheduleSpecialAttackPhase('finish', 1000);
    }

    /**
     * Clears all active special-attack state after the charge ends.
     */
    finishAttackPhase() {
        this.isCharging = false;
        this.specialAttackNextPhase = null;
        this.specialAttackRemaining = 0;
    }

    /**
     * Stores the remaining Endboss attack delay while gameplay is paused.
     */
    pauseSpecialAttack() {
        if (!this.specialAttackTimer) return;

        clearTimeout(this.specialAttackTimer);
        this.specialAttackTimer = null;
        this.specialAttackRemaining = Math.max(
            0,
            this.specialAttackDeadline - Date.now()
        );
    }

    /**
     * Continues a paused Endboss attack delay after gameplay resumes.
     */
    resumeSpecialAttack() {
        if (!this.specialAttackNextPhase || this.specialAttackTimer || this.isDead()) {
            return;
        }

        this.scheduleSpecialAttackPhase(
            this.specialAttackNextPhase,
            this.specialAttackRemaining
        );
        this.specialAttackRemaining = 0;
    }

    /**
     * Checks distance to character to trigger first boss contact.
     */
    checkContactTrigger() {
        if (world && !this.hadFirstContact) {
            let distance = Math.abs(this.x - world.character.x);
            if (world.character.x > 1600 || distance < 600) {
                this.animationStep = 0;
                this.hadFirstContact = true;
            }
        }
    }

    /**
     * Executes the sequence of dead sprites upon defeat.
     */
    startDeathSequence() {
        let frame = 0;
        let deadInterval = setInterval(() => {
            if (isPaused) return;

            if (frame < this.IMAGES_DEAD.length) {
                this.img = this.imageCache[this.IMAGES_DEAD[frame]];
                frame++;
            } else {
                clearInterval(deadInterval);
                this.startFallAnimation();
            }
        }, 200);
    }

    /**
     * Causes the boss to drop downward off the screen.
     */
    startFallAnimation() {
        let fallInterval = setInterval(() => {
            if (isPaused) return;
            this.y += 15;
            if (this.y > 600) {
                clearInterval(fallInterval);
                this.deathAnimationFinished = true;
            }
        }, 1000 / 30);
    }

    /**
     * Chases Hero after the boss fight begins.
     * @param {number} step Horizontal distance to move this tick.
     */
    chaseCharacter(step = 18) {
        if (!this.hadFirstContact || !world || !world.character) return;

        if (world.character.x > this.x + 50) {
            this.otherDirection = true;
            this.x += step;
        } else if (world.character.x < this.x - 50) {
            this.otherDirection = false;
            this.x -= step;
        }
    }

    /**
     * Makes the boss perform its high-speed dash attack.
     * @param {number} step Horizontal distance to move this tick.
     */
    chargeCharacter(step = 54) {
        if (!world || !world.character) return;

        if (this.otherDirection) {
            this.x += step;
        } else {
            this.x -= step;
        }

        this.x = Math.max(
            0,
            Math.min(this.x, world.level.level_end_x - this.width)
        );
    }
}