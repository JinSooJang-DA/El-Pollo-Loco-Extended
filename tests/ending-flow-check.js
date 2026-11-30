const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

const index = read('index.html');
const game = read('js/game.js') + '\n' + read('js/menu-credits.js');
const gameAudio = read('js/game-audio.js');
const gameFlow = read('js/game-flow.js');
const storyVideos = read('js/story-videos.js');
const extraLife = read('js/extra-life-system.js');
const extraLifeEnding = read('js/extra-life-ending.js');
const world = read('classes/world.class.js');
const worldRender = read('classes/world-render.class.js');
const baseStyles = read('styles/base.css');
const componentStyles = read('styles/components.css');
const levelRulesStyles = read('styles/level-rules.css');
const gameInput = [
    'js/game-input-touch.js',
    'js/game-input-ui.js',
    'js/game-input-navigation.js',
    'js/game-input-menu.js'
].map(file => read(file)).join('\n');
const responsiveStyles = read('styles/responsive.css');

function expect(condition, message) {
    if (!condition) throw new Error(message);
    console.log(`PASS ${message}`);
}

function getEnemyLayout(file) {
    return [...read(file).matchAll(/new (Enemy|SmallEnemy)\((\d+)\)/g)]
        .map(([, type, x]) => ({ type, x: Number(x) }));
}

function expectEnemyLayout(file, enemyCount, smallEnemyCount) {
    const enemies = getEnemyLayout(file);
    const positions = enemies.map(enemy => enemy.x);
    const enemyTotal = enemies.filter(enemy => enemy.type === 'Enemy').length;
    const smallEnemyTotal = enemies.filter(enemy => enemy.type === 'SmallEnemy').length;

    expect(enemyTotal === enemyCount && smallEnemyTotal === smallEnemyCount &&
        new Set(positions).size === positions.length,
    `${file} has ${enemyCount} enemies, ${smallEnemyCount} small enemies, and unique positions`);
}

expectEnemyLayout('levels/level1.js', 4, 2);
expectEnemyLayout('levels/level2.js', 5, 2);
expectEnemyLayout('levels/level3.js', 5, 3);
expectEnemyLayout('levels/level4.js', 6, 3);
expectEnemyLayout('levels/level5.js', 7, 3);
expectEnemyLayout('levels/level6.js', 7, 4);
expectEnemyLayout('levels/level7.js', 8, 4);
expectEnemyLayout('levels/level8.js', 9, 4);
expectEnemyLayout('levels/level9.js', 9, 5);
expectEnemyLayout('levels/level10.js', 10, 5);
expect(getEnemyLayout('levels/level10.js').at(-1).x === 2300,
    'Level 10 keeps its last regular enemy clear of the boss approach');
expect(worldRender.includes('drawBackgroundObjects()') &&
    worldRender.includes('Math.round(this.camera_x) - this.camera_x') &&
    worldRender.includes('this.ctx.translate(pixelCorrection, 0)'),
    'background tiles use pixel-aligned rendering without changing camera movement');

expect(responsiveStyles.includes('width: min(100vw, 150dvh);') &&
    responsiveStyles.includes('aspect-ratio: 3 / 2;'),
    'mobile landscape keeps the 720 by 480 Canvas display at its 3:2 ratio');

expect(/id="startVideo"[\s\S]*videos\/stat-video\.mp4/.test(index),
    'start screen uses stat-video.mp4');
expect(/id="endVideo"[\s\S]*videos\/end-video\.mp4/.test(index),
    'credits screen uses end-video.mp4');
expect(/id="startVideo"[^>]*autoplay[^>]*muted[^>]*loop[^>]*playsinline/.test(index),
    'start video has autoplay-safe attributes');
expect(/id="endVideo"[^>]*autoplay[^>]*muted[^>]*loop[^>]*playsinline/.test(index),
    'end video has autoplay-safe attributes');
const creditEntries = [...index.matchAll(/class="credit-entry"/g)];
expect(creditEntries.length === 20,
    'ending contains all 20 requested credit cards');
