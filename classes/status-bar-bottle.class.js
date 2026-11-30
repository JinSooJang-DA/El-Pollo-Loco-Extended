/**
 * Keeps the collected bottle percentage for game logic.
 * The HUD shows bottles as an icon with a counter (see world-render.class.js),
 * so this object has no images of its own.
 * @extends DrawableObject
 */
class StatusBarBottle extends DrawableObject {
    percentage = 0;

    /**
     * Stores the current bottle percentage.
     * @param {number} percentage - Level from 0 to 100.
     */
    setPercentage(percentage) {
        this.percentage = percentage;
    }

    /**
     * Draws nothing; the counter is drawn by the world.
     */
    draw() { }
}
