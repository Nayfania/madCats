var game = new Phaser.Game({
    width: window.innerWidth,
    height: window.innerHeight,
    battleGround: {width: 1280 * 2, height: 1024 * 2},
    type: Phaser.AUTO,
    scale: {
        mode: Phaser.Scale.FIT, // Игра растянется под экран, сохраняя пропорции
        autoCenter: Phaser.Scale.CENTER_BOTH, // Центрирование канваса на странице
    },
    physics: {
        default: 'arcade',
    },
    transparent: true,
    scene: [
        Menu,
        Game,
        Village
    ]
});