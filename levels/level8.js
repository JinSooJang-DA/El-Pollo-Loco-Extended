/**
 * Global Level 8 dataset reference.
 * @type {Level}
 */
let level8;

/**
 * Creates the Level 8 enemy lineup.
 * @returns {MovableObject[]} Enemies in spawn order.
 */
function createLevel8Enemies() {
    return [
        ...createLevel8EnemiesFirstHalf(),
        ...createLevel8EnemiesSecondHalf()
    ];
}

/**
 * Creates the first half of the Level 8 enemy lineup.
 * @returns {MovableObject[]} Enemies in spawn order.
 */
function createLevel8EnemiesFirstHalf() {
    return [
        new Enemy(850),
        new SmallEnemy(970),
        new Enemy(1090),
        new Enemy(1210),
        new SmallEnemy(1330),
        new Enemy(1450)
    ];
}

/**
 * Creates the second half of the Level 8 enemy lineup.
 * @returns {MovableObject[]} Enemies in spawn order.
 */
function createLevel8EnemiesSecondHalf() {
    return [
        new Enemy(1580),
        new Enemy(1700),
        new SmallEnemy(1820),
        new Enemy(1940),
        new Enemy(2060),
        new SmallEnemy(2180),
        new Enemy(2300)
    ];
}

/**
 * Creates the Level 8 coins: 6 normal coins plus 1 big gold coin that needs two Jumping Beans.
 * @returns {Coin[]} Coins in spawn order.
 */
function createLevel8Coins() {
    return [
        new Coin(330, 'low'),
        new Coin(690, 'low'),
        new Coin(1060, 'ground'),
        new Coin(1420, 'low'),
        new Coin(1790, 'low'),
        new Coin(2150, 'ground'),
        new Coin(2500, 'beans2')
    ];
}

/**
 * Initializes Level 8 with thirteen enemies before the boss encounter.
 */
function initLevel8() {
    initLevel();

    level8 = new Level(
        createLevel8Enemies(),
        level1.clouds,
        level1.backgroundObjects,
        createLevel8Coins()
    );

    level8.level_end_x = 719 * 4;
}
