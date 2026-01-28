export function startGame() {
  const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 280,
    parent: "game",
    backgroundColor: "#ffffff",
    scene: { create, update },
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_HORIZONTALLY
    }
  };

  new Phaser.Game(config);

  function create() {
    this.add.rectangle(400, 140, 760, 6, 0xeeeeee);

    this.carA = this.add.rectangle(100, 110, 70, 26, 0x2b6cb0);
    this.carB = this.add.rectangle(700, 170, 70, 26, 0xc53030);

    this.tickText = this.add.text(10, 10, "tick: -", { color: "#333" });
  }

  function update() {
    const s = window.latestState;
    if (!s || s.type !== "STATE" || !s.cars) return;

    this.carA.x = s.cars.carA.x;
    this.carB.x = s.cars.carB.x;
    this.tickText.setText(`tick: ${s.tick}`);
  }
}
