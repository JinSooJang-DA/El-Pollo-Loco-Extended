/**
 * UI element showing boss health percentage.
 * Uses the same code-drawn bar as Hero, with the boss portrait and warm colors.
 * @extends StatusBar
 */
class StatusBarEndboss extends StatusBar {
    BADGE_IMAGE = 'img/hud/boss-badge.webp';

    /**
     * Creates Endboss health bar at the top right, leaving room for the food bag next to Hero's bar.
     */
    constructor() {
        super();
        this.badge.src = this.BADGE_IMAGE;
        this.x = 372;
        this.y = 12;
        this.width = 205;
    }

    /**
     * Returns the boss bar gradient colors.
     * @returns {string[]} Top and bottom gradient colors.
     */
    getColors() {
        return ['#ffa24d', '#d9480f'];
    }
}
