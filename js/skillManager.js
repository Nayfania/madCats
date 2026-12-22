import Player from "./player.js";

export default class SkillManager {
    static size = 1;
    grid;

    static skills = [{
        name: 'FATTY',
        title: 'Fatty',
        description: '+50 HP',
        icon: 'fatty',
        lvl: 1,
        maxLVL: 5,
        apply: function (scene) {
            Player.addHealth(50);
            // Player.baseSpeed -= 10;
        }
    }, {
        name: 'STRONG_PAW',
        title: 'Strong Paw',
        description: '+2 Damage',
        icon: 'strong_paw',
        lvl: 1,
        maxLVL: 5,
        apply: function (scene) {
            Player.baseDamage += 2;
            // Player.baseAttackSpeed += 10;
        }
    }, {
        name: 'SPRY',
        title: 'Spry',
        description: '+30 Speed',
        icon: 'spry',
        lvl: 1,
        maxLVL: 5,
        apply: function (scene) {
            Player.baseSpeed += 30;
        }
    }, {
        name: 'SPEEDY',
        title: 'Speedy',
        description: '+20 Attack Speed',
        icon: 'speedy',
        lvl: 1,
        maxLVL: 5,
        apply: function (scene) {
            Player.baseAttackSpeed -= 20;
        }
    }, {
        name: 'GREEDY',
        title: 'Greedy',
        description: '+10% Exp gain',
        icon: 'greedy',
        lvl: 1,
        maxLVL: 5,
        apply: function (scene) {
            Player.expPercent += 10;
        }
    }];

    constructor(scene) {
        this.scene = scene;
    }

    static addSkill(name, title, description, apply, icon, lvl = 1, maxLVL = 5) {
        SkillManager.skills.push({
            name: name,
            title: title,
            description: description,
            apply: apply,
            icon: icon,
            lvl: lvl,
            maxLVL: maxLVL,
        });
    }

    static getRandomSkills(count = 4) {
        // Копируем массив, чтобы не испортить оригинал, и перемешиваем
        const shuffled = [...SkillManager.skills].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, count);
    }

    static getIndexByName(name) {
        for (let i = 0; i < SkillManager.skills.length; i++) {
            if (SkillManager.skills[i].name === name) {
                return SkillManager.skills[i];
            }
        }

        return null;
    }
}