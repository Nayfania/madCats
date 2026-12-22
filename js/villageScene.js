import Tooltip from './lib/tooltips.js';
import Crit from './achieves/crit.js';
import CritPower from './achieves/critPower.js';
import KnockBack from './achieves/knockBack.js';
import Regeneration from './achieves/regeneration.js';
import HealLvlUp from './achieves/healLvlUp.js';
import Reborn from './achieves/reborn.js';

export default class Village extends Phaser.Scene {
    constructor() {
        super({
            key: 'VillageScene'
        });
    }

    preload() {
        this.load.image('crit', 'img/achieves/crit.png');
        this.load.image('regen', 'img/achieves/regen.png');
        this.load.image('healLvlUp', 'img/achieves/healLvlUp.png');
        this.load.image('knockback', 'img/achieves/knockback.png');
        this.load.image('reborn', 'img/achieves/reborn.png');
        this.load.image('lock', 'img/lock.png');
        this.load.image('play', 'img/reborn.jpg');
    }

    create(data) {
        console.log(this.scene.key);

        this.addExit(data);
        this.addAchievementPoints();

        this.tt = new Tooltip(this);

        // let graphics = this.add.graphics({lineStyle: {width: 2, color: 0xdc9835}});
        // graphics.lineBetween(crit.x, crit.y - 25, crit.x, crit.y - 75).setDepth(100);

        this.addPerk(new Crit(this));
        this.addPerk(new CritPower(this));
        this.addPerk(new KnockBack(this));
        this.addPerk(new Regeneration(this));
        this.addPerk(new HealLvlUp(this));
        this.addPerk(new Reborn(this));
    }

    // деревню открывают либо из меню, либо после смерти: выход из неё разный
    addExit(data) {
        const fromMenu = data.fromMenu === true;
        data.fromMenu = false; // Phaser сохраняет data между запусками сцены

        if (fromMenu) {
            const back = this.add.text(this.scale.width - 20, 20, '< BACK TO MENU', {
                fontSize: '32px',
                fill: '#f00',
                stroke: '#fff',
                strokeThickness: 5
            }).setOrigin(1, 0).setInteractive({useHandCursor: true});
            back.on('pointerdown', () => this.leave('MenuScene'));
        } else {
            // начинает новую игру
            this.add.image(this.sys.game.config.width / 2, this.sys.game.config.height - 100, 'play')
                .setInteractive()
                .on('pointerdown', () => this.leave('GameScene', 'VillageScene'));
        }
    }

    // сцену останавливаем, чтобы при следующем входе замки и счётчик строились заново
    leave(to, data) {
        if (this.scene.isSleeping(to)) {
            this.scene.wake(to, data);
        } else {
            this.scene.start(to, data);
        }
        this.scene.stop();
    }

    addAchievementPoints() {
        const achievements = [Crit, CritPower, KnockBack, Regeneration, HealLvlUp, Reborn];
        const points = achievements.filter(achievement => achievement.completed).length;

        this.add.text(20, 20, 'Achievement points: ' + points + ' / ' + achievements.length, {
            fontSize: '32px',
            fill: '#000000',
            stroke: '#fff',
            strokeThickness: 5
        });
    }

    addPerk(perk) {
        perk.create();
        const icon = perk.getIcon();
        if (!perk.available) {
            const lock = this.add.image(icon.x + 15, icon.y - 20, 'lock');
            lock.preFX.addGlow(0xffffff);
        }

        const tooltipID = perk.id;
        let tooltip = this.tt.createTooltip({
            x: icon.x,
            y: icon.y,
            text: {title: perk.title, description: perk.description, condition: perk.condition},
            id: tooltipID
        });
        this.tt.hideTooltip(tooltipID);
        icon.on('pointerover', function (pointer, item) {
            this.tt.showTooltip(tooltipID, true);
        }, this);
        icon.on('pointerout', function (pointer, item) {
            this.tt.hideTooltip(tooltipID, true);
        }, this);
        icon.on('pointerdown', function (pointer, item) {
            perk.activate();
        }, this);
    }
}