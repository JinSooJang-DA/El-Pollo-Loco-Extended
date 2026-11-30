/**
 * Food bag HUD: one icon button per food the player carries.
 * Tap (phone) or click (desktop) an icon to eat it; keys 1, 2 and 3 still work.
 */
const FOOD_BAR_ORDER = ['taco', 'huevos', 'enchilada'];
let foodBarSignature = '';

/**
 * Returns whether the food bag should be visible right now.
 * @returns {boolean} True while a level is being played.
 */
function isFoodBarActive() {
    if (typeof world === 'undefined' || !world || world.gameEnded || world.stopDrawing) return false;
    let startScreen = document.getElementById('startScreen');
    if (startScreen && !startScreen.classList.contains('d-none')) return false;
    if (typeof isGameplayFlowOverlayVisible === 'function' && isGameplayFlowOverlayVisible()) return false;
    if (typeof isGameResultVisible === 'function' && isGameResultVisible()) return false;
    return true;
}

/**
 * Builds a short key that changes whenever the bar must be redrawn.
 * @returns {string} The current bar state.
 */
function getFoodBarSignature() {
    if (!isFoodBarActive()) return 'hidden';
    let full = world.character.energy >= 100 || world.character.isDead();
    let counts = FOOD_BAR_ORDER.map(id => playerProgress.food[id] || 0).join(',');
    return counts + (full ? '|full' : '') + (isPaused ? '|paused' : '');
}

/**
 * Redraws the bar only when something changed.
 */
function syncFoodBar() {
    let bar = document.getElementById('foodBar');
    if (!bar) return;
    let signature = getFoodBarSignature();
    if (signature === foodBarSignature) return;
    foodBarSignature = signature;
    renderFoodBar(bar, signature);
}

/**
 * Fills the bar with one button per carried food.
 * @param {HTMLElement} bar The bar element.
 * @param {string} signature The current state.
 */
function renderFoodBar(bar, signature) {
    let owned = signature === 'hidden' ? [] : FOOD_BAR_ORDER.filter(id => playerProgress.food[id] > 0);
    bar.classList.toggle('d-none', owned.length === 0);
    bar.classList.toggle('is-full', signature.includes('|full'));
    bar.replaceChildren(...owned.map(createFoodBarButton));
}

/**
 * Creates the button of one food.
 * @param {string} id Food id.
 * @returns {HTMLButtonElement} The button.
 */
function createFoodBarButton(id) {
    let food = FOODS[id];
    let button = document.createElement('button');
    button.type = 'button';
    button.className = 'food-bar-btn';
    button.tabIndex = -1;
    button.setAttribute('aria-label', 'Eat ' + food.name + ' (key ' + food.key + ')');
    button.title = 'Eat ' + food.name + ' · key ' + food.key;
    let icon = document.createElement('img');
    icon.src = 'img/shop/' + id + '.webp';
    icon.alt = '';
    icon.draggable = false;
    let count = document.createElement('span');
    count.className = 'food-bar-count';
    count.textContent = '×' + playerProgress.food[id];
    let key = document.createElement('span');
    key.className = 'food-bar-key';
    key.textContent = food.key;
    button.append(icon, count, key);
    button.addEventListener('pointerdown', event => eatFromFoodBar(event, id));
    button.addEventListener('click', event => event.preventDefault());
    return button;
}

/**
 * Eats a food when its icon is tapped or clicked.
 * @param {PointerEvent} event The pointer event.
 * @param {string} id Food id.
 */
function eatFromFoodBar(event, id) {
    event.preventDefault();
    event.stopPropagation();
    if (!isFoodBarActive() || isPaused) return;
    world.eatFood(id);
    syncFoodBar();
}

let foodBarLastSync = 0;

/**
 * Keeps the bar in sync. Uses animation frames because the game clears all intervals between levels.
 * @param {number} time Current frame time.
 */
function foodBarLoop(time) {
    if (time - foodBarLastSync > 150) {
        foodBarLastSync = time;
        syncFoodBar();
    }
    requestAnimationFrame(foodBarLoop);
}

requestAnimationFrame(foodBarLoop);
