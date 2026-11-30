# El Pollo Loco Extended

An extended 2D jump-and-run browser game built with vanilla JavaScript and HTML5 Canvas.
An expanded edition of [El Pollo Loco](https://github.com/JinSooJang-DA/el-pollo-loco) featuring redesigned characters, 10 levels on an interactive Treasure Map, a Village Shop with upgradeable costumes and healing food, infinite maraca combat, and story cinematics.

**[▶ Play it live](https://jinsoojang-da.github.io/El-Pollo-Loco-Extended/)**

![Gameplay](docs/screenshots/gameplay.webp)

Created as an extended edition based on the Frontend course project at [Developer Akademie](https://developerakademie.com/), rebuilt with new characters, progression systems, and game mechanics.

## What's New in the Extended Edition

- **10 Levels & Treasure Map** – Progress across 10 stages via an interactive desert Treasure Map, replay unlocked levels, and visit the Village Shop between runs
- **Redesigned Characters & Bosses** – New animated Hero, Hens (with health bars from Level 2+), Baby Chicks, and a redesigned Endboss
- **Coins & Eggs Economy** – Collect Coins in levels and Eggs dropped by defeated hens; wallet, unlocked levels, costumes, and food are saved in `localStorage`
- **Village Shop – Upgradeable Costumes** (2 tiers each, unlocked with Coins & Eggs):
  - **Poncho** – Reduce incoming enemy damage (-25% / -45%)
  - **Maraca Belt** – Shorten maraca throw cooldown (2.2 s / 1.5 s)
  - **Boots** – Increase movement speed (+35% / +80%)
  - **Jumping Beans** – Jump higher (×2 / ×2.6) to stomp big bosses and reach high gold coins
  - **Chili Maracas** – Maracas burst on impact (Small / Big burst)
- **Village Shop – Healing Food** (carry up to 3 each, eat anytime in-game with keys `1`–`3` or by tapping the food HUD):
  - **Taco** (+30 HP) · **Huevos Rancheros** (+60 HP) · **Enchiladas** (+100 HP)
- **Infinite Maracas** – Cooldown-based maraca throwing (`D` or Touch `THROW`) with burst upgrades
- **Level Tip Cards & Story Cinematics** – Pre-level tip cards, 6 story chapters, perfect-health extra-life rewards, ending reward videos, and animated end credits
- **Audio & Accessibility** – Selectable BGM soundtrack, Web Audio API stereo panning, mute state persistence, full keyboard navigation, and mobile landscape touch controls

## Screenshots

| Start screen | Treasure Map (10 Levels) |
|---|---|
| ![Start screen](docs/screenshots/start-screen.webp) | ![Treasure Map](docs/screenshots/treasure-map.webp) |
| **Village Shop** | **Level Tip Card** |
| ![Village Shop](docs/screenshots/shop.webp) | ![Level Tip Card](docs/screenshots/tip-card.webp) |
| **Gameplay & Mobile Touch Controls** | **Boss Fight** |
| ![Gameplay](docs/screenshots/gameplay.webp) | ![Boss Fight](docs/screenshots/boss-fight.webp) |

## Controls

| Key | Action |
|---|---|
| ← → | Move |
| Space | Jump / stomp |
| D | Throw maraca |
| 1 / 2 / 3 | Eat Taco / Huevos Rancheros / Enchiladas |
| Esc | Open / close Menu |
| Arrow keys, Tab | Navigate menus |
| Enter / Space | Select in menus |

On phones and tablets, on-screen touch buttons (`◀`, `▶`, `THROW`, `JUMP`) and the tappable food bag HUD are shown in landscape mode.

## Tech Stack

- HTML5 Canvas, CSS3, vanilla JavaScript (ES6 classes)
- Web Audio API for stereo panning
- `localStorage` for player progress (coins, eggs, unlocked levels, costumes, food) and sound settings
- Documented with [JSDoc](https://jsdoc.app/)
- WebP-optimized game sprites and UI assets

## Project Structure

```
classes/   Game object classes (character, enemies, boss, world, combat, items, status bars, …)
js/        Game flow, village & shop, treasure map, progress store, input, audio, menus, rewards
levels/    10 level definitions and level rule texts
styles/    Stylesheets
img/       WebP sprites, backgrounds, HUD, and shop icons
audio/     BGM tracks and sound effects
videos/    Start, ending, reward, and story chapter videos
fonts/     Custom fonts
docs/      README screenshots
tests/     Node regression checks
```

## Run Locally

Clone the repository and open `index.html` with a local server (e.g. the VS Code Live Server extension).

```bash
git clone https://github.com/JinSooJang-DA/El-Pollo-Loco-Extended.git
```

Run the regression checks with Node.js:

```bash
node tests/ending-flow-check.js
node tests/death-audio-fallback-check.js
node tests/enemy-stomp-regression-check.js
node tests/pause-simulation-check.js
```

## Credits

- Original game tutorial and base concept: Developer Akademie (Junus Ergin)
- Extended game design, progression/shop systems, level expansion, and additional artwork: Jin Soo Jang
