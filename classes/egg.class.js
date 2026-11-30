/**
 * An egg dropped by a defeated hen. Hero picks it up to pay in the village shop.
 * Drawn in code, so it needs no image file.
 * @extends MovableObject
 */
class Egg extends MovableObject {
    width = 22;
    height = 28;
    vy = -3;
    vx = 0;
    groundY = 428;
    landed = false;
    offset = { top: 0, bottom: 0, left: 0, right: 0 };

    /**
     * Creates an egg that pops up and falls to the ground.
     * @param {number} x Horizontal position.
     * @param {number} y Vertical position.
     * @param {number} [vx=0] Sideways speed while the egg is in the air.
     */
    constructor(x, y, vx = 0) {
        super();
        this.x = x;
        this.y = y;
        this.vx = vx;
    }

    /**
     * Moves the egg along its little pop-up arc.
     */
    update() {
        if (this.landed) return;
        this.x += this.vx;
        this.y += this.vy;
        this.vy += 0.6;
        if (this.y + this.height < this.groundY) return;
        this.y = this.groundY - this.height;
        this.landed = true;
    }

    /**
     * Draws the egg.
     * @param {CanvasRenderingContext2D} ctx Canvas rendering context.
     */
    draw(ctx) {
        if (typeof isPaused === 'undefined' || !isPaused) this.update();
        Egg.drawShape(ctx, this.x + this.width / 2, this.y + this.height / 2, this.width, this.height);
    }

    /**
     * Draws an egg shape; also used for the HUD and village icons.
     * @param {CanvasRenderingContext2D} ctx Canvas rendering context.
     * @param {number} cx Center x.
     * @param {number} cy Center y.
     * @param {number} w Width.
     * @param {number} h Height.
     */
    static drawShape(ctx, cx, cy, w, h) {
        ctx.save();
        let grad = ctx.createRadialGradient(cx - w * 0.2, cy - h * 0.25, 1, cx, cy, h * 0.6);
        grad.addColorStop(0, '#fffdf5');
        grad.addColorStop(1, '#e6cc9c');
        ctx.fillStyle = grad;
        ctx.strokeStyle = '#7a5a30';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(cx, cy, w / 2, h / 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }
}
