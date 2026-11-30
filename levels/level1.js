/**
 * Global Level 1 dataset reference.
 * @type {Level}
 */
let level1;

/**
 * Creates the Level 1 enemy lineup.
 * @returns {MovableObject[]} Enemies in spawn order.
 */
function createLevel1Enemies() {
    return [
        new Enemy(850),
        new SmallEnemy(1130),
        new Enemy(1410),
        new Enemy(1690),
        new SmallEnemy(1970),
        new Enemy(2250)
    ];
}

/**
 * Creates one 719px background slice with all four layers.
 * @param {number} x - Horizontal tile position.
 * @param {number} variant - Background variant folder (1 or 2).
 * @returns {BackgroundObject[]} The four layers of one slice.
 */
function createBackgroundSlice(x, variant) {
    return [
        new BackgroundObject('img/5_background/layers/air.webp', x),
        new BackgroundObject(`img/5_background/layers/3_third_layer/${variant}.webp`, x),
        new BackgroundObject(`img/5_background/layers/2_second_layer/${variant}.webp`, x),
        new BackgroundObject(`img/5_background/layers/1_first_layer/${variant}.webp`, x)
    ];
}

/**
 * Creates the Level 1 background tiles.
 * @returns {BackgroundObject[]} Background layers in render order.
 */
function createLevel1Backgrounds() {
    return [
        ...createBackgroundSlice(-719, 2),
        ...createBackgroundSlice(0, 1),
        ...createBackgroundSlice(719, 2),
        ...createBackgroundSlice(719 * 2, 1),
        ...createBackgroundSlice(719 * 3, 2),
        ...createBackgroundSlice(719 * 4, 1)
    ];
}

/**
 * Creates the Level 1 coins: 4 normal coins plus 1 big gold coin that needs Jumping Beans.
 * @returns {Coin[]} Coins in spawn order.
 */
function createLevel1Coins() {
    return [
        new Coin(330, 'low'),
        new Coin(940, 'low'),
        new Coin(1540, 'ground'),
        new Coin(2150, 'low'),
        new Coin(2050, 'beans1')
    ];
}

/**
 * Initializes Level 1 with six enemies, clouds, backgrounds and coins.
 */
function initLevel() {
    level1 = new Level(
        createLevel1Enemies(),
        [new Cloud()],
        createLevel1Backgrounds(),
        createLevel1Coins()
    );

    level1.level_end_x = 719 * 4;
}
