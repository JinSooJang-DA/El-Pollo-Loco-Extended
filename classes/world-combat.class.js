/**
 * Extends World with collision and combat methods.
 */

/**
 * Checks Hero's collision with every living enemy in the current level.
 */
World.prototype.checkCharacterCollisions = function () {
    this.level.enemies.forEach(enemy => {
        let isAlive = typeof enemy.isDead === 'function' ? !enemy.isDead() : !enemy.isDead;
        enemy.previousCollisionTop = enemy.lastCollisionTop;
        enemy.lastCollisionTop = enemy.y + enemy.offset.top;

        if (isAlive && this.character.isColliding(enemy)) {
            this.handleEnemyContact(enemy);
        }
    });
};

/**
 * Routes an enemy collision to the matching damage or stomp handler.
 * @param {MovableObject} enemy The enemy instance Hero collided with.
 */
World.prototype.handleEnemyContact = function (enemy) {
    if (typeof hasReviveProtection === 'function' && hasReviveProtection(this.character)) return;
    if (enemy instanceof SmallEnemy) return this.hurtCharacter();
    if (enemy instanceof Endboss) return this.handleBossContact(enemy);
    this.handleNormalEnemyContact(enemy);
};

/**
 * Checks if Hero meets the condition to stomp on the Endboss head.
 * @param {Endboss} enemy The Endboss instance.
 * @returns {boolean} True if the stomp condition is satisfied.
 */
World.prototype.isBossStompCondition = function (enemy) {
    let heroFeet = this.character.y + this.character.height - this.character.offset.bottom;
    let bossHead = enemy.y + enemy.height * 0.13;
    let bossHeadBottom = enemy.y + enemy.height * 0.43;
    let heroLeft = this.character.x + this.character.offset.left;
    let heroRight = this.character.x + this.character.width - this.character.offset.right;
    let headLeft = enemy.otherDirection ? enemy.x + enemy.width * 0.52 : enemy.x + enemy.width * 0.08;
    let headRight = headLeft + enemy.width * 0.38;

    return this.character.speedY < 0 && heroFeet >= bossHead && heroFeet <= bossHeadBottom &&
        heroRight > headLeft && heroLeft < headRight;
};

/**
 * Validates cooldown conditions for stomping on the Endboss.
 * @param {Endboss} enemy The Endboss instance.
 * @param {number} now The current timestamp.
 * @param {string} attackMode The permitted damage rule for the level.
 * @returns {boolean} True if the boss can be stomped.
 */
World.prototype.canStompBoss = function (enemy, now, attackMode) {
    if (now - (enemy.lastStompBounce || 0) < 3000) return false;
    if (attackMode !== 'bottle' && now - enemy.lastHit < 3000) return false;
    return true;
};

/**
 * Executes bounce and applies damage according to the level rules.
 * @param {Endboss} enemy The Endboss instance.
 * @param {number} now The current timestamp.
 * @param {string} attackMode The permitted damage rule for the level.
 */
World.prototype.executeBossStomp = function (enemy, now, attackMode) {
    enemy.lastStompBounce = now;
    this.character.speedY = 15;
    if (attackMode === 'bottle') return;

    enemy.energy = Math.max(0, enemy.energy - 20);
    enemy.lastHit = now;
    this.statusBarEndboss.setPercentage((enemy.energy / enemy.maxEnergy) * 100);
    playSound(audioHub.bossHurt);
};

/**
 * Applies boss stomp rules or damages Hero upon boss contact.
 * @param {Endboss} enemy The contacted Endboss instance.
 */
World.prototype.handleBossContact = function (enemy) {
    let now = Date.now();
    let attackMode = this.getBossAttackMode();

    if (this.isBossStompCondition(enemy)) {
        if (!this.canStompBoss(enemy, now, attackMode)) return;
        this.executeBossStomp(enemy, now, attackMode);
        return;
    }

    if (now - enemy.lastHit < 2000) return;
    this.hurtCharacter(40);
};

/**
 * Checks whether a fall step crosses the vertical top bounds.
 * @param {Object} step The recent fall coordinate record.
 * @param {number[]} collisionTops Candidate top positions.
 * @returns {boolean} True if crossing the vertical boundary.
 */
World.prototype.isFallCrossingTop = function (step, collisionTops) {
    return collisionTops.some(top => step.from <= top && step.to >= top);
};

