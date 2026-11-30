/**
 * Global Level 10 dataset reference.
 * @type {Level}
 */
let level10;

/**
 * Creates the Level 10 enemy lineup.
 * @returns {MovableObject[]} Enemies in spawn order.
 */
function createLevel10Enemies() {
    return [
        ...createLevel10EnemiesFirstHalf(),
        ...createLevel10EnemiesSecondHalf()
    ];
}

/**
 * Creates the first half of the Level 10 enemy lineup.
 * @returns {MovableObject[]} Enemies in spawn order.
 */
function createLevel10EnemiesFirstHalf() {
    return [
        new Enemy(850),
        new SmallEnemy(950),
        new Enemy(1060),
        new Enemy(1160),
        new SmallEnemy(1260),
        new Enemy(1370),
        new Enemy(1470)
    ];
}

/**
 * Creates the second half of the Level 10 enemy lineup.
 * @returns {MovableObject[]} Enemies in spawn order.
 */
function createLevel10EnemiesSecondHalf() {
    return [
        new SmallEnemy(1580),
        new Enemy(1680),
        new Enemy(1780),
        new SmallEnemy(1890),
        new Enemy(1990),
        new Enemy(2090),
        new SmallEnemy(2200),
        new Enemy(2300)
    ];
}

/**
 * Creates the Level 10 coins: 7 normal coins plus 1 big gold coin that needs two Jumping Beans.
 * @returns {Coin[]} Coins in spawn order.
 */
function createLevel10Coins() {
    return [
        new Coin(330, 'ground'),
        new Coin(630, 'low'),
        new Coin(940, 'low'),
        new Coin(1240, 'ground'),
        new Coin(1540, 'ground'),
        new Coin(1850, 'low'),
        new Coin(2150, 'low'),
        new Coin(2450, 'beans2')
    ];
}

/**
 * Initializes Level 10 with fifteen enemies before the boss encounter.
 */
function initLevel10() {
    initLevel();

    level10 = new Level(
        createLevel10Enemies(),
        level1.clouds,
        level1.backgroundObjects,
        createLevel10Coins()
    );

    level10.level_end_x = 719 * 4;
}
