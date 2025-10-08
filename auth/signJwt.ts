import jwt, { type SignOptions } from "jsonwebtoken";

/**
 * JWT signing utilities for the backend authentication system.
 *
 * This module handles:
 * - Creating and signing JWT access tokens
 * - Creating refresh tokens with longer expiry
 * - Pure token operations (no user authentication logic)
 */

interface JwtPayload {
  userId: string;
  email: string;
  customerId?: string;
}

/**
 * Sign a JWT token with the provided payload
 * @param payload - The data to include in the token
 * @param expiresIn - Token expiration time (default: 24h)
 * @returns Signed JWT token
 */
export function signJwt(
  payload: JwtPayload,
  expiresIn: string | number = "24h"
): string {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET environment variable is required");
  }

  return jwt.sign(payload, secret, {
    expiresIn,
    issuer: "new-arsenal",
    audience: "new-arsenal-users",
  } as SignOptions);
}

/**
 * Create a refresh token with longer expiry
 * @param payload - The data to include in the token
 * @returns Signed refresh token
 */
export function signRefreshToken(payload: JwtPayload): string {
  const expiresIn = process.env.JWT_REFRESH_EXPIRES_IN || "7d";
  return signJwt(payload, expiresIn);
}
