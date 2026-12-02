import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "crypto";
import bcrypt from "bcryptjs";

const SCRYPT_KEYLEN = 64;

function deriveScryptKey(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scryptCallback(password, salt, SCRYPT_KEYLEN, (err, derivedKey) => {
      if (err) reject(err);
      else resolve(derivedKey);
    });
  });
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = await deriveScryptKey(password, salt);
  return `scrypt:${salt}:${derivedKey.toString("hex")}`;
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  if (storedHash.startsWith("scrypt:")) {
    const [, salt, keyHex] = storedHash.split(":");
    if (!salt || !keyHex) return false;
    const expected = Buffer.from(keyHex, "hex");
    const derived = await deriveScryptKey(password, salt);
    if (expected.length !== derived.length) return false;
    return timingSafeEqual(expected, derived);
  }

  return bcrypt.compare(password, storedHash);
}
