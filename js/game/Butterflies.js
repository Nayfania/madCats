import Game from '../gameScene.js';
import Player from "../player.js";

export default class Butterflies {
    static duration = 30000; // мс действия одной бабочки

    // множители характеристик Player, пока действует бабочка
    static effects = {
        butterfly_green: {exp: 1.5},
        butterfly_gold: {damage: 1.5},
        butterfly_purple: {fireRate: 2, speed: 1.5},
    };

    remaining = {}; // сколько мс осталось у каждого активного эффекта
    icons = {};

    constructor(scene) {
        this.scene = scene;
        this.create();
    }

    create() {
        Object.keys(Butterflies.effects).forEach(type => this.icons[type] = this.createIcon(type));
        this.applyEffects(); // новая игра начинается без эффектов
    }

    createIcon(type) {
        const background = this.scene.add.rectangle(0, 0, 120, 60, 0x4e342e);
        const image = this.scene.add.image(-28, 0, type);
        const timer = this.scene.add.text(28, 0, '', {fontSize: '28px', fill: '#ffffff'}).setOrigin(0.5);
        const container = this.scene.add.container(0, 0, [background, image, timer])
            .setScrollFactor(0)
            .setDepth(100)
            .setVisible(false);

        return {container, timer};
    }

    pickUp(type) {
        // повторная бабочка того же типа только перезапускает отсчёт
        this.remaining[type] = Butterflies.duration;
        this.applyEffects();
        this.updateIcons();
    }

    // вызывается из update сцены, поэтому в меню (по Esc) время не идёт
    update(delta) {
        Object.keys(this.remaining).forEach(type => {
            this.remaining[type] -= delta;
            if (this.remaining[type] <= 0) {
                delete this.remaining[type];
                this.applyEffects();
            }
        });
        this.updateIcons();
    }

    applyEffects() {
        const boost = {exp: 1, damage: 1, fireRate: 1, speed: 1};
        Object.keys(this.remaining).forEach(type => Object.assign(boost, Butterflies.effects[type]));
        Player.boost = boost;
    }

    updateIcons() {
        let y = 200;
        Object.entries(this.icons).forEach(([type, {container, timer}]) => {
            const active = type in this.remaining;
            container.setVisible(active);
            if (active) {
                container.setPosition(this.scene.scale.width - 80, y);
                timer.setText(Math.ceil(this.remaining[type] / 1000));
                y += 70;
            }
        });
    }

    spawn() {
        const x = Phaser.Math.Between(50, Game.battleGround.width - 50);
        const y = Phaser.Math.Between(50, Game.battleGround.height - 50);
        const type = Phaser.Math.RND.pick(Object.keys(Butterflies.effects));

        const butterfly = this.scene.physics.add.image(x, y, type);
        const butterflyPickUp = this.scene.physics.add.overlap(butterfly, this.scene.player.get(), () => {
            butterfly.destroy();
            butterflyPickUp.destroy();
            this.pickUp(type);
        });
    }
}
