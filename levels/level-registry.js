/**
 * The list of levels. The last level ends the story.
 */
const FINAL_LEVEL = 10;

/**
 * Builds the enemies, coins and background of one level.
 * @param {number} levelNumber Level 1 to FINAL_LEVEL.
 */
function initLevelData(levelNumber) {
    let initializers = [initLevel, initLevel2, initLevel3, initLevel4, initLevel5, initLevel6, initLevel7, initLevel8, initLevel9, initLevel10];
    let init = initializers[levelNumber - 1];
    if (init) init();
}

/**
 * Returns the data of a level that was already built.
 * @param {number} levelNumber Level 1 to FINAL_LEVEL.
 * @returns {Level|undefined} The level data.
 */
function getLevelData(levelNumber) {
    return [level1, level2, level3, level4, level5, level6, level7, level8, level9, level10][levelNumber - 1];
}
