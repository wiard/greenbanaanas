import crypto from "crypto";

const wallet = [];
const lastMintByKey = new Map();
const COOLDOWN_MS = 3000;
const MAX_WALLET = 200;

function stableStringify(obj) {
  return JSON.stringify(obj, Object.keys(obj).sort());
}

function fingerprint(type, data) {
  const payload = `${type}:${stableStringify(data)}`;
  return crypto.createHash("sha256").update(payload).digest("hex").slice(0, 16);
}

function makeToken(type, data, tick) {
  const fp = fingerprint(type, data);
  return {
    id: `tok_${Date.now()}_${fp}`,
    type,
    data,
    fp,
    ts: Date.now(),
    tick: tick || 0  // Track which tick it was minted
  };
}

export function mintToken(type, data, tick = 0) {
  if (!type) return;
  if (!data || typeof data !== "object") data = { value: data };

  const key = `${type}:${data.target ?? "unknown"}`;
  const now = Date.now();

  const last = lastMintByKey.get(key) ?? 0;
  if (now - last < COOLDOWN_MS) {
    return;
  }

  const token = makeToken(type, data, tick);

  const exists = wallet.some(t => t.fp === token.fp && t.type === token.type);
  if (exists) {
    lastMintByKey.set(key, now);
    return;
  }

  wallet.push(token);
  lastMintByKey.set(key, now);

  if (wallet.length > MAX_WALLET) {
    wallet.splice(0, wallet.length - MAX_WALLET);
  }

  console.log("🪙 TOKEN MINTED:", {
    id: token.id,
    type: token.type,
    fp: token.fp,
    tick: token.tick,
    data: token.data
  });

  return token;
}

export function getWallet() {
  return wallet.slice();
}

export function burnToken(tokenId) {
  const idx = wallet.findIndex(t => t.id === tokenId);
  if (idx === -1) return false;
  const [removed] = wallet.splice(idx, 1);
  console.log("🔥 TOKEN BURNED:", removed.id);
  return true;
}

export function pruneWallet(validTokens) {
  const before = wallet.length;
  wallet.length = 0;
  wallet.push(...validTokens);
  const removed = before - wallet.length;
  if (removed > 0) {
    console.log(`🧹 PRUNED ${removed} expired token(s)`);
  }
  return removed;
}

export function resetWallet() {
  wallet.length = 0;
  lastMintByKey.clear();
  console.log("🧹 WALLET RESET");
}