expect(index.includes('JIN SOO JANG') && index.includes('JUNUS ERGIN') &&
    index.includes('GIULIANO GIOIA') && index.includes('GOOGLE GEMINI (LYRIA)'),
    'ending contains the supplied principal credit names');
expect(index.includes('FOUNDER OF DEVELOPER AKADEMIE &amp; ORIGINAL GAME TUTORIAL') &&
    index.includes('GAME DESIGN &amp; EXTENDED DEVELOPMENT') &&
    index.includes('PROGRAMMING &amp; AI ASSISTANCE'),
    'ending credits Junus Ergin\'s tutorial contribution and the extended development correctly');
expect(!/🎮|🐔|🐥|❤️|👑/.test(index) &&
    index.includes('Menu &amp; Accessibility') &&
    index.includes('ESC</strong> Open / Close Menu / Go Back') &&
    index.includes('TAB / SHIFT + TAB</strong> Navigate Buttons and Controls') &&
    index.includes('ARROW KEYS</strong> Navigate Menus and Screen Buttons') &&
    index.includes('↑ / ↓</strong> Scroll How to Play and Legal Notice') &&
    index.includes('ENTER / SPACE</strong> Select') &&
    index.includes('LEFT / RIGHT</strong> Adjust Volume (in Settings)'),
    'How to Play documents keyboard Menu and Settings controls without emoji');
expect(index.includes('img/3_enemies/hen/walk/1.webp') &&
    index.includes('img/3_enemies/chick/walk/1.webp') &&
    index.includes('img/hud/hero-badge.webp') &&
    index.includes('img/coin-full.webp') &&
    index.includes('img/4_boss/v2/walk/1.webp'),
    'How to Play reuses the project enemy, health, coin, and boss assets');
expect(componentStyles.includes('#infoDialog .dialog-content') &&
    componentStyles.includes('overflow-y: auto;') &&
    componentStyles.includes('#infoDialog .dialog-card') &&
    componentStyles.includes('overflow: hidden;') &&
    componentStyles.includes('guide-section-heading'),
    'How to Play scrolls only its content while the close button remains available');
const expectedDelays = Array.from({ length: 20 }, (_, index) =>
    `--credit-delay: ${index * 4.5}s`);
expectedDelays[0] = '--credit-delay: 0s';
expect(expectedDelays.every(delay => index.includes(delay)),
    'each credit card has its place in the 20-card sequence');
expect(baseStyles.includes('animation: credit-cycle 90s') &&
    baseStyles.includes('@keyframes credit-cycle'),
    'credits repeat through one continuous 90-second CSS cycle');
expect(componentStyles.includes('.game-container:has(#startScreen.d-none) .bgm-menu') &&
    !componentStyles.includes('.game-container:has(#restartScreen:not(.d-none) #endCredits:not(.d-none)) .game-menu') &&
    componentStyles.includes('display: none;'),
    'non-start screens hide top BGM while ending keeps Menu available');
expect(index.includes('id="creditsBtn"') && index.includes('onclick="openMenuCredits()"') &&
    index.includes('id="menuCreditsBackBtn"') && index.includes('onclick="closeMenuCredits()"'),
    'Menu exposes keyboard-accessible Credits and Back controls without duplicating credit markup');
expect(game.includes('function openMenuCredits()') && game.includes('function closeMenuCredits()') &&
    gameAudio.includes('function playBgm(bgmTrack, allowWhilePaused = false)') &&
    game.includes('audioHub.bgmLost.currentTime = 0;') &&
    game.includes('playBgm(audioHub.bgmMenu);') &&
    game.includes('playBgm(savedBgmState?.track || audioHub.bgmGame);') &&
    gameInput.includes('if (isMenuCreditsOpen())') &&
    componentStyles.includes('#restartScreen.menu-credits-mode'),
    'Menu credits uses BGM04, restores the source BGM, and keeps Escape focus-aware');
expect(baseStyles.includes("end/end-background.webp") &&
    baseStyles.includes('transition: opacity 1.5s ease') &&
    baseStyles.includes('body:has(#restartScreen:not(.d-none) #endCredits:not(.d-none))::after'),
    'ending crossfades to its dedicated outer background');
