export default class Enemy {
    constructor(scene, enemy) {
        this.scene = scene;
        this.enemy = enemy;
    }

    takeDamage() {
        this.enemy.setTint(0xff0000);
        this.scene.time.delayedCall(100, () => {
            this.enemy.clearTint();
        });
    }
}