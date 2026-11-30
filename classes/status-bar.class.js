/**
 * Draws one rounded HUD bar with a round portrait badge on its left end.
 * The bar is drawn in code, so no image files are needed for the bar itself.
 * @param {CanvasRenderingContext2D} ctx Canvas rendering context.
 * @param {Object} bar The bar settings and current state.
 */
function drawHudBar(ctx, bar) {
    let barX = bar.x + bar.badgeSize * 0.55;
    let barY = bar.y + (bar.badgeSize - bar.barHeight) / 2;
    let barW = bar.width - bar.badgeSize * 0.55;
    let h = bar.barHeight;

    ctx.save();
    drawHudBarFrame(ctx, barX, barY, barW, h);
    drawHudBarFill(ctx, bar, barX + 3, barY + 3, barW - 6, h - 6);
    drawHudBarTicks(ctx, barX + 3, barY + 3, barW - 6, h - 6);
    ctx.restore();
    drawHudBadge(ctx, bar);
}

/**
 * Adds a rounded rectangle path to the context.
 */
function hudRoundRect(ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, h / 2, w / 2));
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}

/**
 * Draws the dark wooden frame and the empty track of a HUD bar.
 */
function drawHudBarFrame(ctx, x, y, w, h) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 2;
    hudRoundRect(ctx, x, y, w, h, h / 2);
    ctx.fillStyle = '#4a2a14';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    hudRoundRect(ctx, x + 3, y + 3, w - 6, h - 6, (h - 6) / 2);
    ctx.fillStyle = '#2a1a10';
    ctx.fill();
    hudRoundRect(ctx, x + 1.5, y + 1.5, w - 3, h - 3, (h - 3) / 2);
    ctx.strokeStyle = 'rgba(255, 226, 160, 0.55)';
    ctx.lineWidth = 1;
    ctx.stroke();
}

/**
 * Draws the trailing damage chip, the colored fill and its glossy highlight.
 */
function drawHudBarFill(ctx, bar, x, y, w, h) {
    let shown = Math.max(0, Math.min(1, bar.shown));
    let trail = Math.max(shown, Math.min(1, bar.trail));
    if (trail > 0) {
        hudRoundRect(ctx, x, y, w * trail, h, h / 2);
        ctx.fillStyle = '#ffe3a3';
        ctx.fill();
    }
    if (shown <= 0) return;
    let colors = bar.getColors(shown);
    let grad = ctx.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, colors[0]);
    grad.addColorStop(1, colors[1]);
    hudRoundRect(ctx, x, y, Math.max(h, w * shown), h, h / 2);
    ctx.fillStyle = grad;
    ctx.fill();
    hudRoundRect(ctx, x + 3, y + 2, Math.max(h - 6, w * shown - 6), h * 0.32, h * 0.16);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.fill();
}

/**
 * Draws faint segment marks every 20 percent.
 */
function drawHudBarTicks(ctx, x, y, w, h) {
    ctx.strokeStyle = 'rgba(42, 26, 16, 0.35)';
    ctx.lineWidth = 1.5;
    for (let i = 1; i < 5; i++) {
        let tx = Math.round(x + w * i / 5) + 0.5;
        ctx.beginPath();
        ctx.moveTo(tx, y + 2);
        ctx.lineTo(tx, y + h - 2);
        ctx.stroke();
    }
}

/**
 * Draws the round portrait badge, shaking it briefly after damage.
 */
function drawHudBadge(ctx, bar) {
    if (!bar.badge || !bar.badge.complete || bar.badge.naturalWidth === 0) return;
    let shake = Date.now() < bar.shakeUntil ? Math.sin(Date.now() / 25) * 2 : 0;
    ctx.drawImage(bar.badge, bar.x + shake, bar.y, bar.badgeSize, bar.badgeSize);
}

/**
 * UI element showing Hero's health percentage.
 * @extends DrawableObject
 */
class StatusBar extends DrawableObject {
    percentage = 100;
    shown = 1;
    trail = 1;
    shakeUntil = 0;
    badgeSize = 46;
    barHeight = 22;
    BADGE_IMAGE = 'img/hud/hero-badge.webp';

    /**
     * Creates Hero's health bar positioned at top-left.
     */
    constructor() {
        super();
        this.badge = new Image();
        this.badge.src = this.BADGE_IMAGE;
        this.x = 16;
        this.y = 12;
        this.width = 200;
        this.height = 46;
        this.setPercentage(100);
    }

    /**
     * Sets health percentage; the bar slides to the new value while drawing.
     * @param {number} percentage - Current health level (0 to 100).
     */
    setPercentage(percentage) {
        let next = Math.max(0, Math.min(100, percentage));
        if (next < this.percentage) this.shakeUntil = Date.now() + 300;
        if (next > this.percentage) this.trail = next / 100;
        this.percentage = next;
    }

    /**
     * Returns the gradient colors for the current fill level.
     * @param {number} value Fill level from 0 to 1.
     * @returns {string[]} Top and bottom gradient colors.
     */
    getColors(value) {
        if (value > 0.5) return ['#8be26a', '#2f9e44'];
        if (value > 0.25) return ['#ffd84d', '#e8a317'];
        return ['#ff7a6b', '#d63a2f'];
    }

    /**
     * Eases the shown value and the damage trail toward the real value.
     */
    updateShownValue() {
        let target = this.percentage / 100;
        this.shown += (target - this.shown) * 0.25;
        if (Math.abs(target - this.shown) < 0.002) this.shown = target;
        if (this.trail > this.shown) this.trail = Math.max(this.shown, this.trail - 0.012);
        else this.trail = this.shown;
    }

    /**
     * Draws the health bar.
     * @param {CanvasRenderingContext2D} ctx - Canvas rendering context.
     */
    draw(ctx) {
        this.updateShownValue();
        drawHudBar(ctx, this);
    }
}