expect(index.includes('<main class="game-presentation">') &&
    baseStyles.includes('.game-presentation {') &&
    baseStyles.includes('gap: 20px;') &&
    baseStyles.includes('font-size: clamp(52px, 5vw, 56px);') &&
    gameFlow.includes("document.getElementById('endCredits').classList.add('d-none');"),
    'desktop title shares the game presentation layout and NEW START clears Credits state');
expect(/#levelRulesStartBtn,\s*#extraLifeRewardScreen \.level-action-button/.test(levelRulesStyles) &&
    !componentStyles.includes('#extraLifeRewardScreen button'),
    'extraLife continue button reuses the level action western style');
expect(game.includes('initGameMenuControls();') &&
    gameInput.includes("event.key !== 'Escape' || event.repeat") &&
    gameInput.includes('menu.addEventListener(\'toggle\'') &&
    gameInput.includes("document.getElementById('bgmMenu')") &&
    gameInput.includes('clearGameMenuInput();'),
    'Escape reuses the Menu pause lifecycle and clears held gameplay input');
expect(gameInput.includes('isMenuControlTarget(event.target)') &&
    gameInput.includes('keepFocusInScope(event,') &&
    gameInput.includes('requestAnimationFrame(focusGameMenuControl)') &&
    game.includes("document.getElementById('bgmSlider')?.focus()") &&
    game.includes('closeMenuAfterDialog();') &&
    game.includes("document.querySelector('.game-menu > summary')?.focus();") &&
    game.includes('requestAnimationFrame(focusGameMenuButton);'),
    'Menu keeps focus contained while native buttons and volume ranges retain keyboard behavior');
expect(gameInput.includes('function handleArrowNavigation(event)') &&
    gameInput.includes('function moveMenuFocus(event, controls)') &&
    gameInput.includes('function handleStartScreenArrowNavigation(event)') &&
    gameInput.includes("event.key === 'ArrowDown'") &&
    gameInput.includes("document.getElementById('bgmSlider')") &&
    gameInput.includes("document.getElementById('sfxSlider')"),
    'arrow keys move focus through Menu, BGM controls, and Settings sliders');
expect(gameInput.includes("const isDialogClick = event.target.closest('.dialog-overlay');") &&
    gameInput.includes('!gameMenu.contains(event.target) && !isDialogClick'),
    'dialog close clicks do not trigger the outside-click Menu close rule');
expect(index.includes('aria-label="How to Play content"') &&
    index.includes('aria-label="Legal notice content"') &&
    componentStyles.includes('scrollbar-width: thin') &&
    componentStyles.includes('::-webkit-scrollbar-thumb') &&
    gameInput.includes('function scrollDialogContent(event)') &&
    game.includes("dialog.querySelector('.dialog-content')?.focus()") &&
    game.includes("dialog.querySelector('.legal-content')?.focus()"),
    'scrollable dialogs use styled scrollbars and receive keyboard focus');
expect(game.includes('function focusGameMenuButton()') &&
    gameInput.includes('if (wasMenuOpen) focusGameMenuButton();') &&
    !gameInput.includes('requestAnimationFrame(focusGameMenuButton)') &&
    gameInput.includes('const wasMenuOpen = isGameMenuOpen();'),
    'Escape returns focus to the Menu button after closing a Menu child or the Menu itself');
expect(game.includes('function closeMenuAfterDialog()') &&
    game.includes('if (menu) menu.open = false;') &&
    game.includes('requestAnimationFrame(focusGameMenuButton);') &&
    game.includes('document.activeElement?.blur();') &&
    gameInput.includes('if (isStartScreenVisible) {'),
    'dialog close separates start-screen Menu focus from gameplay focus clearing');
expect(!gameInput.includes('function isStartMenuSummary') &&
    gameInput.includes("event.code === 'Space' && !isMenuControlTarget(event.target)"),
    'Space keeps the native start Menu behavior while gameplay controls remain protected');
expect(gameInput.includes('function getGameOverButtons()') &&
    gameInput.includes('function handleGameOverArrowNavigation(event)') &&
    gameInput.includes("return ['retryLevelBtn', 'restartBtn', 'homeBtn']") &&
    world.includes('focusGameOverButton(canRevive);'),
    'loss screen focuses the visible action and keeps arrow navigation on its native buttons');

