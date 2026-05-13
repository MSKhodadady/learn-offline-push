import argon2 from "argon2";

/**
 * Securely hashes a password using Argon2id.
 *
 * @param password - The plaintext password to hash.
 * @returns The hashed password, including salt & parameters.
 */
export async function hashPassword(password: string): Promise<string> {
  // Argon2id is recommended for defense against side-channel attacks
  // and GPU/ASIC cracking.
  const hash = await argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 2 ** 16, // ~64 MB RAM
    timeCost: 3, // Iterations
    parallelism: 1, // Threads
  });

  return hash;
}

/**
 * Verifies a password against a stored hash.
 *
 * @param password - The plaintext password to verify.
 * @param hash - The stored hash from the database.
 * @returns True if the password matches the hash, otherwise false.
 */
export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return argon2.verify(hash, password);
}
