import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

// scrypt (N=2^15, r=8, p=1) with a random 16-byte salt. Stored as "scrypt$<salt b64>$<hash b64>".
const KEYLEN = 64;
const OPTS = { N: 1 << 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

const derive = (password: string, salt: Buffer) =>
  new Promise<Buffer>((resolve, reject) => scrypt(password, salt, KEYLEN, OPTS, (e, k) => (e ? reject(e) : resolve(k))));

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await derive(password, salt);
  return `scrypt$${salt.toString("base64")}$${key.toString("base64")}`;
}

/** A hash nobody has the password for, verified against when the email is unknown so timing doesn't reveal which emails exist. */
const DUMMY = `scrypt$${Buffer.alloc(16).toString("base64")}$${Buffer.alloc(KEYLEN).toString("base64")}`;

export async function verifyPassword(password: string, stored: string | null): Promise<boolean> {
  const [scheme, saltB64, keyB64] = (stored ?? DUMMY).split("$");
  if (scheme !== "scrypt" || !saltB64 || !keyB64) return false;
  const want = Buffer.from(keyB64, "base64");
  const got = await derive(password, Buffer.from(saltB64, "base64"));
  return want.length === got.length && timingSafeEqual(want, got) && stored !== null;
}

export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;
