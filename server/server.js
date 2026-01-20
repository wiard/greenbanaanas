import { WebSocketServer } from "ws";
import { mintToken, getWallet } from "./tokens.js";
import { getEntities } from "./entities.js";
import { computeAttentionMatrix } from "./attention.js";
import { applyDriver, listDrivers, getDriver } from "./drivers.js";

const PORT = 3000;
const TICK_MS = 100;
const WINDOW = 20;
const MIN_X = 60;
const MAX_X = 740;

const wss = new WebSocketServer({ port: PORT });
console.log(`✅ Greenbanaanas server listening on ws://localhost:${PORT}`);

let tick = 0;

let cars = {
  carA: { x: 100, v: 1.2, tags: ["electric", "regen", "range"] },
  carB: { x: 700, v: -0.8, tags: ["v8", "topspeed", "classic"] }
};

const playerByWS = new Map();
let attentionHistory = [];
let lastMintAt = 0;
const MINT_COOLDOWN_MS = 500;

function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
function defaultHeads() {
  return { performance: 0.25, efficiency: 0.25, innovation: 0.25, heritage: 0.25 };
}

function simulateCars() {
  cars.carA.x = clamp(cars.carA.x + cars.carA.v, MIN_X, MAX_X);
  cars.carB.x = clamp(cars.carB.x + cars.carB.v, MIN_X, MAX_X);
  if (cars.carA.x === MIN_X || cars.carA.x === MAX_X) cars.carA.v *= -1;
  if (cars.carB.x === MIN_X || cars.carB.x === MAX_X) cars.carB.v *= -1;
}

function updateAttentionAndMaybeMint(globalAttention) {
  const top1 = globalAttention?.[0]?.target ?? null;
  if (!top1) return;

  attentionHistory.push(top1);
  if (attentionHistory.length > WINDOW) attentionHistory.shift();
  if (attentionHistory.length < WINDOW) return;

  const unique = new Set(attentionHistory);
  if (unique.size === 1) {
    const now = Date.now();
    if (now - lastMintAt >= MINT_COOLDOWN_MS) {
      mintToken("pattern", {
        target: attentionHistory[0],
        duration_ticks: WINDOW,
        window_ms: WINDOW * TICK_MS
      });
      lastMintAt = now;
    }
    attentionHistory = [];
  }
}

function broadcast(obj) {
  const payload = JSON.stringify(obj);
  wss.clients.forEach((client) => {
    try { client.send(payload); } catch {}
  });
}

wss.on("connection", (ws) => {
  playerByWS.set(ws, { 
    playerId: null, 
    heads: defaultHeads(),
    driver: "engineer" // default driver
  });
  console.log("🔌 Client connected");

  ws.on("message", (raw) => {
    try {
      const msg = JSON.parse(raw.toString());
      const st = playerByWS.get(ws) || { 
        playerId: null, 
        heads: defaultHeads(),
        driver: "engineer"
      };

      if (msg.type === "JOIN") {
        st.playerId = msg.playerId || ("player_" + Math.floor(Math.random() * 10000));
        playerByWS.set(ws, st);
        ws.send(JSON.stringify({ 
          type: "JOINED", 
          playerId: st.playerId,
          drivers: listDrivers() // Send available drivers
        }));
      }

      if (msg.type === "SET_HEADS" && msg.heads) {
        const h = msg.heads;
        st.heads = {
          performance: clamp(Number(h.performance ?? st.heads.performance), 0, 1),
          efficiency:  clamp(Number(h.efficiency  ?? st.heads.efficiency), 0, 1),
          innovation:  clamp(Number(h.innovation  ?? st.heads.innovation), 0, 1),
          heritage:    clamp(Number(h.heritage    ?? st.heads.heritage), 0, 1)
        };
        playerByWS.set(ws, st);
      }

      if (msg.type === "SET_DRIVER" && msg.driver) {
        st.driver = msg.driver;
        playerByWS.set(ws, st);
        console.log(`🎭 Player ${st.playerId} switched to driver: ${msg.driver}`);
      }
    } catch {}
  });

  ws.on("close", () => {
    playerByWS.delete(ws);
    console.log("❌ Client disconnected");
  });
});

setInterval(() => {
  tick += 1;
  simulateCars();

  const firstClient = [...wss.clients][0];
  const playerState = playerByWS.get(firstClient) || { 
    heads: defaultHeads(), 
    driver: "engineer" 
  };

  // Apply driver bias to heads
  const rawHeads = playerState.heads;
  const driver = playerState.driver;
  const effectiveHeads = applyDriver(rawHeads, driver);
  const driverMeta = getDriver(driver);

  const entities = getEntities(tick, cars);
  const att = computeAttentionMatrix(cars, effectiveHeads, entities);

  // Mint tokens based on effective (biased) attention
  updateAttentionAndMaybeMint(att.global);

  const snapshot = {
    type: "STATE",
    tick,
    ts: Date.now(),
    cars,
    rawHeads,           // Player's raw slider values
    effectiveHeads,     // After driver bias applied
    driver,             // Current driver ID
    driverMeta,         // Full driver object (name, description, etc)
    drivers: listDrivers(),
  drivers: listDrivers(),
    entities,
    attentionMatrix: {
      headKeys: att.headKeys,
      entityIds: att.entityIds,
      matrix: att.matrix
    },
    attention: att.global,
    wallet: getWallet()
  };

  broadcast(snapshot);
}, TICK_MS);
