/**
 * Extends World with item collection and bottle throwing methods.
 */

/**
 * Validates whether Hero is eligible to throw a bottle.
 * @returns {boolean} True if a bottle can be thrown.
 */
World.prototype.canThrowBottle = function () {
    if (typeof hasReviveProtection === 'function' && hasReviveProtection(this.character)) return false;
    return Boolean(this.keyboard.D && this.canThrow);
};

/**
 * Creates a bottle when the throw key, stock, and cooldown permit it.
 */
World.prototype.checkThrowObjects = function () {
    if (!this.canThrowBottle()) return;

    this.canThrow = false;
    this.character.startThrowAnimation();
    setTimeout(() => this.releaseThrownBottle(), this.character.THROW_RELEASE_MS);
};

/**
 * Releases the maraca when the throw animation reaches the release frame.
 */
World.prototype.releaseThrownBottle = function () {
    if (this !== world || this.gameEnded) return;
    let bottle = this.createBottle();
    this.registerThrownBottle(bottle);
};

/**
 * Creates a bottle at Hero's current position and facing direction.
 * @returns {ThrowableObject} The new bottle instance.
 */
World.prototype.createBottle = function () {
    let offset = this.character.otherDirection ? 0 : 60;

    return new ThrowableObject(
        this.character.x + offset,
        this.character.y + 140,
        this.character.otherDirection
    );
};

/**
 * Stores a thrown bottle and applies its stock, sound, HUD, and cooldown effects.
 * @param {ThrowableObject} bottle The thrown bottle instance.
 */
World.prototype.registerThrownBottle = function (bottle) {
    this.throwableObjects.push(bottle);
    playSound(audioHub.throw);
    this.updateBottleBar();
    this.cooldownThrow();
};

/**
 * Updates the bottle status bar from the current bottle stock.
 */
World.prototype.updateBottleBar = function () {
    let percentage = (this.availableBottles / this.maxBottles) * 100;
    this.statusBarBottle.setPercentage(percentage);
};

/**
 * Starts the existing one-second bottle throwing cooldown.
 */
World.prototype.cooldownThrow = function () {
    this.canThrow = false;
    this.throwCooldownUntil = Date.now() + this.getThrowCooldownMs();

    setTimeout(() => {
        if (this === world && !this.gameEnded) {
            this.canThrow = true;
        }
    }, this.getThrowCooldownMs());
};

/** Milliseconds before Hero can throw the next maraca without the belt. Maracas are unlimited. */
World.prototype.THROW_COOLDOWN_MS = 3000;

/**
 * Returns the throw cooldown, shorter with the maraca belt.
 * @returns {number} Cooldown in milliseconds.
 */
World.prototype.getThrowCooldownMs = function () {
    if (typeof getCostumeValue !== 'function') return this.THROW_COOLDOWN_MS;
    return getCostumeValue('belt', this.THROW_COOLDOWN_MS);
};

/**
 * Returns how ready the next throw is, from 0 (just thrown) to 1 (ready).
 * @returns {number} Readiness between 0 and 1.
 */
World.prototype.getThrowReadiness = function () {
    if (this.canThrow) return 1;
    if (!this.throwCooldownUntil) return 0;
    let left = this.throwCooldownUntil - Date.now();
    return Math.max(0, Math.min(1, 1 - left / this.getThrowCooldownMs()));
};

/**
 * Runs collision checks for enemies, bottles, and collectible items.
 */
World.prototype.checkCollisions = function () {
    this.checkCharacterCollisions();
    this.checkBottleCollisions();
    this.checkCollectCoins();
    this.checkCollectEggs();
};

/**
 * Processes the health or coin stash logic upon picking up a coin.
 * @param {Coin} coin The coin instance to process.
 * @returns {boolean} True if the coin was collected.
 */
World.prototype.applyCoinPickup = function (coin) {
    // Coins are money for the village shop; a big gold coin is worth more.
    addRunLoot(coin.isHighCoin ? Coin.BIG_VALUE : 1, 0);
    return true;
};

