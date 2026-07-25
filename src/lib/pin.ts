/**
 * Parent PIN handling.
 *
 * Scope note (honest): this is a *local* gate for a personal, single-device app.
 * It keeps a 10-year-old out of the parent space; it is not a defence against a
 * determined attacker with the device, because the whole store is local anyway.
 * When a real backend arrives, PIN verification moves server-side — the shape
 * here (hash + salt, never the PIN itself) already fits that move.
 */

const SALT = "andy-ai-academy:pin:v1";

/** SHA-256 via WebCrypto. Available in browsers and modern Node. */
export async function hashPin(pin: string): Promise<string> {
  const data = new TextEncoder().encode(`${SALT}:${pin}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function verifyPin(pin: string, hash: string | null): Promise<boolean> {
  if (!hash) return false;
  return (await hashPin(pin)) === hash;
}

export function isValidPinFormat(pin: string): boolean {
  return /^\d{4}$/.test(pin);
}