/**
 * Checks whether a fall step falls within the horizontal enemy bounds.
 * @param {Object} step The recent fall coordinate record.
 * @param {Enemy} enemy The target enemy instance.
 * @returns {boolean} True if within horizontal bounds.
 */
World.prototype.isWithinHorizontalBounds = function (step, enemy) {
    let enemyLeft = enemy.x + enemy.offset.left;
    let enemyRight = enemy.x + enemy.width - enemy.offset.right;
    return step.right > enemyLeft && step.left < enemyRight;
};

/**
 * Verifies if Hero's fall path crossed the top edge of the enemy.
 * @param {Enemy} enemy The target enemy instance.
 * @returns {boolean} True if the landing trajectory crossed the top.
 */
World.prototype.checkEnemyTopLanding = function (enemy) {
    let enemyTop = enemy.y + enemy.offset.top;
    let recentSteps = this.character.lastFallSteps || [this.character.lastFallStep].filter(Boolean);
    let tops = [enemyTop, enemy.previousCollisionTop].filter((top, i, list) => Number.isFinite(top) && list.indexOf(top) === i);

    return recentSteps.some(step =>
        Date.now() - step.time < 120 &&
        this.isFallCrossingTop(step, tops) &&
        this.isWithinHorizontalBounds(step, enemy)
    );
};

/**
 * Resets falling history and applies bounce grace period upon valid stomp.
 * @param {Enemy} enemy The stomped enemy instance.
 */
World.prototype.processStompSuccess = function (enemy) {
    if (!this.stompEnemy(enemy)) return;
    this.character.lastFallStep = null;
    this.character.lastFallSteps = [];
    this.character.stompBounceUntil = Date.now() + 200;
};

/**
 * Evaluates whether Hero successfully lands on a normal enemy.
 * @param {Enemy} enemy The collided normal enemy instance.
 */
World.prototype.handleNormalEnemyContact = function (enemy) {
    let heroLeft = this.character.x + this.character.offset.left;
    let heroRight = this.character.x + this.character.width - this.character.offset.right;
    let enemyLeft = enemy.x + enemy.offset.left;
    let enemyRight = enemy.x + enemy.width - enemy.offset.right;

    // A fluttering hen cannot be hurt; touching it only hurts Hero.
    if (enemy.isFluttering) return this.hurtCharacter();
    let landsOnTop = this.checkEnemyTopLanding(enemy) && heroRight > enemyLeft && heroLeft < enemyRight;

    if (landsOnTop) {
        this.processStompSuccess(enemy);
    } else if (Date.now() >= (this.character.stompBounceUntil || 0)) {
        this.hurtCharacter();
    }
};

/**
 * Deducts coins to mitigate damage and returns the remainder.
 * @param {number} damage The incoming damage amount.
 * @returns {number} The remaining unmitigated damage.
 */
World.prototype.applyCoinDamageReduction = function (damage) {
    let coinsUsed = Math.min(this.collectedCoins, Math.ceil(damage / 10));
    this.collectedCoins -= coinsUsed;
    this.statusBarCoin.setPercentage((this.collectedCoins / this.maxCoins) * 100);
    return Math.max(0, damage - coinsUsed * 10);
};

/**
 * Reduces Hero's health after coin mitigation and triggers death if necessary.
 * @param {number} [damage=40] The raw damage amount to apply.
 */
World.prototype.hurtCharacter = function (damage = 40) {
    if (typeof hasReviveProtection === 'function' && hasReviveProtection(this.character)) return;
    if (this.character.isHurt() || this.character.isDead()) return;

    if (typeof getCostumeValue === 'function') damage = Math.round(damage * getCostumeValue('poncho', 1));
    let remainingDamage = this.applyCoinDamageReduction(damage);
    this.character.energy = Math.max(0, this.character.energy - remainingDamage);
    this.statusBar.setPercentage(this.character.energy);
    this.character.lastHit = Date.now();

    if (this.character.isDead()) return this.startHeroDeathSequence();
    playRandomHeroHurtVoice();
};

/**
 * Validates whether the enemy is eligible to be stomped.
 * @param {Enemy} enemy The enemy instance to validate.
 * @returns {boolean} True if the enemy can be stomped.
 */
