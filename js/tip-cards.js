/**
 * Level tip cards shown before each level, drawn from the game's own art.
 * The rules lines underneath come from levels/rules/levelN.txt.
 */
const TIP_CARDS = {
    1: {
        art: ['img/3_enemies/hen/walk/1.webp'], egg: true,
        title: 'Hens drop eggs!',
        text: 'Grab every coin and egg, then spend them in the village on costumes and food.'
    },
    2: {
        art: ['img/shop/beans.webp'],
        title: 'No beans, no boss stomp!',
        text: 'The boss head is too high now. Chicks start to dash in quick bursts, too.'
    },
    3: {
        art: ['img/3_enemies/hen/walk/3.webp'], flutter: true,
        title: 'Flying hens can’t be hurt!',
        text: 'Hens now flutter up. Wait until one lands, then stomp her or throw a maraca.'
    },
    4: {
        art: ['img/extra-life-big.webp'],
        title: 'Full health = sombrero!',
        text: 'Finish a level without a scratch to win its sombrero: a free extra life. Each level gives one.'
    },
    5: {
        art: ['img/shop/poncho.webp'],
        title: 'Crowds hit hard!',
        text: 'Hens need three stomps now. A Poncho takes the sting out of every hit.'
    },
    6: {
        art: ['img/shop/taco.webp'],
        title: 'Eat on the run!',
        text: 'Tap a food icon or press 1, 2 or 3 to heal in the middle of a fight.'
    },
    7: {
        art: ['img/shop/chili.webp'],
        title: 'Burst the pack!',
        text: 'Chili Maracas burst where they land and hit every hen nearby.'
    },
    8: {
        art: ['img/shop/boots.webp'],
        title: 'A faster rooster!',
        text: 'The boss runs faster now. Boots help you dodge him and get behind him.'
    },
    9: {
        art: ['img/extra-life-big.webp'],
        title: 'Sombrero endings!',
        text: 'Finish with 5, 6 or 7+ sombreros to win The Survivor, The Fearless or the Golden Sombrero.'
    },
    10: {
        art: ['img/4_boss/v2/walk/1.webp'], boss: true,
        title: 'Final battle!',
        text: 'The biggest rooster of all. Only the second Jumping Beans reach his head.'
    }
};

/**
 * Fills the tip card for a level.
 * @param {number} levelNumber The level about to start.
 */
function renderTipCard(levelNumber) {
    let card = document.getElementById('levelTipCard');
    if (!card) return;
    let tip = TIP_CARDS[levelNumber] || TIP_CARDS[1];
    card.className = 'tip-card' + (tip.flutter ? ' is-flutter' : '') + (tip.boss ? ' is-boss' : '');
    card.replaceChildren(createTipHeader(), createTipArt(tip), createTipBody(levelNumber, tip));
}

/**
 * Builds the "TIP!" plate with the hero's portrait.
 * @returns {HTMLElement} The header.
 */
function createTipHeader() {
    let header = createTipElement('div', 'tip-card-header');
    let face = createTipElement('img', 'tip-card-face');
    face.src = 'img/hud/hero-badge.webp';
    face.alt = '';
    header.append(face, createTipElement('span', '', 'TIP!'));
    return header;
}

/**
 * Builds the picture side of the card.
 * @param {Object} tip Tip data.
 * @returns {HTMLElement} The art box.
 */
function createTipArt(tip) {
    let art = createTipElement('div', 'tip-card-art');
    tip.art.forEach(src => {
        let img = createTipElement('img', 'tip-card-img');
        img.src = src;
        img.alt = '';
        art.appendChild(img);
    });
    if (tip.egg) art.appendChild(createTipElement('i', 'egg-dot tip-card-egg'));
    return art;
}

/**
 * Builds the text side of the card.
 * @param {number} levelNumber The level.
 * @param {Object} tip Tip data.
 * @returns {HTMLElement} The text box.
 */
function createTipBody(levelNumber, tip) {
    let body = createTipElement('div', 'tip-card-body');
    body.append(createTipElement('div', 'tip-card-level', 'LEVEL ' + levelNumber),
        createTipElement('h3', 'tip-card-title', tip.title),
        createTipElement('p', 'tip-card-text', tip.text));
    return body;
}

/**
 * Creates an element with a class and optional text.
 * @param {string} tag Tag name.
 * @param {string} className CSS class.
 * @param {string} [text] Text content.
 * @returns {HTMLElement} The element.
 */
function createTipElement(tag, className, text) {
    let element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
}
