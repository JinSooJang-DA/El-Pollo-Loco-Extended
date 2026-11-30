/**
 * Represents the game world.
 */
class World {
    character = new Character();
    level;
    canvas;
    ctx;
    keyboard;
    camera_x = 0;
    statusBar = new StatusBar();
    statusBarBottle = new StatusBarBottle();
    statusBarCoin = new StatusBarCoin();
    statusBarEndboss = new StatusBarEndboss();
    throwableObjects = [];
    levelNumber = 1;
    canThrow = true;
    availableBottles = 0;
    maxBottles = 5;
    collectedCoins = 0;
    maxCoins = 4;
    bossSpawned = false;
    gameEnded = false;
    stopDrawing = false;

    /**
     * Creates one playable level world.
     * @param {HTMLCanvasElement} canvas The game drawing surface.
     * @param {Keyboard} keyboard The shared keyboard state.
     * @param {number} [levelNumber=1] The level to load.
     */
    constructor(canvas, keyboard, levelNumber = 1) {
        this.ctx = canvas.getContext('2d');
        this.canvas = canvas;
        this.keyboard = keyboard;
        this.levelNumber = levelNumber;
        this.loadCurrentLevel(levelNumber);
        this.initHudIcons();
        this.scaleEnemyDifficulty();
        this.setWorld();
        this.applyCostumes();
        this.run();
    }

    /**
     * Applies bought costumes that change Hero directly (boots: speed, beans: jump).
     */
    applyCostumes() {
        if (typeof getCostumeValue !== 'function') return;
        this.character.speed = getCostumeValue('boots', BASE_HERO_SPEED);
        this.character.jumpSpeed = getCostumeValue('beans', BASE_JUMP_SPEED);
    }

    /**
     * Loads the corresponding level data.
     * @param {number} levelNumber The level to load.
     */
    loadCurrentLevel(levelNumber) {
        this.level = getLevelData(levelNumber) || level1;
    }

    /**
     * Initializes the HUD icons.
     */
    initHudIcons() {
        this.bottleIcon = new Image();
        this.bottleIcon.src = 'img/6_projectile/maraca/hud.webp';
        this.coinIcon = new Image();
        this.coinIcon.src = 'img/coin-full.webp';
    }

    /**
     * Scales enemy speed, health and behaviour with the level.
     * Level 1 enemies walk at one steady pace, chicks dash in bursts from level 2,
     * and hens flutter-jump from level 3. Speed grows 6% per level (level 10: x1.54),
     * hens need 1 stomp on level 1, then one more every three levels (max 4).
     */
    scaleEnemyDifficulty() {
        let speedMultiplier = 1 + (this.levelNumber - 1) * 0.06;
        let henEnergy = 1 + Math.ceil((this.levelNumber - 1) / 3);
        this.level.enemies.forEach(enemy => {
            enemy.speed *= speedMultiplier;
            if (enemy instanceof SmallEnemy) {
                enemy.canDash = this.levelNumber >= 2;
            } else if (enemy instanceof Enemy) {
                enemy.canFlutter = this.levelNumber >= 3;
                enemy.energy = henEnergy;
                enemy.maxEnergy = henEnergy;
            }
        });
    }

    /**
     * Connects Hero to this world instance.
     */
    setWorld() {
        this.character.world = this;
    }

    /**
     * Starts the existing 50 ms game-state check loop.
     */
    run() {
        setInterval(() => {
            if (this !== world || this.gameEnded || isPaused) return;

            this.checkCollisions();
            this.checkBossSpawn();
            this.checkThrowObjects();
            this.checkEatFood();
            this.checkGameOver();

            if (this !== world || this.gameEnded) return;
            this.checkBossMusicTrigger();
        }, 50);
    }

    /**
     * Switches to boss music after the boss first engages Hero.
     */
    checkBossMusicTrigger() {
        let endboss = this.level.enemies.find(e => e instanceof Endboss);

        if (endboss && endboss.hadFirstContact &&
            currentBgm !== audioHub.bgmBoss && !this.gameEnded) {
            playBgm(audioHub.bgmBoss);
        }
    }

