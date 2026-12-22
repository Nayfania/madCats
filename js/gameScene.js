import Background from './background.js';
import Spawn from './spawn.js';
import Enemy from './enemy.js';
import Crit from './achieves/crit.js';
import KnockBack from './achieves/knockBack.js';
import Regeneration from './achieves/regeneration.js';
import Bullet from './bullet.js';
import Reborn from './achieves/reborn.js';
import Butterflies from './game/Butterflies.js';
import Heart from './heart.js';
import Player from "./player.js";

export default class Game extends Phaser.Scene {
    player;
    enemies;
    timeline;
    heart;
    invulnerableUntil = 0;
    static waveDelay = 10000; // мс между пачками врагов и перед первой волной
    static invulnerabilityTime = 1000; // мс без повторного урона после столкновения
    static battleGround = {width: 1280 * 2, height: 1024 * 2};

    constructor() {
        super({
            key: 'GameScene'
        });
    }

    preload() {
        this.load.scenePlugin('rexuiplugin', '/dist/rexuiplugin.js', 'rexUI', 'rexUI');

        this.load.spritesheet('player', 'img/cat.png', {frameWidth: 117, frameHeight: 147});
        this.load.spritesheet('player2', 'img/cat2.png', {frameWidth: 117, frameHeight: 147});
        this.load.spritesheet('player_run', 'img/cat_run.png', {frameWidth: 117, frameHeight: 147});
        this.load.spritesheet('player_run2', 'img/cat_run2.png', {frameWidth: 117, frameHeight: 147});
        // this.load.spritesheet('satiety', 'img/satiety.png', {frameWidth: 201, frameHeight: 218});

        this.load.image('bg', 'img/background.jpeg');
        this.load.image('rat', 'img/rat.png');
        this.load.image('rat2', 'img/rat2.png');
        this.load.image('rat3', 'img/rat3.png');
        this.load.image('rat4', 'img/rat4.png');
        this.load.image('rat5', 'img/rat5.png');
        this.load.image('boss', 'img/boss.png');
        this.load.image('bullet', 'img/arrow.png');
        this.load.image('heart', 'img/heart.png');
        this.load.image('lvlup', 'img/lvlup.png');
        this.load.image('soul', 'img/soul.png');
        this.load.image('coin', 'img/coin.png');
        this.load.image('fish', 'img/fish.png');
        this.load.image('butterfly_green', 'img/butterfly_green.png');
        this.load.image('butterfly_gold', 'img/butterfly_gold.png');
        this.load.image('butterfly_purple', 'img/butterfly_purple.png');
    }

    init() {
        console.log('init');
    }

    create() {

        //  Set the camera and physics bounds to be the size of 4x4 bg images
        this.cameras.main.setBounds(0, 0, Game.battleGround.width, Game.battleGround.height);
        this.physics.world.setBounds(0, 0, Game.battleGround.width, Game.battleGround.height);

        new Background(this.scene);

        this.addHeart();

        this.player = new Player(this.scene, this.heart);
        this.player.create();

        this.cameras.main.setSize(this.scale.width, this.scale.height);
        this.cameras.main.startFollow(this.player.get(), true, 0.05, 0.05);
        // this.cameras.main.postFX.addVignette(0.5, 0.5, 0.7, 0.3);

        this.bullets = this.physics.add.group({classType: Bullet, maxSize: 100, runChildUpdate: true});

        this.timeline = this.add.timeline();
        this.timeline.play();

        this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC).on('down', function (event) {
            game.scene.switch('GameScene', 'MenuScene');
        });

        this.events.on('sleep', () => {
            console.log('GameScene slept');
        });

        this.events.on('wake', (system, data) => {
            console.log('GameScene wake');
            if (data === 'VillageScene') {
                this.scene.restart();
                Player.reset();
            }
            this.scene.resume();
            this.physics.resume();
            this.heart.update();
        });

        this.player.exp();
        this.createBlood();

        this.spawn = new Spawn(this.scene, this.player);
        // группа врагов одна на всю игру, поэтому столкновения подключаются один раз
        this.enemies = this.spawn.enemies;
        this.physics.add.overlap(this.player.get(), this.enemies, this.damagePlayerByEnemy, null, this);
        this.physics.add.overlap(this.bullets, this.enemies, this.damageEnemy, null, this);
        this.spawn.enemiesCount();

        // первые враги появляются на первом тике таймера, через waveDelay после оповещения
        this.announceWave();
        this.timer = this.time.addEvent({
            delay: Game.waveDelay,
            callbackScope: this,
            loop: true,
            callback: function () {

                if (!this.spawn.hasNext()) {
                    return;
                }

                const wave = this.spawn.spawnNumber;
                this.spawn.next();

                // текущая волна закончилась: предупреждаем о следующей за waveDelay до неё
                if (this.spawn.spawnNumber !== wave && this.spawn.hasNext()) {
                    this.announceWave();
                }
            }
        });

        this.killed = this.add.text(16, 300, 'Killed: ' + Player.killed, {fontSize: '32px', fill: '#e0e0e0'});
        this.killed.setScrollFactor(0, 0);
        this.killed.setDepth(100);
        this.killed.setShadow(2, 2);

