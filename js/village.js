/**
 * Village screen between levels: treasure map (js/village-map.js), costume shop and food shop.
 */
let villageResetArmed = false;

/**
 * Shows the village screen and refreshes its contents.
 */
function showVillage() {
    if (world) world.stopDrawing = true;
    stopAllIntervals();
    stopSoundEffects();
    if (typeof ensureGameBgm === 'function') ensureGameBgm();
    villageResetArmed = false;
    renderVillage();
    document.getElementById('villageScreen').classList.remove('d-none');
    showVillageMap();
}

/**
 * Hides the village screen.
 */
function hideVillage() {
    document.getElementById('resetConfirmDialog')?.classList.add('d-none');
    document.getElementById('villageScreen')?.classList.add('d-none');
}

/**
 * Starts a level chosen in the village.
 * @param {number} levelNumber The level to play.
 */
function startLevelFromVillage(levelNumber) {
    if (levelNumber > playerProgress.unlocked) return;
    hideVillage();
    startLevel(levelNumber);
}

/**
 * Redraws every part of the village screen.
 */
function renderVillage() {
    document.getElementById('villageCoins').textContent = playerProgress.coins;
    document.getElementById('villageEggs').textContent = playerProgress.eggs;
    renderVillageLevels();
    renderShopAlert();
    renderShopCards('villageCostumes', Object.keys(COSTUMES), createCostumeCard);
    renderShopCards('villageFoods', Object.keys(FOODS), createFoodCard);
}

/**
 * Fills one shop grid with cards.
 * @param {string} boxId The grid element id.
 * @param {string[]} ids The item ids.
 * @param {Function} createCard Builds one card for an id.
 */
function renderShopCards(boxId, ids, createCard) {
    let box = document.getElementById(boxId);
    box.replaceChildren(...ids.map(id => createCard(id)));
}

/**
 * Creates an element with a class and optional text.
 * @param {string} tag Tag name.
 * @param {string} className CSS class.
 * @param {string} [text] Text content.
 * @returns {HTMLElement} The element.
 */
function createVillageElement(tag, className, text) {
    let element = document.createElement(tag);
    element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
}

/**
 * Builds the shared parts of a shop card: big icon, name, pips and two info lines.
 * @param {string} id Item id, also the icon file name.
 * @param {string} title Item name.
 * @param {HTMLElement} pips Level or bag pips.
 * @param {string} desc What the item does.
 * @param {string} sub Second, quieter line.
 * @returns {HTMLElement} The card element.
 */
function createShopCardBase(id, title, pips, desc, sub) {
    let card = createVillageElement('div', 'shop-card');
    let iconWrap = createVillageElement('div', 'shop-icon-wrap');
    let icon = createVillageElement('img', 'shop-icon');
    icon.src = 'img/shop/' + id + '.webp';
    icon.alt = '';
    icon.onerror = () => icon.classList.add('is-missing');
    iconWrap.appendChild(icon);
    let body = createVillageElement('div', 'shop-body');
    body.append(createVillageElement('strong', 'shop-name', title), pips,
        createVillageElement('p', 'shop-desc', desc), createVillageElement('p', 'shop-sub', sub));
    card.append(iconWrap, body);
    return card;
}

/**
 * Builds a row of filled and empty dots, for example costume level or food in the bag.
 * @param {string} label Text before the dots.
 * @param {number} filled Filled dots.
 * @param {number} total All dots.
 * @returns {HTMLElement} The pips row.
 */
function createPips(label, filled, total) {
    let row = createVillageElement('div', 'shop-pips', label);
    row.setAttribute('aria-label', label + ' ' + filled + ' of ' + total);
    for (let i = 0; i < total; i++) {
        row.appendChild(createVillageElement('span', 'shop-pip' + (i < filled ? ' is-on' : '')));
    }
    return row;
}

/**
 * Builds the buy button of a card.
 * @param {Object|null} price The price, or null when sold out.
 * @param {string} soldOutText Text when nothing can be bought.
 * @param {Function} onBuy Called on click.
 * @returns {HTMLButtonElement} The button.
 */
function createBuyButton(price, soldOutText, onBuy) {
    let button = createVillageElement('button', 'shop-buy-btn');
    button.type = 'button';
    if (!price) {
        button.textContent = soldOutText;
        button.disabled = true;
        return button;
    }
    button.append('BUY', ...createPriceParts(price));
    button.setAttribute('aria-label', 'Buy for ' + formatPrice(price));
    button.disabled = !canAfford(price);
    button.onclick = onBuy;
    return button;
}

/**
 * Builds the coin and egg amounts shown on a buy button.
 * @param {{coins:number, eggs:number}} price The price.
 * @returns {HTMLElement[]} One element per currency.
 */
function createPriceParts(price) {
    let parts = [];
    if (price.coins) {
        let coin = createVillageElement('span', 'shop-price');
        let img = createVillageElement('img', '');
        img.src = 'img/coin-full.webp';
        img.alt = '';
        coin.append(img, String(price.coins));
        parts.push(coin);
    }
    if (price.eggs) {
        let egg = createVillageElement('span', 'shop-price');
        egg.append(createVillageElement('i', 'egg-dot'), String(price.eggs));
        parts.push(egg);
    }
    return parts;
}