    /**
     * Returns the boss damage rule for this level.
     * @returns {string} The allowed attack mode.
     */
    getBossAttackMode() {
        // Every level: the boss can be hurt by head stomps and maraca head hits.
        return 'both';
    }

    /**
     * Returns how big the boss is on this level: 0.7 on level 1, 0.71 on level 2 (reachable with base jump),
     * scaling up to about 1.24 on level 10.
     * @returns {number} Size factor for the boss.
     */
    getBossScale() {
        if (this.levelNumber === 2) return 0.71;
        return 0.7 + (this.levelNumber - 1) * 0.06;
    }

    /**
     * Creates and configures the Endboss instance.
     * @returns {Endboss} The configured Endboss instance.
     */
    createConfiguredBoss() {
        let boss = new Endboss();
        let bossHealth = [30, 60, 60, 70, 80, 90, 90, 100, 110, 120];
        boss.energy = bossHealth[this.levelNumber - 1] || 50;
        // Level 1: an easy boss that falls to 3 maracas and has no charge attack.
        boss.isGentle = this.levelNumber === 1;
        boss.maxEnergy = boss.energy;
        boss.speedMultiplier = 1 + (this.levelNumber - 1) * 0.4 / 7;
        let scale = this.getBossScale();
        let feetY = boss.y + boss.height;
        boss.width = Math.round(boss.width * scale);
        boss.height = Math.round(boss.height * scale);
        boss.y = feetY - boss.height;
        boss.offset = {
            top: Math.round(boss.offset.top * scale),
            bottom: Math.round(boss.offset.bottom * scale),
            left: Math.round(boss.offset.left * scale),
            right: Math.round(boss.offset.right * scale)
        };
        this.statusBarEndboss.setPercentage(100);
        let distance = 500;
        boss.x = this.character.otherDirection ? this.character.x - distance : this.character.x + distance;
        boss.x = Math.max(0, Math.min(boss.x, this.level.level_end_x - boss.width));
        return boss;
    }

    /**
     * Spawns and configures the boss after all regular enemies are defeated.
     */
    checkBossSpawn() {
        if (this.bossSpawned || this.gameEnded) return;

        let remainingEnemies = this.level.enemies.filter(
            enemy => !enemy.isDead()
        );

        if (remainingEnemies.length === 0) {
            this.bossSpawned = true;
            this.level.enemies.push(this.createConfiguredBoss());
        }
    }

    /**
     * Starts Hero's loss flow or completes a level after the boss dies.
     */
    checkGameOver() {
        let endboss = this.level.enemies.find(e => e instanceof Endboss);

        if (this.character.isDead() && !this.gameEnded) {
            this.startHeroDeathSequence();
            return;
        }
        if (endboss && endboss.deathAnimationFinished && !this.gameEnded) {
            this.executeBossDefeat();
        }
    }

    /**
     * Finalizes game states and invokes level completion flow.
     */
    executeBossDefeat() {
        this.gameEnded = true;
        this.stopDrawing = true;
        stopAllIntervals();
        if (currentBgm) currentBgm.pause();
        stopSoundEffects();
        finishCompletedLevel(this);
    }

    /**
     * Handles the logic for death audio ending.
     * @param {HTMLAudioElement} deathAudio The death sound being played.
     * @param {Function} onFinish Callback run when the sound ends.
     */
    handleDeathAudioEnd(deathAudio, onFinish) {
        let deathFinished = false;
        let triggerFinish = () => {
            if (deathFinished || this !== world || !this.gameEnded) return;
            deathFinished = true;
            onFinish();
        };
        let finishFallback = () => window.setTimeout(triggerFinish, 1000);

        deathAudio.voice.addEventListener('ended', triggerFinish, { once: true });
        deathAudio.voice.addEventListener('error', finishFallback, { once: true });
        deathAudio.playback.then(played => { if (!played) finishFallback(); });
    }

    /**
     * Starts Hero's one-time death voice and finishes safely without audio.
     */
    startHeroDeathSequence() {
        if (this.gameEnded) return;

        this.gameEnded = true;
        this.character.resetIdleTimer();
        if (currentBgm) currentBgm.pause();

        let deathAudio = playRandomHeroDeadVoice();

        this.handleDeathAudioEnd(deathAudio, () => {
            playBgm(audioHub.bgmLost);
            this.showEndScreen();
        });
    }

