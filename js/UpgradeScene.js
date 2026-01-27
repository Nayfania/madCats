import SkillManager from "./skillManager.js";
import Player from "./player.js";

export default class UpgradeScene extends Phaser.Scene {
    constructor() {
        super({ key: 'UpgradeScene' });
    }

    preload() {
        this.load.scenePlugin('rexuiplugin', '/dist/rexuiplugin.js', 'rexUI', 'rexUI');
        this.plugins.get('rexscripttagloaderplugin').addToScene(this);
    }

    create() {
        const { width, height } = this.scale;

        const skills = SkillManager.getRandomSkills(4);

        this.add.text(width / 2, 80, 'LEVEL UP!', {
            fontSize: '48px',
            fill: '#ffd700',
            stroke: '#000',
            strokeThickness: 6
        }).setOrigin(0.5);

        skills.forEach((skill, index) => {
            const x = (width / 5) * (index + 1);
            const y = height / 2;

            this.createCard(x, y, skill);
        });
    }

    createCard(x, y, skill) {
        const card = this.add.container(x, y);

        const bg = this.scene.scene.rexUI.add.roundRectangle(0, 0, 160, 280, 10)
            .setStrokeStyle(3, 0xff0000)
            .setInteractive({ useHandCursor: true });

        const icon = this.add.image(0, -60, skill.icon).setScale(2);

        const title = this.add.text(0, 20, skill.name, {
            fontSize: '18px',
            color: '#ff0000',
            bold: true,
            align: 'center',
            wordWrap: { width: 140 }
        }).setOrigin(0.5);

        const desc = this.add.text(0, 80, skill.description, {
            fontSize: '14px',
            color: '#555',
            align: 'center',
            wordWrap: { width: 140 }
        }).setOrigin(0.5);

        card.add([bg, icon, title, desc]);

        bg.on('pointerdown', () => {
            Player.addSkill(skill);
            skill.apply(this.scene);
            skill.lvl++;

            this.scene.stop();

            game.scene.switch('UpgradeScene', 'GameScene');
        });

        bg.on('pointerover', () => {
            bg.setStrokeStyle(4, 0x000000);
            card.setScale(1.05);
        });
        bg.on('pointerout', () => {
            bg.setStrokeStyle(3, 0xff0000);
            card.setScale(1);
        });
    }
}