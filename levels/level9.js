/**
 * Global Level 9 dataset reference.
 * @type {Level}
 */
let level9;

/**
 * Creates the Level 9 enemy lineup.
 * @returns {MovableObject[]} Enemies in spawn order.
 */
function createLevel9Enemies() {
    return [
        ...createLevel9EnemiesFirstHalf(),
        ...createLevel9EnemiesSecondHalf()
    ];
}

/**
 * Creates the first half of the Level 9 enemy lineup.
 * @returns {MovableObject[]} Enemies in spawn order.
 */
function createLevel9EnemiesFirstHalf() {
    return [
        new Enemy(850),
        new SmallEnemy(960),
        new Enemy(1070),
        new Enemy(1180),
        new SmallEnemy(1300),
        new Enemy(1410),
        new Enemy(1520)
    ];
}

/**
 * Creates the second half of the Level 9 enemy lineup.
 * @returns {MovableObject[]} Enemies in spawn order.
 */
function createLevel9EnemiesSecondHalf() {
    return [
        new SmallEnemy(1630),
        new Enemy(1740),
        new SmallEnemy(1850),
        new Enemy(1970),
        new Enemy(2080),
        new SmallEnemy(2190),
        new Enemy(2300)
    ];
}

/**
 * Creates the Level 9 coins: 6 normal coins plus 1 big gold coin that needs two Jumping Beans.
 * @returns {Coin[]} Coins in spawn order.
 */
function createLevel9Coins() {
    return [
        new Coin(330, 'low'),
        new Coin(690, 'ground'),
        new Coin(1060, 'low'),
        new Coin(1420, 'low'),
        new Coin(1790, 'ground'),
        new Coin(2150, 'ground'),
        new Coin(2400, 'beans2')
    ];
}

/**
 * Initializes Level 9 with fourteen enemies before the boss encounter.
 */
function initLevel9() {
    initLevel();

    level9 = new Level(
        createLevel9Enemies(),
        level1.clouds,
        level1.backgroundObjects,
        createLevel9Coins()
    );

    level9.level_end_x = 719 * 4;
}
