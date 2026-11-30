/**
 * Saved player progress: wallet, unlocked levels, costumes and food.
 * Stored in localStorage so it survives closing the game.
 */
const PROGRESS_STORAGE_KEY = 'elPolloLocoProgress.v1';
const MAX_FOOD_PER_KIND = 3;

/*
 * Each level has one key costume (keyFor). Its first tier costs a little more than one run
 * of the level before can earn (every coin in reach, every hen's egg), so the player plays
 * that level twice before moving on. Eggs are the real limit.
 *   run income  L1 4c 4e · L2 7c 6e · L3 8c 8e · L4 5c 10e  (big coins need Jumping Beans)
 *   Jumping Beans (L2) 6c 6e · Belt (L3) 8c 10e · Poncho (L4) 11c 14e · Chili Maracas (L5) 12c 18e
 */
const COSTUMES = {
    poncho: {
        name: 'Poncho',
        info: 'Take less damage from enemies',
        keyFor: 5,
        keyReason: 'Level 5 throws 13 enemies at you',
        tiers: [
            { coins: 7, eggs: 9, value: 0.75, label: 'Damage -25%' },
            { coins: 11, eggs: 14, value: 0.55, label: 'Damage -45%' }
        ]
    },
    belt: {
        name: 'Maraca Belt',
        info: 'Throw maracas more often',
        keyFor: 3,
        keyReason: 'Level 3 hens fly, so throw more often',
        tiers: [
            { coins: 5, eggs: 7, value: 2200, label: 'Every 2.2 s' },
            { coins: 8, eggs: 10, value: 1500, label: 'Every 1.5 s' }
        ]
    },
    boots: {
        name: 'Boots',
        info: 'Run faster through the desert',
        tiers: [
            { coins: 2, eggs: 3, value: 7.5, label: 'Speed +35%' },
            { coins: 5, eggs: 8, value: 10, label: 'Speed +80%' }
        ]
    },
    beans: {
        name: 'Jumping Beans',
        info: 'Jump higher to stomp big bosses',
        keyFor: 2,
        keyReason: 'Reach the boss head from Level 2 on and grab the big gold coins',
        tiers: [
            { coins: 6, eggs: 6, value: 26, label: 'Jump x2' },
            { coins: 10, eggs: 16, value: 30, label: 'Jump x2.6' }
        ]
    },
    chili: {
        name: 'Chili Maracas',
        info: 'Maracas burst where they land',
        keyFor: 7,
        keyReason: 'Level 7 hens come in tight packs',
        tiers: [
            { coins: 8, eggs: 11, value: 45, label: 'Small burst' },
            { coins: 12, eggs: 18, value: 75, label: 'Big burst' }
        ]
    }
};

/** Hero values without costumes; full upgrades reach the old values. */
const BASE_HERO_SPEED = 5.5;
const BASE_JUMP_SPEED = 18;

// Food is paid with coins only; eggs go to costumes.
const FOODS = {
    taco: { name: 'Taco', key: '1', heal: 30, coins: 3, eggs: 0 },
    huevos: { name: 'Huevos Rancheros', key: '2', heal: 60, coins: 5, eggs: 0 },
    enchilada: { name: 'Enchiladas', key: '3', heal: 100, coins: 8, eggs: 0 }
};

/**
 * Returns a fresh, empty progress record.
 * @returns {Object} New progress data.
 */
function createDefaultProgress() {
    return {
        coins: 0,
        eggs: 0,
        unlocked: 1,
        cleared: [],
        upgrades: { poncho: 0, belt: 0, boots: 0, beans: 0, chili: 0 },
        food: { taco: 0, huevos: 0, enchilada: 0 },
        extraLives: 0,
        runLoot: { coins: 0, eggs: 0 },
        sombreroLevels: []
    };
}

/**
 * Loads saved progress, falling back to a fresh record.
 * @returns {Object} The progress data.
 */
function loadProgress() {
    let fresh = createDefaultProgress();
    try {
        let saved = JSON.parse(localStorage.getItem(PROGRESS_STORAGE_KEY) || 'null');
        if (!saved || typeof saved !== 'object') return fresh;
        let progress = {
            ...fresh, ...saved,
            upgrades: { ...fresh.upgrades, ...(saved.upgrades || {}) },
            food: { ...fresh.food, ...(saved.food || {}) }
        };
        // Saves from the 5-level version: open the level after the last cleared one.
        let lastCleared = Math.max(0, ...progress.cleared);
        progress.unlocked = Math.max(progress.unlocked, Math.min(FINAL_LEVEL, lastCleared + 1));
        delete progress.collectedCoinsByLevel;
        delete progress.totalCollectedCoins;
        return progress;
    } catch {
        return fresh;
    }
}

