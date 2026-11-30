/**
 * Global Level 6 dataset reference.
 * @type {Level}
 */
let level6;

/**
 * Creates the Level 6 enemy lineup.
 * @returns {MovableObject[]} Enemies in spawn order.
 */
function createLevel6Enemies() {
    return [
        ...createLevel6EnemiesFirstHalf(),
        ...createLevel6EnemiesSecondHalf()
    ];
}

/**
 * Creates the first half of the Level 6 enemy lineup.
 * @returns {MovableObject[]} Enemies in spawn order.
 */
function createLevel6EnemiesFirstHalf() {
    return [
        new Enemy(850),
        new SmallEnemy(1000),
        new Enemy(1140),
        new Enemy(1280),
        new SmallEnemy(1430)
    ];
}

/**
 * Creates the second half of the Level 6 enemy lineup.
 * @returns {MovableObject[]} Enemies in spawn order.
 */
function createLevel6EnemiesSecondHalf() {
    return [
        new Enemy(1580),
        new SmallEnemy(1720),
        new Enemy(1860),
        new Enemy(2010),
        new SmallEnemy(2160),
        new Enemy(2300)
    ];
}

/**
 * Creates the Level 6 coins: 5 normal coins plus 1 big gold coin that needs two Jumping Beans.
 * @returns {Coin[]} Coins in spawn order.
 */
function createLevel6Coins() {
    return [
        new Coin(330, 'ground'),
        new Coin(780, 'ground'),
        new Coin(1240, 'low'),
        new Coin(1700, 'low'),
        new Coin(2150, 'ground'),
        new Coin(2450, 'beans2')
    ];
}

/**
 * Initializes Level 6 with eleven enemies before the boss encounter.
 */
function initLevel6() {
    initLevel();

    level6 = new Level(
        createLevel6Enemies(),
        level1.clouds,
        level1.backgroundObjects,
        createLevel6Coins()
    );

    level6.level_end_x = 719 * 4;
}