World.prototype.canStompEnemy = function (enemy) {
    if (typeof hasReviveProtection === 'function' && hasReviveProtection(this.character)) return false;
    if (!(enemy instanceof Enemy)) return false;
    if (enemy.isFluttering) return false;

    let now = Date.now();
    return (now - enemy.lastStomp >= enemy.stompCooldown);
};

/**
 * Applies damage to the enemy and triggers death or stomp reaction.
 * @param {Enemy} enemy The stomped enemy instance.
 */
World.prototype.applyEnemyDamage = function (enemy) {
    enemy.energy -= 1;
    this.character.speedY = 15;

    if (enemy.energy <= 0) {
        enemy.energy = 0;
        playSound(audioHub.enemyDead1);
        enemy.die();
        this.removeEnemyAfterDelay(enemy, 500);
        return;
    }
    playSound(audioHub.enemyStomp);
    enemy.showStompReaction();
};

/**
 * Damages a normal enemy after a valid stomp and triggers bounce.
 * @param {Enemy} enemy The enemy Hero landed on.
 * @returns {boolean} True if the stomp was valid and processed.
 */
World.prototype.stompEnemy = function (enemy) {
    if (!this.canStompEnemy(enemy)) return false;

    enemy.lastStomp = Date.now();
    this.applyEnemyDamage(enemy);
    return true;
};

/**
 * Safely removes a defeated enemy after its death animation finishes.
 * @param {MovableObject} enemy The enemy instance to remove.
 * @param {number} delay Delay time in milliseconds.
 */
World.prototype.removeEnemyAfterDelay = function (enemy, delay) {
    let currentLevel = this.level;

    setTimeout(() => {
        if (this !== world || this.level !== currentLevel) return;
        let idx = currentLevel.enemies.indexOf(enemy);
        if (idx > -1) currentLevel.enemies.splice(idx, 1);
    }, delay);
};

/**
 * Checks active thrown bottles for enemy collisions and triggers splash.
 */
World.prototype.checkBottleCollisions = function () {
    this.throwableObjects.forEach(bottle => {
        if (!bottle.isSplashed) this.checkSingleBottle(bottle);
    });
};

/**
 * Resolves one thrown bottle against all living enemies.
 * @param {ThrowableObject} bottle The thrown bottle instance.
 */
World.prototype.checkSingleBottle = function (bottle) {
    let alreadyHit = bottle.hitEnemies || new Set();
    let hitEnemies = this.level.enemies.filter(enemy =>
        !alreadyHit.has(enemy) && this.isLivingBottleTarget(bottle, enemy));

    if (hitEnemies.length === 0) return;
    hitEnemies.forEach(enemy => {
        alreadyHit.add(enemy);
        this.handleBottleImpact(bottle, enemy);
    });
    // Maracas fly through hens and chicks; only the boss stops them.
    if (!hitEnemies.some(enemy => enemy instanceof Endboss)) return;
    bottle.splash();
    this.removeBottleAfterDelay(bottle, 100);
};

/**
 * Damages every hen and chick near the spot where a maraca lands.
 * @param {ThrowableObject} bottle The maraca that just hit the ground.
 */
World.prototype.applyMaracaBurst = function (bottle) {
    let centerX = bottle.x + bottle.width / 2;
    let radius = bottle.BURST_RADIUS || 0;
    let alreadyHit = bottle.hitEnemies || new Set();

    this.level.enemies.forEach(enemy => {
        if (enemy instanceof Endboss || alreadyHit.has(enemy) || enemy.isFluttering) return;
        if (typeof enemy.isDead === 'function' && enemy.isDead()) return;
        // Without Chili Maracas only an enemy the maraca itself touches is hit.
        if (!radius) {
            if (!bottle.isColliding(enemy)) return;
        } else {
            let left = enemy.x + enemy.offset.left;
            let right = enemy.x + enemy.width - enemy.offset.right;
            if (right < centerX - radius || left > centerX + radius) return;
        }
        alreadyHit.add(enemy);
        this.handleBottleImpact(bottle, enemy);
    });
};

/**
 * Returns whether a bottle currently overlaps a living enemy.
 * @param {ThrowableObject} bottle The thrown bottle.
 * @param {MovableObject} enemy The enemy to test.
 * @returns {boolean} True if the enemy is alive and hit.
 */
World.prototype.isLivingBottleTarget = function (bottle, enemy) {
    let alive = typeof enemy.isDead === 'function' ? !enemy.isDead() : !enemy.isDead;
    if (enemy.isFluttering) return false;
    return alive && bottle.isColliding(enemy);
};

