const DEVICE_SEED_KEY = 'veloop_device_seed';

function getOrCreateDeviceSeed() {
  let seed = localStorage.getItem(DEVICE_SEED_KEY);
  if (!seed) {
    seed =
      typeof crypto?.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    localStorage.setItem(DEVICE_SEED_KEY, seed);
  }
  return seed;
}

/**
 * Generates a privacy-conscious SHA-256 device digest for abuse prevention.
 */
export async function getClientDeviceHash() {
  const seed = getOrCreateDeviceSeed();
  const raw = `${seed}|${navigator.language || ''}|${screen?.width || 0}x${screen?.height || 0}`;

  if (crypto?.subtle) {
    const encoded = new TextEncoder().encode(raw);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
      .slice(0, 32);
  }

  return seed.replace(/[^a-zA-Z0-9]/g, '').slice(0, 32);
}

export function generateIdempotencyKey() {
  if (typeof crypto?.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `idem-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
