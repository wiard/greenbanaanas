import crypto from "crypto";

/**
 * tokens.js — Automotionverse (v0)
 *
 * Tokens ontstaan door "compressie" (server events).
 * Dit is bewust simpel: in-memory wallet + dedupe/cooldowns.
 * Later: persisteren (SQLite), signing, marketplace, export assets.
 */

const wallet = [];

// Dedupe & throttling
const lastMintByKey = new Map(); // key -> timestamp
const COOLDOWN_MS = 3000;        // per token-key (type+target) max 1 mint per 3 sec
const MAX_WALLET = 200;          // voorkom onbeperkte groei tijdens dev

function stableStringify(obj) {
  // deterministische stringify voor fingerprinting
  return JSON.stringify(obj, Object.keys(obj).sort());
}

function fingerprint(type, data) {
  const payload = `${type}:${stableStringify(data)}`;
  return crypto.createHash("sha256").update(payload).digest("hex").slice(0, 16);
}

function makeToken(type, data) {
  const fp = fingerprint(type, data);
  return {
    id: `tok_${Date.now()}_${fp}`,
    type,
    data,
    fp,
    ts: Date.now()
  };
}

/**
 * Mint een token als hij niet net gemint is (cooldown) en niet identiek bestaat.
 */
export function mintToken(type, data) {
  if (!type) return;
  if (!data || typeof data !== "object") data = { value: data };

  const key = `${type}:${data.target ?? "unknown"}`;
  const now = Date.now();

  // cooldown per key
  const last = lastMintByKey.get(key) ?? 0;
  if (now - last < COOLDOWN_MS) {
    return; // te snel achter elkaar
  }

  const token = makeToken(type, data);

  // hard dedupe op fingerprint
  const exists = wallet.some(t => t.fp === token.fp && t.type === token.type);
  if (exists) {
    lastMintByKey.set(key, now); // zet toch cooldown om spam te remmen
    return;
  }

  wallet.push(token);
  lastMintByKey.set(key, now);

  // trim wallet (dev safety)
  if (wallet.length > MAX_WALLET) {
    wallet.splice(0, wallet.length - MAX_WALLET);
  }

  console.log("🪙 TOKEN MINTED:", {
    id: token.id,
    type: token.type,
    fp: token.fp,
    data: token.data
  });

  return token;
}

/**
 * Lees-only wallet snapshot (kopie).
 */
export function getWallet() {
  return wallet.slice();
}

/**
 * Burn: verwijder token uit wallet op id.
 * (Later: crafting, merch-exports, escrow)
 */
export function burnToken(tokenId) {
  const idx = wallet.findIndex(t => t.id === tokenId);
  if (idx === -1) return false;
  const [removed] = wallet.splice(idx, 1);
  console.log("🔥 TOKEN BURNED:", removed.id);
  return true;
}

/**
 * Dev helper: reset wallet (handig tijdens testen)
 */
export function resetWallet() {
  wallet.length = 0;
  lastMintByKey.clear();
  console.log("🧹 WALLET RESET");
}