class KeyboardTestElement {
    constructor(isControl, tagName = 'BUTTON') {
        this.isControl = isControl;
        this.tagName = tagName;
    }

    closest() {
        return this.isControl ? this : null;
    }

    matches() {
        return arguments[0] === 'button, summary' &&
            (this.tagName === 'BUTTON' || this.tagName === 'SUMMARY');
    }

    getClientRects() {
        return [{}];
    }

    focus() {
        keyboardTestContext.document.activeElement = this;
    }

    click() {
        this.onClick?.();
    }
}

const keyboardTestContext = {
    Element: KeyboardTestElement,
    keyboard: {},
    isStoryVideoPlaying: () => false,
    isMenuCreditsOpen: () => false,
    document: {
        addEventListener() { },
        getElementById() { return null; },
        querySelector(selector) {
            return selector === '.game-menu' ? { open: true } : null;
        },
        querySelectorAll() { return []; }
    },
    window: { addEventListener() { } }
};
vm.runInNewContext(gameInput, keyboardTestContext);

let sliderDefaultPrevented = false;
keyboardTestContext.updateKeyboardState({
    keyCode: 39,
    target: new KeyboardTestElement(true),
    preventDefault() { sliderDefaultPrevented = true; }
}, true);
expect(!keyboardTestContext.keyboard.RIGHT && !sliderDefaultPrevented,
    'range arrow keys keep their native volume behavior and do not move Hero');

let gameDefaultPrevented = false;
keyboardTestContext.updateKeyboardState({
    keyCode: 39,
    target: new KeyboardTestElement(false),
    preventDefault() { gameDefaultPrevented = true; }
}, true);
expect(!keyboardTestContext.keyboard.RIGHT && gameDefaultPrevented,
    'game movement remains blocked while the Menu is open');

const firstMenuButton = new KeyboardTestElement(true);
const lastMenuButton = new KeyboardTestElement(true);
const bgmMenuButton = new KeyboardTestElement(true, 'SUMMARY');
const gameMenuButton = new KeyboardTestElement(true, 'SUMMARY');
const startButton = new KeyboardTestElement(true);
const menuCreditsBackButton = new KeyboardTestElement(true);
const bgmSlider = new KeyboardTestElement(true, 'INPUT');
const sfxSlider = new KeyboardTestElement(true, 'INPUT');
const bgmTrackOne = new KeyboardTestElement(true);
const bgmTrackTwo = new KeyboardTestElement(true);
let selectedBgmTrack = null;
let settingsOpen = false;
const arrowMenu = {
    open: true,
    querySelectorAll() { return [firstMenuButton, lastMenuButton]; },
    querySelector(selector) { return selector === 'summary' ? gameMenuButton : null; },
    contains(control) {
        return [gameMenuButton, firstMenuButton, lastMenuButton].includes(control);
    }
};
const arrowBgmMenu = {
    open: false,
    querySelector(selector) { return selector === 'summary' ? bgmMenuButton : null; },
    querySelectorAll() { return [bgmMenuButton, bgmTrackOne, bgmTrackTwo]; },
    contains(control) {
        return [bgmMenuButton, bgmTrackOne, bgmTrackTwo].includes(control);
    }
};
bgmMenuButton.onClick = () => { arrowBgmMenu.open = true; };
bgmTrackOne.onClick = () => { selectedBgmTrack = 0; };
bgmTrackTwo.onClick = () => { selectedBgmTrack = 1; };
const arrowSettings = {
    classList: {
        contains: () => !settingsOpen,
        add() { settingsOpen = false; }
    },
    querySelectorAll() { return [bgmSlider, sfxSlider]; },
    contains(control) { return [bgmSlider, sfxSlider].includes(control); }
};
let infoDialogOpen = false;
let dialogScrollDistance = 0;
const infoDialogContent = new KeyboardTestElement(true, 'DIV');
infoDialogContent.clientHeight = 200;
infoDialogContent.scrollBy = (x, y) => { dialogScrollDistance += y; };
const arrowInfoDialog = {
    classList: { contains: () => !infoDialogOpen },
    querySelectorAll() { return [infoDialogContent]; },
    querySelector() {
        return infoDialogContent;
    }
};
keyboardTestContext.document.querySelector = selector =>
    selector === '.game-menu' ? arrowMenu : null;
