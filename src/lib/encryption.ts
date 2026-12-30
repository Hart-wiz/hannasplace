import crypto from "crypto";
import { env } from "./env";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12; // 96-bit recommended nonce for GCM

function getKeyBuffer(): Buffer {
  const raw = env.encryptionKey;
  if (!raw || raw.trim().length < 16) {
    throw new Error(
      "ENCRYPTION_KEY environment variable is missing or too short. Generate a 64-char hex string."
    );
  }
  const trimmed = raw.trim();
  if (/^[0-9a-fA-F]{64}$/.test(trimmed)) {
    return Buffer.from(trimmed, "hex");
  }
  // Deterministically derive a 32-byte key if a passphrase string is provided
  return crypto.createHash("sha256").update(trimmed).digest();
}

/**
 * Encrypts sensitive plaintext (such as Paystack Secret Keys) using AES-256-GCM.
 * Returns a versioned string: `v1:<ivHex>:<authTagHex>:<cipherHex>`.
 */
export function encryptSecret(plaintext: string): string {
  if (!plaintext) return "";
  const key = getKeyBuffer();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();
  return `v1:${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted.toString("hex")}`;
}

/**
 * Decrypts a value produced by `encryptSecret`. Server-side only.
 */
export function decryptSecret(payload: string): string {
  if (!payload) return "";
  const parts = payload.split(":");
  if (parts.length !== 4 || parts[0] !== "v1") {
    throw new Error("Invalid encrypted secret format");
  }
  const [, ivHex, authTagHex, cipherHex] = parts;
  if (!ivHex || !authTagHex || !cipherHex) {
    throw new Error("Corrupted encrypted secret payload");
  }

  const key = getKeyBuffer();
  const decipher = crypto.createDecipheriv(
    ALGORITHM,
    key,
    Buffer.from(ivHex, "hex")
  );
  decipher.setAuthTag(Buffer.from(authTagHex, "hex"));

  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(cipherHex, "hex")),
    decipher.final(),
  ]);
  return decrypted.toString("utf8");
}

/**
 * Masks secret keys for safe display in the admin UI (e.g. `sk_live_****1234`).
 */
export function maskSecretKey(secret: string): string {
  if (!secret) return "";
  if (secret.length <= 12) return "****";
  const prefixMatch = secret.match(/^(sk_(?:live|test)_|pk_(?:live|test)_)/);
  const prefix = prefixMatch ? prefixMatch[1] : secret.slice(0, 6);
  const suffix = secret.slice(-4);
  return `${prefix}****${suffix}`;
}
