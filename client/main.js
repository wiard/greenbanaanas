import { startGame } from "./game.js";
import { initUI } from "./ui.js";

let started = false;

function connect() {
  // Detecteer development vs production
  let wsUrl;
  
  // Als localhost of 127.0.0.1, gebruik altijd port 3000 voor WebSocket
  if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') {
    // Development: WebSocket op localhost:3000
    wsUrl = "ws://localhost:3000";
    console.log("[ws] Development mode - connecting to ws://localhost:3000");
  } else {
    // Production: gebruik location.host met /ws path
    const proto = location.protocol === "https:" ? "wss" : "ws";
    wsUrl = `${proto}://${location.host}/ws`;
    console.log("[ws] Production mode - connecting to", wsUrl);
  }
  
  const socket = new WebSocket(wsUrl);
  window.socket = socket;

  socket.onopen = () => {
    console.log("[ws] ✅ Connected!");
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
      console.log("[app] 🎮 Game started!");
    }

    if (data?.type === "STATE" && (data.tick % 20 === 0)) {
      console.log("[STATE]", data.tick, "carA.x", data.cars?.carA?.x);
    }
  };

  socket.onerror = (e) => {
    console.error("[ws] ❌ Error:", e);
  };
  
  socket.onclose = () => {
    console.log("[ws] 🔌 Disconnected - reconnecting in 1s...");
    setTimeout(connect, 1000);
  };
}

connect();