keyboardTestContext.document.getElementById = id => ({
    settingsDialog: arrowSettings,
    bgmMenu: arrowBgmMenu,
    bgmSlider,
    sfxSlider,
    startBtn: startButton,
    menuCreditsBackBtn: menuCreditsBackButton,
    infoDialog: arrowInfoDialog,
    legalDialog: { classList: { contains: () => true } }
}[id] || null);
keyboardTestContext.document.activeElement = lastMenuButton;
keyboardTestContext.handleArrowNavigation({
    key: 'ArrowDown',
    preventDefault() { },
    stopImmediatePropagation() { }
});
expect(keyboardTestContext.document.activeElement === bgmMenuButton,
    'Menu ArrowDown wraps focus through the visible BGM control');

settingsOpen = true;
keyboardTestContext.isUiNavigationActive = () => true;
keyboardTestContext.document.activeElement = sfxSlider;
keyboardTestContext.handleArrowNavigation({
    key: 'ArrowDown',
    preventDefault() { },
    stopImmediatePropagation() { }
});
expect(keyboardTestContext.document.activeElement === bgmMenuButton,
    'Settings ArrowDown closes Settings and wraps focus through the visible BGM control');
expect(!settingsOpen,
    'keyboard focus never remains inside the hidden Settings dialog');
keyboardTestContext.isUiNavigationActive = () => false;

settingsOpen = false;
infoDialogOpen = true;
keyboardTestContext.document.activeElement = infoDialogContent;
keyboardTestContext.handleArrowNavigation({
    key: 'ArrowDown',
    preventDefault() { },
    stopImmediatePropagation() { }
});
expect(dialogScrollDistance === 140,
    'ArrowDown scrolls visible How to Play text without moving menu focus');
infoDialogOpen = false;

settingsOpen = false;
arrowMenu.open = false;
keyboardTestContext.document.activeElement = startButton;
keyboardTestContext.handleArrowNavigation({
    key: 'ArrowLeft',
    preventDefault() { },
    stopImmediatePropagation() { }
});
expect(keyboardTestContext.document.activeElement === bgmMenuButton,
    'start screen ArrowLeft selects the BGM button without using Tab');
keyboardTestContext.isUiNavigationActive = () => true;
keyboardTestContext.handleUiActivation({
    code: 'Space',
    repeat: false,
    preventDefault() { },
    stopImmediatePropagation() { }
});
expect(arrowBgmMenu.open,
    'Space opens the focused BGM menu without starting the game');
keyboardTestContext.handleArrowNavigation({
    key: 'ArrowDown',
    preventDefault() { },
    stopImmediatePropagation() { }
});
expect(keyboardTestContext.document.activeElement === bgmTrackOne,
    'BGM ArrowDown enters the first soundtrack button while keeping BGM open');
expect(arrowBgmMenu.open,
    'BGM stays open while keyboard focus moves through its tracks');
keyboardTestContext.handleArrowNavigation({
    key: 'ArrowDown',
    preventDefault() { },
    stopImmediatePropagation() { }
});
expect(keyboardTestContext.document.activeElement === bgmTrackTwo,
    'BGM ArrowDown moves through soundtrack buttons');
keyboardTestContext.handleUiActivation({
    code: 'Enter',
    repeat: false,
    preventDefault() { },
    stopImmediatePropagation() { }
});
expect(selectedBgmTrack === 1 && keyboardTestContext.document.activeElement === bgmTrackTwo,
    'Enter selects the focused soundtrack button without losing focus');
keyboardTestContext.moveMenuFocus({
    key: 'ArrowRight',
    preventDefault() { }
}, [bgmTrackTwo, gameMenuButton]);
expect(!arrowBgmMenu.open && keyboardTestContext.document.activeElement === gameMenuButton,
    'moving from a BGM track to Menu closes BGM before focus leaves it');