/** Where the hen's rear (under the tail) sits in her sprite, as a share of width and height. */
World.EGG_REAR_X = 0.76;
World.EGG_REAR_Y = 0.62;

/**
 * Lets a defeated hen lay an egg from her rear, which rolls a little away from her.
 * The sprite faces left, so the rear is on the right unless she is turned around.
 * @param {Enemy} hen The defeated hen.
 */
World.prototype.dropEgg = function (hen) {
    if (!this.level.eggs) this.level.eggs = [];
    let facingRight = !!hen.otherDirection;
    let rearShare = facingRight ? 1 - World.EGG_REAR_X : World.EGG_REAR_X;
    let rearX = hen.x + hen.width * rearShare;
    let rearY = hen.y + hen.height * World.EGG_REAR_Y;
    let backward = facingRight ? -1 : 1;
    this.level.eggs.push(new Egg(rearX - 11, rearY - 14, backward * 1.4));
};

/**
 * Collects eggs Hero touches.
 */
World.prototype.checkCollectEggs = function () {
    if (!this.level.eggs || this.character.isDead()) return;
    for (let idx = this.level.eggs.length - 1; idx >= 0; idx--) {
        let egg = this.level.eggs[idx];
        if (!egg.landed || !this.isTouchingEgg(egg)) continue;
        this.level.eggs.splice(idx, 1);
        addRunLoot(0, 1);
        playSound(audioHub.coinCollect);
    }
};

/**
 * Returns whether Hero's body or feet touch an egg lying on the ground.
 * @param {Egg} egg The egg.
 * @returns {boolean} True when Hero can pick it up.
 */
World.prototype.isTouchingEgg = function (egg) {
    let hero = this.character;
    let left = hero.x + hero.offset.left;
    let right = hero.x + hero.width - hero.offset.right;
    let top = hero.y + hero.offset.top;
    let feet = hero.y + hero.height;
    return right > egg.x && left < egg.x + egg.width && feet > egg.y && top < egg.y + egg.height;
};

/**
 * Eats one food from the bag when its key (1, 2 or 3) is pressed.
 */
World.prototype.checkEatFood = function () {
    ['taco', 'huevos', 'enchilada'].forEach((id, i) => {
        let key = 'EAT' + (i + 1);
        if (!this.keyboard[key]) return;
        this.keyboard[key] = false;
        this.eatFood(id);
    });
};

/**
 * Restores health with one food from the bag.
 * @param {string} id Food id.
 */
World.prototype.eatFood = function (id) {
    if (!playerProgress.food[id] || this.character.isDead() || this.character.energy >= 100) return;
    playerProgress.food[id]--;
    saveProgress();
    this.character.energy = Math.min(100, this.character.energy + FOODS[id].heal);
    this.statusBar.setPercentage(this.character.energy);
    playSound(audioHub.bottleCollect);
};

/**
 * Collects coins as health recovery or stored revive protection.
 */
World.prototype.checkCollectCoins = function () {
    if (!this.level.coins) return;

    for (let idx = this.level.coins.length - 1; idx >= 0; idx--) {
        this.collectCoinAt(idx);
    }
};

/**
 * Collects the coin at an index when Hero touches it.
 * @param {number} idx The coin index inside the level array.
 */
World.prototype.collectCoinAt = function (idx) {
    let coin = this.level.coins[idx];

    if (!this.character.isColliding(coin) || this.character.isDead()) return;
    if (!this.applyCoinPickup(coin)) return;

    this.finishCoinCollection(idx, coin);
};

/**
 * Records and removes a collected coin and plays its sound.
 * @param {number} idx The coin index inside the level array.
 * @param {Coin} coin The collected coin instance.
 */
World.prototype.finishCoinCollection = function (idx, coin) {
    this.level.coins.splice(idx, 1);
    playSound(audioHub.coinCollect);
};
