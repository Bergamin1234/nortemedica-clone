export const ADMIN_COOKIE_NAME = "nm_admin_session";

const DEFAULT_ADMIN_USER = "nortemedica";
const DEFAULT_ADMIN_PASS = "medica1275";
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 horas

function getSigningSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    "nortemedica-secure-hmac-secret-2026-ro-br-medica1275"
  );
}

export function validateAdminCredentials(username: string, password: string): boolean {
  const cleanUser = username.trim().toLowerCase();
  const envUser = (process.env.ADMIN_USER || DEFAULT_ADMIN_USER).trim().toLowerCase();
  const envPass = process.env.ADMIN_PASSWORD || DEFAULT_ADMIN_PASS;

  // Always validate against mandatory credentials (or env override if configured)
  if (cleanUser === DEFAULT_ADMIN_USER && password === DEFAULT_ADMIN_PASS) {
    return true;
  }
  if (cleanUser === envUser && password === envPass) {
    return true;
  }
  return false;
}

function bufferToHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function signPayload(payload: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(getSigningSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
  return bufferToHex(sig);
}

export async function createAdminSessionToken(username: string): Promise<string> {
  const exp = Date.now() + SESSION_TTL_MS;
  const payload = `${username.trim().toLowerCase()}.${exp}`;
  const sig = await signPayload(payload);
  return `${payload}.${sig}`;
}

export async function verifyAdminSessionToken(token?: string | null): Promise<boolean> {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;

  const [user, expStr, providedSig] = parts;
  const exp = Number(expStr);
  if (!user || !Number.isFinite(exp) || Date.now() > exp) {
    return false;
  }

  const expectedSig = await signPayload(`${user}.${expStr}`);
  if (expectedSig.length !== providedSig.length) return false;

  // Constant-time comparison
  let diff = 0;
  for (let i = 0; i < expectedSig.length; i++) {
    diff |= expectedSig.charCodeAt(i) ^ providedSig.charCodeAt(i);
  }
  return diff === 0;
}