        this.spawnButterFlies();
    }

    addHeart() {
        this.heart = new Heart(this);
        this.heart.addHeart();
    }

    createBlood() {
        // капля рисуется кодом, отдельная картинка не нужна
        if (!this.textures.exists('blood')) {
            const drop = this.make.graphics({add: false});
            drop.fillStyle(0xffffff).fillCircle(5, 5, 5);
            drop.generateTexture('blood', 10, 10);
            drop.destroy();
        }

        this.blood = this.add.particles(0, 0, 'blood', {
            tint: [0xd10000, 0x9b0000, 0xff1a1a],
            speed: {min: 60, max: 260},
            angle: {min: 0, max: 360},
            scale: {start: 1, end: 0.2},
            alpha: {start: 1, end: 0},
            lifespan: {min: 200, max: 450},
            gravityY: 400,
            emitting: false
        }).setDepth(50); // выше врагов, ниже интерфейса
    }

    announceWave() {
        const text = this.add.text(this.scale.width / 2, this.scale.height / 3, 'Wave ' + (this.spawn.spawnNumber + 1), {
            fontSize: '72px',
            fill: '#ffffff',
            stroke: '#000000',
            strokeThickness: 8
        }).setOrigin(0.5).setScrollFactor(0).setDepth(100).setAlpha(0);

        this.tweens.add({
            targets: text,
            alpha: 1,
            duration: 300,
            hold: 2000,
            yoyo: true,
            onComplete: () => text.destroy()
        });
    }

    spawnButterFlies() {
        this.butterflies = new Butterflies(this);
        this.time.addEvent({
            delay: 30000,
            callbackScope: this,
            loop: true,
            callback: function () {
                this.butterflies.spawn();
            }
        });
    }

    update(time, delta) {
        this.butterflies.update(delta);
        this.player.update(time, delta);
        this.player.get().setVelocity(0);

        this.player.playerMovement();

        this.enemies.children.each(function (enemy) {
            if (this.spawn.movable) {
                this.physics.moveTo(enemy, this.player.get().x, this.player.get().y, Spawn.speed);
            }
            enemy.bar.x = enemy.x;
            enemy.bar.y = enemy.y;
        }, this);

        if (this.enemies.getTotalUsed() === 0 && !this.spawn.hasNext()) {
            this.win();
        }
        // console.log('this.enemies: ' + this.enemies.getTotalUsed());
        // console.log('time: ' + time + ' delta: ' + delta);
        // console.log('timeInSeconds: ' + this.timeInSeconds);
    }

    damagePlayerByEnemy(player, enemy) {
        if (this.time.now < this.invulnerableUntil) {
            return;
        }
        this.invulnerableUntil = this.time.now + Game.invulnerabilityTime;

        this.enemies.children.each(function (enemy) {
            let x = enemy.x <= this.player.get().x ? enemy.x - 10 : enemy.x + 10;
            let y = enemy.y <= this.player.get().y ? enemy.y - 10 : enemy.y + 10;

            this.physics.moveTo(enemy, x, y, Spawn.speed * 5);
        }, this);
        this.time.addEvent({
            delay: 200, callback: function (scene) {
                scene.spawn.movable = true;
            }, args: [this]
        });

        this.spawn.movable = false;

        if (!this.player.isEvaded()) {
            this.damagePlayer(enemy.damage);
        }

        // console.log('damagePlayer');
    }

    damagePlayer(damage) {
        this.player.takeDamage(damage);

        if (Player.currentHealth <= 0) {
            this.gameOver();
        }

        this.cameras.main.shake(50, 0.005, true);
    }

    damageEnemy(bullet, enemy) {
        console.log('damageEnemy');

        if (bullet.hit) {
            return;
        }

        if (Player.knockBackChance > 0 && (Math.random() * 100) <= Player.knockBackChance) {
            enemy.x = enemy.x <= this.player.get().x ? enemy.x - 100 : enemy.x + 100;
            enemy.y = enemy.y <= this.player.get().y ? enemy.y - 100 : enemy.y + 100;
        }

        // брызги в точке попадания пули
        this.blood.explode(14, bullet.x, bullet.y);

        (new Enemy(this.scene.scene, enemy)).takeDamage();

        this.player.damageEnemy(enemy);

        enemy.bar.update();
        if (enemy.health <= 0) {

            this.enemies.remove(enemy);

            enemy.animateDie();
            enemy.disableBody(true, true);

            this.spawn.enemiesCount();
            this.player.addExp(enemy.experience);
            Reborn.update(this);
            Player.killed++;
            this.killed.text = 'Killed: ' + Player.killed;
            // console.log('experience: ' + this.player.get().experience);

            if ((Math.random() * 100) <= 2) {
                const coin = this.physics.add.image(enemy.x, enemy.y, 'coin');
                const coinPickUp = this.physics.add.overlap(coin, this.player.get(), function (coin, player) {
                    console.log('pick up Coin');
                    Player.coins++;
                    coin.destroy();
                    coinPickUp.active = false;
                }, null, this);
            }
        }
        bullet.hit = true;

        Crit.update(this);

        // console.log('enemy health: ' + enemy.health);
        // console.log('bullet.damage: ' + bullet.damage);
        // console.log('Player.damage: ' + Player.damage());
    }

    gameOver() {
        this.physics.pause();

        var gameOver = this.add.text(this.player.get().x - 500, this.player.get().y - 100, 'YOU DIED', {
            fontSize: '210px',
            fill: '#cb1414'
        });
        gameOver.setShadow(3, 3);

        this.timeline.add({
            in: 1000, run: () => {
                game.scene.switch('GameScene', 'VillageScene');
            }
        });

        console.log('gameOver');
    }

    win() {
        this.physics.pause();
        game.scene.pause('GameScene');

        var win = this.add.text(this.player.get().x - 500, this.player.get().y - 100, 'YOU WIN', {
            fontSize: '210px',
            fill: '#37ef0d'
        });
        win.setShadow(3, 3);
        console.log('win');
    }
}