arrowMenu.open = true;
keyboardTestContext.document.activeElement = firstMenuButton;
keyboardTestContext.moveMenuFocus({
    key: 'ArrowLeft',
    preventDefault() { }
}, [firstMenuButton, bgmMenuButton]);
expect(!arrowMenu.open && keyboardTestContext.document.activeElement === bgmMenuButton,
    'moving from a Menu action to BGM closes Menu before focus leaves it');
arrowBgmMenu.open = true;
keyboardTestContext.document.activeElement = bgmTrackTwo;
keyboardTestContext.requestAnimationFrame = callback => callback();
keyboardTestContext.closeMenuDialog();
expect(!arrowBgmMenu.open && keyboardTestContext.document.activeElement === bgmMenuButton,
    'Escape helper closes BGM and returns focus to its summary');
keyboardTestContext.isUiNavigationActive = () => false;
keyboardTestContext.handleArrowNavigation({
    key: 'ArrowRight',
    preventDefault() { },
    stopImmediatePropagation() { }
});
expect(keyboardTestContext.document.activeElement === gameMenuButton,
    'start screen ArrowRight selects the Menu button without using Tab');
keyboardTestContext.handleArrowNavigation({
    key: 'ArrowDown',
    preventDefault() { },
    stopImmediatePropagation() { }
});
expect(keyboardTestContext.document.activeElement === startButton,
    'start screen ArrowDown selects Start Game without using Tab');
keyboardTestContext.handleArrowNavigation({
    key: 'ArrowUp',
    preventDefault() { },
    stopImmediatePropagation() { }
});
expect(keyboardTestContext.document.activeElement === gameMenuButton,
    'start screen ArrowUp selects the Menu button without using Tab');

let menuCreditsOpen = true;
keyboardTestContext.isMenuCreditsOpen = () => menuCreditsOpen;
arrowMenu.open = false;
keyboardTestContext.document.activeElement = menuCreditsBackButton;
keyboardTestContext.handleArrowNavigation({
    key: 'ArrowLeft',
    preventDefault() { },
    stopImmediatePropagation() { }
});
expect(keyboardTestContext.document.activeElement === bgmMenuButton,
    'Menu Credits ArrowLeft selects BGM without leaving the game');
keyboardTestContext.handleArrowNavigation({
    key: 'ArrowDown',
    preventDefault() { },
    stopImmediatePropagation() { }
});
expect(keyboardTestContext.document.activeElement === menuCreditsBackButton,
    'Menu Credits ArrowDown selects Back to Menu');
let creditsTabPrevented = false;
keyboardTestContext.handleMenuFocus({
    key: 'Tab',
    shiftKey: false,
    preventDefault() { creditsTabPrevented = true; }
});
expect(creditsTabPrevented && keyboardTestContext.document.activeElement === bgmMenuButton,
    'Menu Credits Tab cycles between Back to Menu and BGM');

keyboardTestContext.requestAnimationFrame = callback => callback();
keyboardTestContext.focusGameMenuButton = () => gameMenuButton.focus();
keyboardTestContext.closeSettingsDialog = () => {
    settingsOpen = false;
    keyboardTestContext.focusGameMenuButton();
};
keyboardTestContext.closeInfoDialog = () => { };
keyboardTestContext.closeLegalNotice = () => { };
menuCreditsOpen = false;
keyboardTestContext.isPaused = true;
settingsOpen = true;
arrowMenu.open = true;
keyboardTestContext.document.activeElement = sfxSlider;
keyboardTestContext.closeMenuDialog();
expect(keyboardTestContext.document.activeElement === gameMenuButton,
    'Escape from Settings returns focus to the visible Menu button');
expect(gameFlow.includes('playStoryVideo(1, () => showVillage())'),
    'start game opens story chapter 1 before level 1');
expect(storyVideos.includes('videos/story-0${videoNumber}.mp4'),
    'story player constructs the requested chapter path');
