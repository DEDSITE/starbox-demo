// ============================================================================
// REAL Web Crypto HMAC-SHA256 Provably Fair Engine
// Works identically to our backend specification (04-security-antifraud-compliance)
// ============================================================================

const enc = new TextEncoder();

export function randomHex(bytes = 32) {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return Array.from(arr, b => b.toString(16).padStart(2, '0')).join('');
}

export async function sha256Hex(message) {
  const buf = await crypto.subtle.digest('SHA-256', enc.encode(message));
  return Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('');
}

export async function hmacSha256Hex(secretKey, message) {
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secretKey),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return Array.from(new Uint8Array(sig), b => b.toString(16).padStart(2, '0')).join('');
}

// Deterministic uniform float in [0, 1) from HMAC-SHA256(serverSeed, `${clientSeed}:${nonce}:${cursor}`)
export async function pfFloat(serverSeed, clientSeed, nonce, cursor = 0) {
  const msg = `${clientSeed}:${nonce}:${cursor}`;
  const hex = await hmacSha256Hex(serverSeed, msg);
  const uint32 = parseInt(hex.slice(0, 8), 16) >>> 0;
  return {
    float: uint32 / 0x100000000,
    hex,
    message: msg,
  };
}

export async function pfPickWeighted(serverSeed, clientSeed, nonce, drops, cursor = 0) {
  const { float, hex, message } = await pfFloat(serverSeed, clientSeed, nonce, cursor);
  const total = drops.reduce((sum, d) => sum + d.weight, 0);
  const ticket = Math.floor(float * total);
  let acc = 0;
  for (const d of drops) {
    acc += d.weight;
    if (ticket < acc) {
      return { drop: d, ticket, total, float, hex, message };
    }
  }
  return { drop: drops[drops.length - 1], ticket, total, float, hex, message };
}

export async function pfCrashPoint(serverSeed, clientSeed, nonce, houseEdge = 0.04) {
  const { float, hex, message } = await pfFloat(serverSeed, clientSeed, nonce, 0);
  if (float < houseEdge) {
    return { crashPoint: 1.0, float, hex, message };
  }
  const raw = (1 - houseEdge) / Math.max(0.0001, 1 - float);
  const crashPoint = Math.min(50, Math.max(1.01, Math.floor(raw * 100) / 100));
  return { crashPoint, float, hex, message };
}
