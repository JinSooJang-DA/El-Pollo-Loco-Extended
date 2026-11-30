/**
 * Extra life rewards, HUD counters and level revives.
 */

let extraLives = 0;
let rewardNextLevel = null;

/**
 * Resets the extraLife state for a new game.
 */
function resetExtraLifeGame() {
    let saved = typeof playerProgress !== 'undefined' ? playerProgress : null;
    extraLives = saved ? saved.extraLives : 0;
    rewardNextLevel = null;
    cancelEndingSequence();
    updateExtraLifeCounter();
}

/**
 * Updates the on-screen extraLife icons based on available lives.
 */
function updateExtraLifeCounter() {
    syncRunProgress();
    let counter = document.getElementById('extraLifeCounter');
    let template = document.getElementById('extraLifeIconTemplate');
    if (!counter || !template) return;
    counter.replaceChildren();
    for (let i = 0; i < extraLives; i++) {
        let icon = template.content.firstElementChild.cloneNode(true);
        counter.appendChild(icon);
    }
}

/**
 * Copies the extra lives into the saved profile.
 */
function syncRunProgress() {
    if (typeof playerProgress === 'undefined') return;
    playerProgress.extraLives = extraLives;
    saveProgress();
}

/**
 * Returns the story chapter shown after a level's first clear: the opening is chapter 1,
 * then every even level (2, 4, 6, 8, 10) plays the next chapter.
 * @param {number} levelNumber The cleared level.
 * @returns {number|null} The chapter number, or null for odd levels.
 */
function getStoryChapterAfterLevel(levelNumber) {
    return levelNumber % 2 === 0 ? levelNumber / 2 + 1 : null;
}

/**
 * Proceeds to the next level or finale after clearing the current one.
 * @param {World} finishedWorld The cleared world instance.
 */
function finishCompletedLevel(finishedWorld) {
    let nextLevel = finishedWorld.levelNumber + 1;
    let firstClear = typeof markLevelCleared === 'function'
        ? markLevelCleared(finishedWorld.levelNumber) : true;
    if (finishedWorld.levelNumber === FINAL_LEVEL) {
        return finishFinalLevel(finishedWorld, firstClear);
    }
    let chapter = getStoryChapterAfterLevel(finishedWorld.levelNumber);
    if (!firstClear || !chapter) return showCompletedLevelResult(finishedWorld, nextLevel, firstClear);
    playStoryVideo(chapter, () => {
        showCompletedLevelResult(finishedWorld, nextLevel, true);
    });
}

/**
 * Handles the final level victory condition and triggers the ending flow.
 * @param {World} finishedWorld The final cleared world instance.
 */
function finishFinalLevel(finishedWorld, firstClear = true) {
    if (canEarnSombrero(FINAL_LEVEL) && finishedWorld.character.energy === 100) {
        markSombreroEarned(FINAL_LEVEL);
        extraLives++;
        updateExtraLifeCounter();
    }
    playStoryVideo(getStoryChapterAfterLevel(FINAL_LEVEL), () => {
        if (finishedWorld === world) startFinalEnding(finishedWorld);
    });
}

/**
 * Resolves the level outcome, presenting a reward screen or starting the next level.
 * @param {World} finishedWorld The cleared world instance.
 * @param {number} nextLevel The next level index.
 */
function showCompletedLevelResult(finishedWorld, nextLevel, firstClear = true) {
    if (finishedWorld !== world) return;
    // Each level gives its sombrero once: the first time it is finished with full health.
    if (canEarnSombrero(finishedWorld.levelNumber) && finishedWorld.character.energy === 100) {
        markSombreroEarned(finishedWorld.levelNumber);
        return showExtraLifeReward(nextLevel);
    }
    goToVillageOrLevel(nextLevel);
}

/**
 * Opens the village after a level, or starts the level when there is no village.
 * @param {number} nextLevel The level to start without a village.
 */
function goToVillageOrLevel(nextLevel) {
    if (typeof showVillage === 'function') return showVillage();
    startLevel(nextLevel);
}

/**
 * Presents the extraLife reward screen before continuing.
 * @param {number} nextLevel The next level index to start.
 */
function showExtraLifeReward(nextLevel) {
    extraLives++;
    updateExtraLifeCounter();
    rewardNextLevel = nextLevel;
    document.getElementById('extraLifeRewardScreen').classList.remove('d-none');
    playBgm(audioHub.bgmGame);
}

/**
 * Continues the pending level after accepting the extraLife reward.
 */
function continueAfterExtraLife() {
    document.getElementById('extraLifeRewardScreen').classList.add('d-none');
    let nextLevel = rewardNextLevel;
    rewardNextLevel = null;
    if (nextLevel !== null) goToVillageOrLevel(nextLevel);
}

/**
 * Cancels the pending extraLife reward process.
 */
function cancelExtraLifeReward() {
    document.getElementById('extraLifeRewardScreen').classList.add('d-none');
    rewardNextLevel = null;
}

/**
 * Consumes a extraLife to revive Hero and reset the current level run.
 */
function retryCurrentLevel() {
    if (!world || !world.gameEnded || extraLives < 1) return;
    if (!world.character.isDead()) return;
    extraLives--;
    updateExtraLifeCounter();
    document.getElementById('restartScreen').classList.add('d-none');
    reviveCharacter(world.character);
    reviveWorld(world);
    let boss = world.level.enemies.find(enemy => enemy instanceof Endboss);
    playBgm(boss?.hadFirstContact ? audioHub.bgmBoss : audioHub.bgmGame);
    showReviveMessage();
}

/**
 * Restores Hero's health and grants temporary invincibility.
 * @param {Character} character The character to revive.
 */
function reviveCharacter(character) {
    character.energy = 100;
    character.lastHit = 0;
    character.deadFrameIndex = 0;
    character.speedY = 0;
    character.resetIdleTimer();
    character.reviveProtectionUntil = Date.now() + 5000;
}

/**
 * Re-enables world logic and rendering routines.
 * @param {World} activeWorld The world instance to reactivate.
 */
function reviveWorld(activeWorld) {
    activeWorld.canThrow = true;
    activeWorld.statusBar.setPercentage(100);
    activeWorld.gameEnded = false;
    activeWorld.stopDrawing = false;
}

/**
 * Checks if the character currently holds revive invulnerability.
 * @param {Character} character The character instance.
 * @returns {boolean} True if revive protection is active.
 */
function hasReviveProtection(character) {
    return Boolean(character && Date.now() < (character.reviveProtectionUntil || 0));
}

/**
 * Briefly displays a centered message indicating a successful revive.
 */
function showReviveMessage() {
    let message = document.getElementById('reviveMessage');
    if (!message) return;
    message.classList.add('is-visible');
    window.setTimeout(() => message.classList.remove('is-visible'), 1800);
}
