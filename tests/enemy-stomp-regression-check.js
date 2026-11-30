const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const combat = fs.readFileSync(
    path.join(root, 'classes/world-combat.class.js'),
    'utf8'
);

function expect(condition, message) {
    if (!condition) throw new Error(message);
    console.log(`PASS ${message}`);
}

let now = 1000;

class World { }
class Enemy { }
class SmallEnemy { }
class Endboss { }

const context = {
    World,
    Enemy,
    SmallEnemy,
    Endboss,
    Date: { now: () => now },
    audioHub: {},
    playSound() { },
    playSpatialSound() { },
    playRandomHeroHurtVoice() { },
    hasReviveProtection(character) {
        return now < (character.reviveProtectionUntil || 0);
    },
    setTimeout() { },
    world: null
};

vm.createContext(context);
vm.runInContext(combat, context);

function createEnemy() {
    const enemy = new Enemy();
    Object.assign(enemy, {
        x: 100,
        y: 370,
        width: 65,
        height: 50,
        offset: { top: 8, bottom: 5, left: 8, right: 8 },
        energy: 5,
        lastStomp: 0,
        stompCooldown: 300,
        isDead: () => false,
        showStompReaction() { },
        die() { this.dead = true; }
    });
    return enemy;
}

function createBoss() {
    const boss = new Endboss();
    Object.assign(boss, {
        x: 100,
        y: 300,
        width: 200,
        height: 200,
        otherDirection: false,
        energy: 100,
        maxEnergy: 100,
        lastHit: now - 3000,
        lastStompBounce: now - 3000,
        hadFirstContact: false,
        isHitOnHead: () => true,
        hit() {
            this.energy -= 10;
            this.lastHit = now;
        }
    });
    return boss;
}

function createWorld() {
    const testWorld = Object.create(context.World.prototype);
    testWorld.character = {
        x: 100,
        y: 125,
        width: 120,
        height: 280,
        offset: { top: 120, bottom: 30, left: 40, right: 30 },
        speedY: -5,
        energy: 100,
        isDead: () => false,
        isHurt: () => false,
        isColliding: () => true,
        lastFallSteps: [{
            from: 375,
            to: 380,
            left: 140,
            right: 190,
            time: now
        }]
    };
    testWorld.collectedCoins = 0;
    testWorld.maxCoins = 4;
    testWorld.statusBar = { setPercentage() { } };
    testWorld.statusBarCoin = { setPercentage() { } };
    testWorld.level = { enemies: [] };
    context.world = testWorld;
    return testWorld;
}

const testWorld = createWorld();
const firstEnemy = createEnemy();
const secondEnemy = createEnemy();

testWorld.handleEnemyContact(firstEnemy);
expect(firstEnemy.energy === 4 && testWorld.character.speedY === 15,
    'a downward top crossing stomps a normal enemy and starts the automatic bounce');

testWorld.handleEnemyContact(secondEnemy);
expect(testWorld.character.energy === 100,
    'an overlapping second enemy cannot damage Hero during the stomp bounce');

testWorld.handleEnemyContact(firstEnemy);
expect(testWorld.character.energy === 100,
    'the just-stomped enemy cannot damage Hero before the bounce clears its hitbox');

now += 201;
testWorld.handleEnemyContact(secondEnemy);
expect(testWorld.character.energy === 60,
    'ordinary side contact still damages Hero after the short bounce-only guard expires');

const sideContactWorld = createWorld();
sideContactWorld.character.lastFallSteps = [];
sideContactWorld.character.speedY = 0;
sideContactWorld.handleEnemyContact(createEnemy());
expect(sideContactWorld.character.energy === 60,
    'a side contact without a prior stomp remains damaging');

expect(typeof testWorld.handleBossContact === 'function' &&
    typeof testWorld.handleNormalEnemyContact === 'function',
    'boss and normal enemy contact handlers are available separately');

now += 3000;
const bossStompWorld = createWorld();
let bossHealthPercentage = null;
bossStompWorld.statusBarEndboss = {
    setPercentage(value) { bossHealthPercentage = value; }
};
bossStompWorld.getBossAttackMode = () => 'stomp';
const stompBoss = createBoss();
bossStompWorld.handleEnemyContact(stompBoss);
expect(stompBoss.energy === 80 && bossStompWorld.character.speedY === 15 &&
    bossHealthPercentage === 80,
    'a boss head stomp keeps the 20-damage and bounce behavior');

now += 3000;
const bossSideWorld = createWorld();
bossSideWorld.character.speedY = 0;
bossSideWorld.statusBarEndboss = { setPercentage() { } };
bossSideWorld.getBossAttackMode = () => 'stomp';
bossSideWorld.handleEnemyContact(createBoss());
expect(bossSideWorld.character.energy === 60,
    'boss side contact keeps the existing 40-damage behavior');

now += 3000;
const bottleWorld = createWorld();
bottleWorld.statusBarEndboss = { setPercentage() { } };
bottleWorld.getBossAttackMode = () => 'bottle';
const bottleBoss = createBoss();
bottleWorld.handleBottleImpact({}, bottleBoss);
expect(bottleBoss.hadFirstContact && bottleBoss.energy === 90,
    'the bottle-mode boss still takes one valid bottle hit');

const protectedWorld = createWorld();
protectedWorld.character.reviveProtectionUntil = now + 5000;
protectedWorld.handleEnemyContact(createEnemy());
expect(protectedWorld.character.energy === 100,
    'revive protection still prevents enemy contact damage');
