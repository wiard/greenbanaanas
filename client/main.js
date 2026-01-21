import { startGame } from "./game.js";
import { initUI } from "./ui.js";

let started = false;

function connect() {
  // Detecteer development vs production
  let wsUrl;
  if (location.port === '8081') {
    // Development: HTTP server op 8081, WebSocket op 3000
    wsUrl = "ws://localhost:3000";
  } else {
    // Production: gebruik location.host met /ws path
    const proto = location.protocol === "https:" ? "wss" : "ws";
    wsUrl = `${proto}://${location.host}/ws`;
  }
  
  const socket = new WebSocket(wsUrl);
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