/**
 * Handles Endboss bottle hits and head-damage verification.
 * @param {ThrowableObject} bottle The thrown bottle object.
 * @param {Endboss} enemy The target Endboss instance.
 */
World.prototype.applyBossBottleImpact = function (bottle, enemy) {
    enemy.hadFirstContact = true;
    if (this.getBossAttackMode() === 'stomp') return;

    // The gentle level 1 boss counts a maraca anywhere on his body.
    let onTarget = enemy.isGentle || enemy.isHitOnHead(bottle);
    let cooldown = enemy.isGentle ? 1500 : 3000;
    if (onTarget && Date.now() - enemy.lastHit >= cooldown) {
        enemy.hit();
        playSpatialSound(audioHub.bossHurt, enemy.x + enemy.width / 2);
        this.statusBarEndboss.setPercentage((enemy.energy / enemy.maxEnergy) * 100);
    }
};

/**
 * Handles small enemy bottle hits and immediate defeat.
 * @param {ThrowableObject} bottle The thrown bottle object.
 * @param {SmallEnemy} enemy The target small enemy instance.
 */
World.prototype.applySmallEnemyBottleImpact = function (bottle, enemy) {
    if (!bottle.hasPlayedSmallEnemyHitSound) {
        playSpatialSound(audioHub.smallEnemyDead, enemy.x + enemy.width / 2);
        bottle.hasPlayedSmallEnemyHitSound = true;
    }
    if (typeof enemy.die === 'function') enemy.die();
    this.removeEnemyAfterDelay(enemy, 500);
};

/**
 * Handles normal enemy bottle hits and damage calculation.
 * @param {ThrowableObject} bottle The thrown bottle object.
 * @param {Enemy} enemy The target normal enemy instance.
 */
World.prototype.applyEnemyBottleDamage = function (bottle, enemy) {
    enemy.energy = Math.max(0, enemy.energy - 2);
    let isDead = enemy.energy === 0;

    this.playEnemyHitSound(bottle, enemy, isDead);
    this.applyEnemyHitResult(enemy, isDead);
};

/**
 * Plays the enemy impact sound once per thrown bottle.
 * @param {ThrowableObject} bottle The thrown bottle.
 * @param {Enemy} enemy The struck enemy.
 * @param {boolean} isDead Whether the hit killed the enemy.
 */
World.prototype.playEnemyHitSound = function (bottle, enemy, isDead) {
    if (bottle.hasPlayedEnemyHitSound) return;

    let sound = isDead ? audioHub.enemyDead1 : audioHub.enemyStomp;
    playSpatialSound(sound, enemy.x + enemy.width / 2);
    bottle.hasPlayedEnemyHitSound = true;
};

/**
 * Routes a surviving or defeated enemy hit to its follow-up action.
 * @param {Enemy} enemy The struck enemy.
 * @param {boolean} isDead Whether the hit killed the enemy.
 */
World.prototype.applyEnemyHitResult = function (enemy, isDead) {
    if (!isDead) return enemy.showStompReaction();

    enemy.die();
    this.removeEnemyAfterDelay(enemy, 500);
};

/**
 * Routes bottle contact to enemy-type specific impact handlers.
 * @param {ThrowableObject} bottle The thrown bottle object.
 * @param {MovableObject} enemy The struck enemy instance.
 */
World.prototype.handleBottleImpact = function (bottle, enemy) {
    if (typeof hasReviveProtection === 'function' && hasReviveProtection(this.character)) return;
    if (enemy instanceof Endboss) return this.applyBossBottleImpact(bottle, enemy);
    if (enemy instanceof SmallEnemy) return this.applySmallEnemyBottleImpact(bottle, enemy);
    if (enemy instanceof Enemy) this.applyEnemyBottleDamage(bottle, enemy);
};

/**
 * Removes a splashed bottle instance from the active collection.
 * @param {ThrowableObject} bottle The bottle instance to remove.
 * @param {number} delay Delay time in milliseconds.
 */
World.prototype.removeBottleAfterDelay = function (bottle, delay) {
    setTimeout(() => {
        if (this !== world) return;
        let idx = this.throwableObjects.indexOf(bottle);
        if (idx > -1) this.throwableObjects.splice(idx, 1);
    }, delay);
};