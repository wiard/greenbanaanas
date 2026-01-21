import { startGame } from "./game.js";
import { initUI } from "./ui.js";

let started = false;

function connect() {
  const proto = location.protocol === "https:" ? "wss" : "ws";
  const socket = new WebSocket(`${proto}://${location.host}/ws`);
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

    if (!started && data?.type === "STATE") {
      started = true;
      startGame();
      initUI();
      console.log("[app] started");
    }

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