    /**
     * Updates the end screen view state based on victory or loss.
     * @param {boolean} isVictory True if the player won.
     */
    updateEndScreenView(isVictory) {
        let endScreenImg = document.getElementById('endScreenImg');
        let endCredits = document.getElementById('endCredits');

        let lossBanner = document.getElementById('lossBanner');

        if (isVictory) {
            endScreenImg.classList.add('d-none');
            lossBanner?.classList.add('d-none');
            endCredits.classList.remove('d-none');
            playEndVideo();
        } else {
            stopEndVideo();
            endCredits.classList.add('d-none');
            endScreenImg.classList.add('d-none');
            lossBanner?.classList.remove('d-none');
        }
    }

    /**
     * Terminates rendering and logic loops if no revive is available.
     * @param {boolean} canRevive True if a extraLife revive is available.
     */
    haltGameIfNotRevivable(canRevive) {
        if (!canRevive) {
            this.stopDrawing = true;
            stopAllIntervals();
        }
    }

    /**
     * Configures and displays the action buttons available after a run.
     * @param {boolean} canRevive True if a extraLife revive is available.
     */
    showRestartUI(canRevive) {
        document.getElementById('retryLevelBtn')?.classList.toggle('d-none', !canRevive);
        document.getElementById('restartScreen')?.classList.remove('d-none');
        if (typeof focusGameOverButton === 'function') {
            focusGameOverButton(canRevive);
        }
    }

    /**
     * Shows the loss or victory result UI.
     * @param {boolean} [isVictory=false] Whether to show the victory flow.
     */
    showEndScreen(isVictory = false) {
        if (this !== world) return;

        let canRevive = this.character.isDead() && extraLives > 0;
        this.haltGameIfNotRevivable(canRevive);
        this.updateEndScreenView(isVictory);
        this.showRunLossNote(isVictory, canRevive);
        this.showRestartUI(canRevive);
    }

    /**
     * Tells the player what this run's pickups are worth on the Game Over screen.
     * @param {boolean} isVictory Whether the run was won.
     * @param {boolean} canRevive Whether an extra life can still save the run.
     */
    showRunLossNote(isVictory, canRevive) {
        let note = document.getElementById('runLossNote');
        if (!note) return;
        let loot = (typeof playerProgress !== 'undefined' && playerProgress.runLoot) || { coins: 0, eggs: 0 };
        let hasLoot = loot.coins > 0 || loot.eggs > 0;
        note.classList.toggle('d-none', isVictory || !hasLoot);
        if (isVictory || !hasLoot) return;

        let quip = document.getElementById('runLossQuip');
        let summary = document.getElementById('runLossSummary');
        if (!quip || !summary) return;

        quip.textContent = canRevive
            ? '"Bawk! Revive now to keep your loot!"'
            : '"Bawk-bawk! Thanks for the loot!"';

        let lostItems = [];
        if (loot.coins > 0) {
            lostItems.push(
                '<span class="loss-stat is-lost">' +
                '<img src="img/coin-full.webp" alt="Coins">' +
                (canRevive ? loot.coins : '-' + loot.coins) +
                '</span>'
            );
        }
        if (loot.eggs > 0) {
            lostItems.push(
                '<span class="loss-stat is-lost">' +
                '<i class="egg-dot" aria-label="Eggs"></i>' +
                (canRevive ? loot.eggs : '-' + loot.eggs) +
                '</span>'
            );
        }

        let label = canRevive ? 'AT RISK:' : 'LOST:';
        let safePart = canRevive
            ? '<span class="loss-divider">|</span><span class="loss-tag is-safe">EXTRA LIFE READY</span>'
            : '<span class="loss-divider">|</span>' +
              '<span class="loss-tag is-safe">SAFE:</span>' +
              '<span class="loss-stat"><img src="img/shop/poncho.webp" alt="">Costumes</span>' +
              '<span class="loss-amp">&amp;</span>' +
              '<span class="loss-stat"><img src="img/shop/taco.webp" alt="">Food</span>';

        summary.innerHTML =
            '<span class="loss-tag is-lost">' + label + '</span>' +
            lostItems.join('') +
            safePart;
    }
}