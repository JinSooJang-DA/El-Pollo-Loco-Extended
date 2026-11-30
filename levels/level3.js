/**
 * Global Level 3 dataset reference.
 * @type {Level}
 */
let level3;

/**
 * Creates the Level 3 enemy lineup.
 * @returns {MovableObject[]} Enemies in spawn order.
 */
function createLevel3Enemies() {
    return [
        new Enemy(850),
        new SmallEnemy(1060),
        new Enemy(1260),
        new Enemy(1470),
        new SmallEnemy(1680),
        new Enemy(1890),
        new SmallEnemy(2090),
        new Enemy(2300)
    ];
}

/**
 * Creates the Level 3 coins: 4 normal coins plus 1 big gold coin that needs Jumping Beans.
 * @returns {Coin[]} Coins in spawn order.
 */
function createLevel3Coins() {
    return [
        new Coin(330, 'ground'),
        new Coin(940, 'low'),
        new Coin(1540, 'low'),
        new Coin(2150, 'ground'),
        new Coin(2450, 'beans1')
    ];
}

/**
 * Initializes Level 3 with eight enemies before the boss encounter.
 */
function initLevel3() {
    initLevel();

    level3 = new Level(
        createLevel3Enemies(),
        level1.clouds,
        level1.backgroundObjects,
        createLevel3Coins()
    );

    level3.level_end_x = 719 * 4;
}
