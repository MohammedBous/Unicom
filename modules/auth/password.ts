/**
 * modules/auth/password.ts
 *
 * Secure password hashing and verification using Argon2id.
 *
 * Security considerations:
 *   - Uses the Argon2id variant (hybrid of Argon2d and Argon2i) to provide
 *     maximum resistance against GPU/ASIC attacks and side-channel timing attacks.
 *   - Default parameters follow OWASP minimum recommendations (memory: 19 MiB,
 *     time cost / iterations: 2, parallelism: 1).
 *   - Plaintext passwords and generated hashes are NEVER logged.
 */

import { hash, verify } from "@node-rs/argon2";

// Algorithm 2 = Argon2id in the Argon2 specification
const ARGON2ID_ALGORITHM = 2;

const ARGON2_OPTIONS = {
  algorithm: ARGON2ID_ALGORITHM,
  memoryCost: 19456, // 19 MiB
  timeCost: 2,       // 2 iterations
  parallelism: 1,    // 1 thread
};

/**
 * Hashes a plaintext password using Argon2id.
 *
 * @param password Plaintext password to hash
 * @returns Argon2id PHC-formatted hash string
 */
export async function hashPassword(password: string): Promise<string> {
  if (!password || typeof password !== "string") {
    throw new Error("Password must be a non-empty string");
  }

  return hash(password, ARGON2_OPTIONS);
}

/**
 * Verifies a plaintext password against a stored Argon2id hash.
 *
 * @param password Plaintext candidate password
 * @param hash Stored Argon2id PHC-formatted hash string
 * @returns True if password matches, false otherwise
 */
export async function verifyPassword(
  password: string,
  storedHash: string,
): Promise<boolean> {
  if (!password || !storedHash) {
    return false;
  }

  try {
    return await verify(storedHash, password);
  } catch {
    // Malformed hash or verification failure
    return false;
  }
}