expect(extraLife.includes('playStoryVideo(getStoryChapterAfterLevel(FINAL_LEVEL), () => {') &&
    extraLife.includes('if (canEarnSombrero(FINAL_LEVEL) && finishedWorld.character.energy === 100) {') &&
    extraLife.includes('extraLives++;') &&
    extraLife.includes('return levelNumber % 2 === 0 ? levelNumber / 2 + 1 : null;'),
    'the final level silently awards its perfect-health extraLife; even levels play chapters 2-6');
expect(extraLifeEnding.includes('startFinalEnding(finishedWorld)') &&
    extraLifeEnding.includes('playBgm(audioHub.bgmWin, true)') &&
    extraLifeEnding.includes('showEndScreen(true)'),
    'victory starts final rewards with the existing win music before credits');
expect(extraLifeEnding.includes("if (count >= 7) return { type: 'video', src: 'videos/golden-extra-life.mp4' };") &&
    extraLifeEnding.includes("if (count >= 6) return { type: 'image', src: 'img/ending/sombrero-2nd.webp'") &&
    extraLifeEnding.includes("if (count >= 5) return { type: 'image', src: 'img/ending/sombrero-3rd.webp'") &&
    !extraLifeEnding.includes('golden-coins.mp4') && !extraLifeEnding.includes('getCoinEndingReward') &&
    !extraLifeEnding.includes('2nd-hat-award.webp') && !extraLifeEnding.includes('3rd-hat-award.webp') &&
    !extraLifeEnding.includes('2nd-coin-award.webp') && !extraLifeEnding.includes('3rd-coin-award.webp') &&
    !extraLifeEnding.includes("{ type: 'image', src: 'img/You won, you lost/You win B.webp'"),
    'final ending selects only the two highest reward videos with no clear or lower-tier cards');
expect(world.includes('showEndScreen(isVictory = false)') &&
    world.includes('playEndVideo();') && world.includes('stopEndVideo();'),
    'result screen starts and stops the credits video by outcome');
expect(gameFlow.includes('stopStartVideo();') && gameFlow.includes('playStartVideo();') &&
    gameFlow.includes('stopEndVideo();'),
    'screen changes stop the previous video before the next state');
expect(game.includes("location.hostname === '127.0.0.1'") &&
    game.includes(".get('preview') === 'ending'"),
    'ending preview is restricted to local development hosts');

function classList() {
    return {
        values: new Set(['d-none']),
        add(value) { this.values.add(value); },
        remove(value) { this.values.delete(value); },
        toggle(value, force) {
            if (force) this.add(value);
            else this.remove(value);
        },
        contains(value) { return this.values.has(value); }
    };
}

const elements = {
    endScreenImg: { classList: classList() },
    lossBanner: { classList: classList() },
    restartScreen: { classList: classList() },
    endCredits: { classList: classList() },
    retryLevelBtn: { classList: classList() }
};
let endVideoStarts = 0;
let endVideoStops = 0;
const context = {
    document: { getElementById: id => elements[id] || null },
    stopAllIntervals() {},
    playEndVideo() { endVideoStarts++; },
    stopEndVideo() { endVideoStops++; },
    extraLives: 0,
    world: null
};

vm.createContext(context);
vm.runInContext(`${world}; globalThis.TestWorld = World;`, context);
const resultWorld = Object.create(context.TestWorld.prototype);
resultWorld.character = { isDead: () => false };
context.world = resultWorld;
resultWorld.showEndScreen(true);
expect(endVideoStarts === 1 && !elements.endCredits.classList.contains('d-none') &&
    elements.endScreenImg.classList.contains('d-none'),
    'victory result reveals credits and starts the ending video');
resultWorld.showEndScreen(false);
expect(endVideoStops === 1 && elements.endCredits.classList.contains('d-none') &&
    !elements.lossBanner.classList.contains('d-none') && elements.endScreenImg.classList.contains('d-none'),
    'non-victory result stops the ending video and shows the Game Over banner');

