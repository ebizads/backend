import crypto from "crypto";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 16;
const TAG_LENGTH = 16;
dayjs.extend(utc);

/** derive 32-byte key from secret; normalize secret before deriving */
function deriveKey(secretKey: string) {
  if (!secretKey) throw new Error("Missing secret key for crypto");
  // normalize: trim to avoid accidental whitespace mismatch
  return crypto.createHash("sha256").update(secretKey.trim(), "utf8").digest();
}

/** URL-safe base64 (base64url) encrypt */
export function encryptToken(token: string, secretKey: string) {
  const iv = crypto.randomBytes(IV_LENGTH);
  const key = deriveKey(secretKey);

  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const ciphertext = Buffer.concat([
    cipher.update(token, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();

  // order: IV (16) | TAG (16) | CIPHERTEXT
  const out = Buffer.concat([iv, tag, ciphertext]);

  // return base64url for safe transport in headers/urls
  return out.toString("base64url");
}

/** Decrypt from base64url */
export function decryptToken(encryptedBase64Url: string, secretKey: string) {
  if (!encryptedBase64Url) throw new Error("No token to decrypt");
  const buf = Buffer.from(encryptedBase64Url, "base64url");

  const iv = buf.subarray(0, IV_LENGTH);
  const tag = buf.subarray(IV_LENGTH, IV_LENGTH + TAG_LENGTH);
  const ciphertext = buf.subarray(IV_LENGTH + TAG_LENGTH);

  const key = deriveKey(secretKey);
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(tag);

  const decrypted = Buffer.concat([
    decipher.update(ciphertext),
    decipher.final(),
  ]);
  return decrypted.toString("utf8");
}
