/**
 * Represents a floating collectible coin.
 * @extends MovableObject
 */
class Coin extends MovableObject {
    /**
     * Coin heights by how high Hero must jump (Hero's hitbox top is y 270 on the ground).
     * ground: walk through it. low: any jump. beans1: Jumping Beans Lv 1. beans2: Jumping Beans Lv 2.
     * @type {Object<string, number>}
     */
    static HEIGHTS = { ground: 320, low: 185, beans1: 117, beans2: 73 };

    /** Wallet value of a big gold coin. */
    static BIG_VALUE = 3;

    width = 30;
    height = 30;

    offset = {
        top: 5,
        bottom: 5,
        left: 5,
        right: 5
    };

    IMAGES = [
        'img/coin-full.webp',
        'img/coin-side.webp'
    ];

    /**
     * Creates a coin with an animated pulse loop.
     * @param {number} x - Horizontal coordinate.
     * @param {string} tier - Height tier from Coin.HEIGHTS.
     */
    constructor(x, tier = 'low') {
        super().loadImage(this.IMAGES[0]);
        this.loadImages(this.IMAGES);
        this.x = x;
        this.y = Coin.HEIGHTS[tier] ?? Coin.HEIGHTS.low;
        this.isHighCoin = tier === 'beans1' || tier === 'beans2';
        if (this.isHighCoin) this.makeBig();
        this.animate();
    }

    /**
     * Turns this coin into a big gold coin that stays centred on its spot.
     */
    makeBig() {
        this.x -= 6;
        this.y -= 6;
        this.width = 42;
        this.height = 42;
    }

    /**
     * Draws the coin. Big coins glow.
     * @param {CanvasRenderingContext2D} ctx Canvas rendering context.
     */
    draw(ctx) {
        ctx.save();
        if (this.isHighCoin) this.drawGlow(ctx);
        super.draw(ctx);
        ctx.restore();
    }

    /**
     * Draws a soft pulsing glow behind a big coin.
     * @param {CanvasRenderingContext2D} ctx Canvas rendering context.
     */
    drawGlow(ctx) {
        let cx = this.x + this.width / 2;
        let cy = this.y + this.height / 2;
        let r = this.width * (0.85 + 0.1 * Math.sin(Date.now() / 250));
        let glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
        glow.addColorStop(0, 'rgba(255, 230, 120, 0.75)');
        glow.addColorStop(1, 'rgba(255, 200, 60, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
    }

    /**
     * Runs periodic coin frame animation.
     */
    animate() {
        setInterval(() => {
            if (isPaused) return;
            this.playAnimation(this.IMAGES);
        }, 300);
    }
}