const rewardScreen = { classList: classList() };
let continuedLevel = null;
const extraLifeContext = {
    document: {
        getElementById: id => id === 'extraLifeRewardScreen' ? rewardScreen : null,
        addEventListener() {}
    },
    startLevel(levelNumber) { continuedLevel = levelNumber; }
};
vm.createContext(extraLifeContext);
vm.runInContext(extraLife, extraLifeContext);
vm.runInContext('rewardNextLevel = 3; continueAfterExtraLife();', extraLifeContext);
expect(rewardScreen.classList.contains('d-none') && continuedLevel === 3,
    'extraLife continue hides the reward and starts the stored next level');

class TestAudio {
    constructor(src) {
        this.src = src;
        this.paused = true;
        this.currentTime = 0;
        this.loop = false;
        this.volume = 1;
        this.muted = false;
    }

    play() {
        this.paused = false;
        return Promise.resolve();
    }

    pause() {
        this.paused = true;
    }
}

function createMenuCreditElement() {
    return {
        classList: classList(),
        paused: true,
        currentTime: 0,
        focus() { this.focused = true; },
        play() { this.paused = false; return Promise.resolve(); },
        pause() { this.paused = true; }
    };
}

const menuCreditElements = {
    startScreen: createMenuCreditElement(),
    restartScreen: createMenuCreditElement(),
    endCredits: createMenuCreditElement(),
    endScreenImg: createMenuCreditElement(),
    menuCreditsBackBtn: createMenuCreditElement(),
    pauseScreen: createMenuCreditElement(),
    startVideo: createMenuCreditElement(),
    endVideo: createMenuCreditElement(),
    creditsBtn: createMenuCreditElement(),
    pauseBtn: createMenuCreditElement(),
    bgmMenu: createMenuCreditElement(),
    startBtn: createMenuCreditElement()
};
menuCreditElements.startScreen.classList.remove('d-none');

const menuCreditMenu = { open: true };
const menuCreditContext = {
    Audio: TestAudio,
    Keyboard: class { },
    document: {
        getElementById: id => menuCreditElements[id] || null,
        querySelector: selector => selector === '.game-menu' ? menuCreditMenu : null
    },
    window: { addEventListener() { }, removeEventListener() { }, clearInterval() { } },
    localStorage: { getItem() { return null; }, setItem() { } },
    requestAnimationFrame(callback) { callback(); },
    isStoryVideoPlaying() { return false; },
    closeInactiveDialogs() { },
    playlistActive: false,
    playlistRepeat: 'track',
    setGameMenuOpen(isOpen) { menuCreditMenu.open = isOpen; }
};
vm.createContext(menuCreditContext);
vm.runInContext(`${game}
${gameAudio}
${gameFlow}
globalThis.menuCreditApi = {
    open: openMenuCredits,
    close: closeMenuCredits,
    getCurrent: () => currentBgm,
    getAudioHub: () => audioHub,
    setGameOrigin: () => {
        document.getElementById('startScreen').classList.add('d-none');
        world = { gameEnded: false };
        isPaused = true;
        currentBgm = audioHub.bgmGame;
    },
    isPaused: () => isPaused
};`, menuCreditContext);

menuCreditContext.menuCreditApi.open();
expect(menuCreditContext.menuCreditApi.getCurrent() === menuCreditContext.menuCreditApi.getAudioHub().bgmLost &&
    !menuCreditElements.restartScreen.classList.contains('d-none') &&
    !menuCreditElements.endCredits.classList.contains('d-none'),
    'start Menu credits starts BGM04 and reuses the ending credits screen');
menuCreditContext.menuCreditApi.close();
expect(menuCreditContext.menuCreditApi.getCurrent() === menuCreditContext.menuCreditApi.getAudioHub().bgmMenu &&
    !menuCreditMenu.open && !menuCreditElements.bgmMenu.open && menuCreditElements.startBtn.focused,
    'closing start Menu credits restores BGM01, closes the menus and focuses Start Game');

menuCreditContext.menuCreditApi.setGameOrigin();
menuCreditContext.menuCreditApi.open();
menuCreditContext.menuCreditApi.close();
expect(menuCreditContext.menuCreditApi.getCurrent() === menuCreditContext.menuCreditApi.getAudioHub().bgmGame &&
    menuCreditContext.menuCreditApi.isPaused(),
    'closing gameplay Menu credits selects BGM02 while retaining the existing pause state');
