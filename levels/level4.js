/**
 * Global Level 4 dataset reference.
 * @type {Level}
 */
let level4;

/**
 * Creates the Level 4 enemy lineup.
 * @returns {MovableObject[]} Enemies in spawn order.
 */
function createLevel4Enemies() {
    return [
        new Enemy(850),
        new SmallEnemy(1030),
        new Enemy(1210),
        new Enemy(1390),
        new SmallEnemy(1580),
        new Enemy(1760),
        new Enemy(1940),
        new SmallEnemy(2120),
        new Enemy(2300)
    ];
}

/**
 * Creates the Level 4 coins: 5 normal coins plus 1 big gold coin that needs Jumping Beans.
 * @returns {Coin[]} Coins in spawn order.
 */
function createLevel4Coins() {
    return [
        new Coin(330, 'low'),
        new Coin(780, 'low'),
        new Coin(1240, 'ground'),
        new Coin(1700, 'ground'),
        new Coin(2150, 'low'),
        new Coin(2500, 'beans1')
    ];
}

/**
 * Initializes Level 4 with nine enemies before the boss encounter.
 */
function initLevel4() {
    initLevel();

    level4 = new Level(
        createLevel4Enemies(),
        level1.clouds,
        level1.backgroundObjects,
        createLevel4Coins()
    );

    level4.level_end_x = 719 * 4;
}
