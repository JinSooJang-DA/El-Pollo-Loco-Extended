/**
 * Global Level 7 dataset reference.
 * @type {Level}
 */
let level7;

/**
 * Creates the Level 7 enemy lineup.
 * @returns {MovableObject[]} Enemies in spawn order.
 */
function createLevel7Enemies() {
    return [
        ...createLevel7EnemiesFirstHalf(),
        ...createLevel7EnemiesSecondHalf()
    ];
}

/**
 * Creates the first half of the Level 7 enemy lineup.
 * @returns {MovableObject[]} Enemies in spawn order.
 */
function createLevel7EnemiesFirstHalf() {
    return [
        new Enemy(850),
        new SmallEnemy(980),
        new Enemy(1110),
        new Enemy(1250),
        new SmallEnemy(1380),
        new Enemy(1510)
    ];
}

/**
 * Creates the second half of the Level 7 enemy lineup.
 * @returns {MovableObject[]} Enemies in spawn order.
 */
function createLevel7EnemiesSecondHalf() {
    return [
        new Enemy(1640),
        new SmallEnemy(1770),
        new Enemy(1900),
        new Enemy(2040),
        new SmallEnemy(2170),
        new Enemy(2300)
    ];
}

/**
 * Creates the Level 7 coins: 6 normal coins plus 1 big gold coin that needs two Jumping Beans.
 * @returns {Coin[]} Coins in spawn order.
 */
function createLevel7Coins() {
    return [
        new Coin(330, 'ground'),
        new Coin(690, 'low'),
        new Coin(1060, 'low'),
        new Coin(1420, 'ground'),
        new Coin(1790, 'low'),
        new Coin(2150, 'low'),
        new Coin(2350, 'beans2')
    ];
}

/**
 * Initializes Level 7 with twelve enemies before the boss encounter.
 */
function initLevel7() {
    initLevel();

    level7 = new Level(
        createLevel7Enemies(),
        level1.clouds,
        level1.backgroundObjects,
        createLevel7Coins()
    );

    level7.level_end_x = 719 * 4;
}
