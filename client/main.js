import { startGame } from "./game.js";
import { initUI } from "./ui.js";

function connect() {
  const socket = new WebSocket("ws://localhost:3000");
  window.socket = socket;

  socket.onopen = () => {
    console.log("[ws] open");
    socket.send(JSON.stringify({
      type: "JOIN",
      playerId: "player_" + Math.floor(Math.random() * 10000)
    }));
  };

  socket.onmessage = (msg) => {
    const data = JSON.parse(msg.data);
    window.latestState = data;

    // ultra duidelijke debug: elke 20 ticks
    if (data?.type === "STATE" && (data.tick % 20 === 0)) {
      console.log("[STATE]", data.tick, "carA.x", data.cars?.carA?.x);
    }
  };

  socket.onerror = (e) => console.log("[ws] error", e);
  socket.onclose = () => {
    console.log("[ws] close -> reconnect in 1s");
    setTimeout(connect, 1000);
  };
}

connect();
startGame();
initUI();