let playerProgress = loadProgress();
// A run that was still open when the page closed counts as lost.
forfeitRunLoot();

/**
 * Writes the current progress to localStorage.
 */
function saveProgress() {
    try {
        localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(playerProgress));
    } catch {
        // Storage can be blocked (private mode); the game still works for this session.
    }
}

/**
 * Deletes all saved progress.
 */
function resetProgress() {
    playerProgress = createDefaultProgress();
    saveProgress();
}

/**
 * Returns whether the player has cleared at least one level.
 * @returns {boolean} True when the village should be shown.
 */
function hasVillageProgress() {
    return playerProgress.cleared.length > 0;
}

/**
 * Marks a level as cleared and unlocks the next one.
 * @param {number} levelNumber The cleared level.
 * @returns {boolean} True if this was the first clear of that level.
 */
function markLevelCleared(levelNumber) {
    let firstClear = !playerProgress.cleared.includes(levelNumber);
    if (firstClear) playerProgress.cleared.push(levelNumber);
    playerProgress.unlocked = Math.max(playerProgress.unlocked, Math.min(FINAL_LEVEL, levelNumber + 1));
    bankRunLoot();
    saveProgress();
    return firstClear;
}

/**
 * Returns the active value of a costume, or the base value without it.
 * @param {string} id Costume id.
 * @param {number} baseValue Value without the costume.
 * @returns {number} The value to use.
 */
function getCostumeValue(id, baseValue) {
    let tier = playerProgress.upgrades[id] || 0;
    if (!tier || !COSTUMES[id]) return baseValue;
    return COSTUMES[id].tiers[tier - 1].value;
}

/**
 * Returns whether the wallet can pay a price.
 * @param {{coins:number, eggs:number}} price The price.
 * @returns {boolean} True if affordable.
 */
function canAfford(price) {
    return playerProgress.coins >= price.coins && playerProgress.eggs >= price.eggs;
}

/**
 * Removes a price from the wallet.
 * @param {{coins:number, eggs:number}} price The price.
 */
function payPrice(price) {
    playerProgress.coins -= price.coins;
    playerProgress.eggs -= price.eggs;
}

/**
 * Adds coins or eggs to the wallet and saves.
 * @param {number} coins Coins to add.
 * @param {number} eggs Eggs to add.
 */
function addToWallet(coins, eggs) {
    playerProgress.coins += coins;
    playerProgress.eggs += eggs;
    saveProgress();
}

/**
 * Returns whether a level can still give its sombrero (extra life). Level 1 never does.
 * @param {number} levelNumber The finished level.
 * @returns {boolean} True if this level has not given its sombrero yet.
 */
function canEarnSombrero(levelNumber) {
    if (levelNumber === 1) return false;
    return !(playerProgress.sombreroLevels || []).includes(levelNumber);
}

/**
 * Remembers that a level gave its sombrero, so replays cannot farm extra lives.
 * @param {number} levelNumber The finished level.
 */
function markSombreroEarned(levelNumber) {
    if (!playerProgress.sombreroLevels) playerProgress.sombreroLevels = [];
    if (!playerProgress.sombreroLevels.includes(levelNumber)) playerProgress.sombreroLevels.push(levelNumber);
    saveProgress();
}

/**
 * Adds coins or eggs picked up during a level. They stay at risk until the level is cleared.
 * @param {number} coins Coins picked up.
 * @param {number} eggs Eggs picked up.
 */
function addRunLoot(coins, eggs) {
    if (!playerProgress.runLoot) playerProgress.runLoot = { coins: 0, eggs: 0 };
    playerProgress.runLoot.coins += coins;
    playerProgress.runLoot.eggs += eggs;
    addToWallet(coins, eggs);
}

/**
 * Keeps everything picked up in this run (called when a level is cleared).
 */
function bankRunLoot() {
    playerProgress.runLoot = { coins: 0, eggs: 0 };
}

/**
 * Takes back what this run picked up, because Hero died or the run was abandoned.
 * @returns {{coins:number, eggs:number}} What was lost.
 */
function forfeitRunLoot() {
    let loot = playerProgress.runLoot || { coins: 0, eggs: 0 };
    let lost = { coins: Math.min(loot.coins, playerProgress.coins), eggs: Math.min(loot.eggs, playerProgress.eggs) };
    playerProgress.coins -= lost.coins;
    playerProgress.eggs -= lost.eggs;
    playerProgress.runLoot = { coins: 0, eggs: 0 };
    saveProgress();
    return lost;
}
