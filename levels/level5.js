/**
 * Global Level 5 dataset reference.
 * @type {Level}
 */
let level5;

/**
 * Creates the Level 5 enemy lineup.
 * @returns {MovableObject[]} Enemies in spawn order.
 */
function createLevel5Enemies() {
    return [
        new Enemy(850),
        new SmallEnemy(1010),
        new Enemy(1170),
        new Enemy(1330),
        new Enemy(1490),
        new SmallEnemy(1660),
        new Enemy(1820),
        new Enemy(1980),
        new SmallEnemy(2140),
        new Enemy(2300)
    ];
}

/**
 * Creates the Level 5 coins: 5 normal coins plus 1 big gold coin that needs Jumping Beans.
 * @returns {Coin[]} Coins in spawn order.
 */
function createLevel5Coins() {
    return [
        new Coin(330, 'low'),
        new Coin(780, 'ground'),
        new Coin(1240, 'ground'),
        new Coin(1700, 'low'),
        new Coin(2150, 'low'),
        new Coin(2400, 'beans1')
    ];
}

/**
 * Initializes Level 5 with ten enemies before the boss encounter.
 */
function initLevel5() {
    initLevel();

    level5 = new Level(
        createLevel5Enemies(),
        level1.clouds,
        level1.backgroundObjects,
        createLevel5Coins()
    );

    level5.level_end_x = 719 * 4;
}