/**
 * Formats a price as text.
 * @param {{coins:number, eggs:number}} price The price.
 * @returns {string} For example "3 coins + 4 eggs".
 */
function formatPrice(price) {
    let parts = [];
    if (price.coins) parts.push(price.coins + (price.coins === 1 ? ' coin' : ' coins'));
    if (price.eggs) parts.push(price.eggs + (price.eggs === 1 ? ' egg' : ' eggs'));
    return parts.join(' + ');
}

/**
 * Builds the card of one costume.
 * @param {string} id Costume id.
 * @returns {HTMLElement} The card.
 */
function createCostumeCard(id) {
    let costume = COSTUMES[id];
    let tier = playerProgress.upgrades[id] || 0;
    let next = costume.tiers[tier] || null;
    let now = tier ? 'Now: ' + costume.tiers[tier - 1].label : 'Not bought yet';
    let then = next ? 'Next: ' + next.label : 'Fully upgraded';
    let pips = createPips('LEVEL', tier, costume.tiers.length);
    let card = createShopCardBase(id, costume.name, pips, costume.info, now + '\n' + then);
    if (!next) card.classList.add('is-maxed');
    if (isKeyCostumeNeeded(costume, tier)) addKeyItemBadge(card, costume);
    card.appendChild(createBuyButton(next, 'MAX LEVEL', () => buyCostume(id)));
    return card;
}

/**
 * Returns whether a costume is the key item for the next level the player has not cleared.
 * @param {Object} costume Costume data.
 * @param {number} tier Bought tier.
 * @returns {boolean} True while the badge should show.
 */
function isKeyCostumeNeeded(costume, tier) {
    if (!costume.keyFor || tier > 0) return false;
    let nextLevel = 1;
    while (nextLevel < FINAL_LEVEL && playerProgress.cleared.includes(nextLevel)) nextLevel++;
    return costume.keyFor === nextLevel;
}

/**
 * Marks a card as the key item for its level.
 * @param {HTMLElement} card The costume card.
 * @param {Object} costume Costume data.
 */
function addKeyItemBadge(card, costume) {
    card.classList.add('is-key');
    let badge = createVillageElement('div', 'shop-key-badge', '★ KEY ITEM FOR LEVEL ' + costume.keyFor);
    card.prepend(badge);
    if (!costume.keyReason) return;
    let reason = createVillageElement('p', 'shop-key-reason', costume.keyReason);
    card.querySelector('.shop-name').after(reason);
}

/**
 * Builds the card of one food.
 * @param {string} id Food id.
 * @returns {HTMLElement} The card.
 */
function createFoodCard(id) {
    let food = FOODS[id];
    let owned = playerProgress.food[id] || 0;
    let heal = food.heal >= 100 ? 'Restores full health' : 'Restores ' + food.heal + ' health';
    let pips = createPips('IN BAG', owned, MAX_FOOD_PER_KIND);
    let card = createShopCardBase(id, food.name, pips, heal, 'In a level: key ' + food.key + ' or tap its icon');
    let price = owned < MAX_FOOD_PER_KIND ? food : null;
    card.appendChild(createBuyButton(price, 'BAG FULL', () => buyFood(id)));
    return card;
}

/**
 * Buys the next tier of a costume.
 * @param {string} id Costume id.
 */
function buyCostume(id) {
    let tier = playerProgress.upgrades[id] || 0;
    let next = COSTUMES[id].tiers[tier];
    if (!next || !canAfford(next)) return;
    payPrice(next);
    playerProgress.upgrades[id] = tier + 1;
    finishPurchase();
}

/**
 * Buys one food.
 * @param {string} id Food id.
 */
function buyFood(id) {
    let food = FOODS[id];
    if ((playerProgress.food[id] || 0) >= MAX_FOOD_PER_KIND || !canAfford(food)) return;
    payPrice(food);
    playerProgress.food[id] = (playerProgress.food[id] || 0) + 1;
    finishPurchase();
}

/**
 * Saves, plays a sound and refreshes the shop after buying.
 */
function finishPurchase() {
    saveProgress();
    if (typeof playSound === 'function') playSound(audioHub.coinCollect);
    renderVillage();
}

/**
 * Opens the "Are you sure?" confirmation dialog before resetting progress.
 */
function confirmResetProgress() {
    let dialog = document.getElementById('resetConfirmDialog');
    if (!dialog) return executeResetProgress();
    dialog.classList.remove('d-none');
    requestAnimationFrame(() => document.getElementById('resetCancelBtn')?.focus());
}

/**
 * Closes the reset confirmation dialog without resetting.
 */
function closeResetConfirmDialog() {
    document.getElementById('resetConfirmDialog')?.classList.add('d-none');
    document.getElementById('villageResetBtn')?.focus();
}

/**
 * Resets all saved progress after user confirmation.
 */
function executeResetProgress() {
    document.getElementById('resetConfirmDialog')?.classList.add('d-none');
    if (typeof hasGameStarted !== 'undefined') hasGameStarted = false;
    resetProgress();
    resetExtraLifeGame();
    hideVillage();
    backToMainMenu();
}
