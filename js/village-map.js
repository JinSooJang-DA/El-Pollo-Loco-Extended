/**
 * Treasure map in the village: the road through levels 1-10 to the mysterious lady, and the shop.
 */

/** Where each level sits in the 1000 x 560 map drawing: 1-5 left to right, then 6-10 back to the left. */
const MAP_NODES = [
    [100, 150], [290, 122], [480, 160], [680, 126], [880, 152],
    [880, 412], [680, 442], [480, 404], [290, 440], [110, 410]
];

/**
 * Draws one marker per level on the map.
 */
function renderVillageLevels() {
    let box = document.getElementById('villageLevels');
    let next = getNextMapLevel();
    box.replaceChildren(...MAP_NODES.slice(0, FINAL_LEVEL).map((pos, i) => createMapNode(i + 1, pos, next)));
}

/**
 * Returns the first level that is open but not cleared yet: Hero stands there on the map.
 * @returns {number} The level number.
 */
function getNextMapLevel() {
    let next = 1;
    while (next < playerProgress.unlocked && playerProgress.cleared.includes(next)) next++;
    return next;
}

/**
 * Builds the marker of one level.
 * @param {number} n Level number.
 * @param {number[]} position Map position [x, y] in the 1000 x 560 drawing.
 * @param {number} next The level where Hero stands.
 * @returns {HTMLButtonElement} The marker.
 */
function createMapNode(n, [x, y], next) {
    let cleared = playerProgress.cleared.includes(n);
    let locked = n > playerProgress.unlocked;
    let button = createVillageElement('button', 'map-node');
    button.type = 'button';
    button.style.left = (x / 10) + '%';
    button.style.top = (y / 5.6) + '%';
    button.disabled = locked;
    button.classList.toggle('is-cleared', cleared);
    button.classList.toggle('is-next', n === next && !cleared);
    button.classList.toggle('is-final', n === FINAL_LEVEL);
    button.setAttribute('aria-label', 'Level ' + n + (cleared ? ', cleared' : locked ? ', locked' : ''));
    button.append(createVillageElement('small', 'map-node-label', 'LEVEL'),
        createVillageElement('b', 'map-node-number', String(n)));
    if (cleared) button.appendChild(createVillageElement('span', 'map-node-check', '✓'));
    if (n === next) button.appendChild(createMapHero());
    button.onclick = () => startLevelFromVillage(n);
    return button;
}

/**
 * Builds Hero's portrait that stands on the current level.
 * @returns {HTMLImageElement} The portrait.
 */
function createMapHero() {
    let hero = createVillageElement('img', 'map-hero');
    hero.src = 'img/hud/hero-badge.webp';
    hero.alt = '';
    return hero;
}

/**
 * Shows the "KEY ITEM!" bubble on the shop while the next level's key costume is not bought.
 */
function renderShopAlert() {
    let alert = document.getElementById('villageShopAlert');
    if (!alert) return;
    let needed = Object.keys(COSTUMES).some(id => isKeyCostumeNeeded(COSTUMES[id], playerProgress.upgrades[id] || 0));
    alert.classList.toggle('d-none', !needed);
}

/**
 * Shows the map with the level road.
 */
function showVillageMap() {
    setVillageView(false);
    let target = document.querySelector('#villageLevels .map-node.is-next')
        || Array.from(document.querySelectorAll('#villageLevels .map-node:not(:disabled)')).pop()
        || document.getElementById('villageShopBtn');
    target?.focus();
}

/**
 * Returns all enabled map nodes and the shop button with their map coordinates.
 * @returns {{element: HTMLElement, x: number, y: number}[]} Navigable map targets.
 */
function getMapNavigableTargets() {
    let nodes = Array.from(document.querySelectorAll('#villageLevels .map-node'))
        .map((element, index) => ({ element, x: MAP_NODES[index][0], y: MAP_NODES[index][1] }))
        .filter(item => !item.element.disabled);
    let shopBtn = document.getElementById('villageShopBtn');
    if (shopBtn) nodes.push({ element: shopBtn, x: 500, y: 280 });
    return nodes;
}

/**
 * Moves focus freely in 2D across enabled map levels and the shop.
 * @param {KeyboardEvent} event The pressed arrow key.
 * @returns {boolean} Whether map navigation handled the key.
 */
function handleVillageMapArrowNavigation(event) {
    let map = document.getElementById('villageMap');
    let screen = document.getElementById('villageScreen');
    if (!screen || screen.classList.contains('d-none') || !map || map.classList.contains('d-none')) return false;

    let targets = getMapNavigableTargets();
    let current = targets.find(item => item.element === document.activeElement);
    if (!current) return false;

    let next = findBestMapTargetInDirection(current, targets, event.key);
    if (!next) return true;
    event.preventDefault();
    next.element.focus();
    return true;
}

/**
 * Picks the closest enabled map target in the requested arrow direction.
 * @param {{element: HTMLElement, x: number, y: number}} current Focused target.
 * @param {{element: HTMLElement, x: number, y: number}[]} targets All targets.
 * @param {string} key Arrow key name.
 * @returns {{element: HTMLElement, x: number, y: number}|null} Best next target.
 */
function findBestMapTargetInDirection(current, targets, key) {
    let best = null;
    let bestScore = Infinity;
    targets.forEach(candidate => {
        if (candidate.element === current.element) return;
        let dx = candidate.x - current.x;
        let dy = candidate.y - current.y;
        let score = getMapDirectionScore(dx, dy, key);
        if (score < bestScore) {
            bestScore = score;
            best = candidate;
        }
    });
    return best;
}

/**
 * Scores a candidate target for a given arrow direction (lower is better, Infinity if wrong direction).
 * @param {number} dx Horizontal delta.
 * @param {number} dy Vertical delta.
 * @param {string} key Arrow key name.
 * @returns {number} Directional distance score.
 */
function getMapDirectionScore(dx, dy, key) {
    if (key === 'ArrowRight' && dx > 20) return dx + Math.abs(dy) * 1.8;
    if (key === 'ArrowLeft' && dx < -20) return -dx + Math.abs(dy) * 1.8;
    if (key === 'ArrowDown' && dy > 20) return dy + Math.abs(dx) * 1.2;
    if (key === 'ArrowUp' && dy < -20) return -dy + Math.abs(dx) * 1.2;
    return Infinity;
}

/**
 * Opens the shop from the map.
 */
function showVillageShop() {
    setVillageView(true);
    document.getElementById('villageBackBtn')?.focus();
}

/**
 * Switches the village between the map and the shop.
 * @param {boolean} shopOpen True to show the shop.
 */
function setVillageView(shopOpen) {
    let card = document.querySelector('.village-card');
    document.getElementById('villageMap').classList.toggle('d-none', shopOpen);
    document.getElementById('villageShop').classList.toggle('d-none', !shopOpen);
    document.getElementById('villageBackBtn').classList.toggle('d-none', !shopOpen);
    document.getElementById('villageTitle').textContent = shopOpen ? 'SHOP' : 'TREASURE MAP';
    card.classList.toggle('is-map', !shopOpen);
    card.scrollTop = 0;
}
