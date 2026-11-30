/**
 * Global Level 2 dataset reference.
 * @type {Level}
 */
let level2;

/**
 * Creates the Level 2 enemy lineup.
 * @returns {MovableObject[]} Enemies in spawn order.
 */
function createLevel2Enemies() {
    return [
        new Enemy(850),
        new SmallEnemy(1090),
        new Enemy(1330),
        new Enemy(1580),
        new Enemy(1820),
        new SmallEnemy(2060),
        new Enemy(2300)
    ];
}

/**
 * Creates the Level 2 coins: 4 normal coins plus 1 big gold coin that needs Jumping Beans.
 * @returns {Coin[]} Coins in spawn order.
 */
function createLevel2Coins() {
    return [
        new Coin(330, 'low'),
        new Coin(940, 'ground'),
        new Coin(1540, 'low'),
        new Coin(2150, 'low'),
        new Coin(2450, 'beans1')
    ];
}

/**
 * Initializes Level 2 with seven enemies before the boss encounter.
 */
function initLevel2() {
    initLevel();

    level2 = new Level(
        createLevel2Enemies(),
        level1.clouds,
        level1.backgroundObjects,
        createLevel2Coins()
    );

    level2.level_end_x = 719 * 4;
}
