import jwt from "jsonwebtoken";
import { getUserById, type User } from "./userService";
import { signJwt, signRefreshToken } from "./signJwt";

/*
JWT verification utilities for the backend authentication system.

This module handles:
- Token verification and validation
- Extracting user information from verified tokens
- Retrieving user data from the database
- Token refresh logic
- Token revocation handling

Note: This module only handles token verification, not token signing.
Token creation should be handled by the signJwt module.
*/

interface JwtPayload {
  userId: string;
  email: string;
  role: string;
  customerId?: string;
  iat?: number;
  exp?: number;
  iss?: string;
  aud?: string;
}

interface VerificationResult {
  valid: boolean;
  user?: User;
  payload?: JwtPayload;
  error?: string;
}

interface RefreshResult {
  success: boolean;
  accessToken?: string;
  refreshToken?: string;
  user?: User;
  error?: string;
}

/**
 * Verify a JWT token and extract its payload
 * @param token - JWT token to verify
 * @returns Verification result with payload if valid
 */
export function verifyJwt(token: string): {
  valid: boolean;
  payload?: JwtPayload;
  error?: string;
} {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    return {
      valid: false,
      error: "JWT_SECRET environment variable is required",
    };
  }

  try {
    const payload = jwt.verify(token, secret, {
      issuer: "new-arsenal",
      audience: "new-arsenal-users",
    }) as JwtPayload;

    return { valid: true, payload };
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      return { valid: false, error: "Token expired" };
    } else if (error instanceof jwt.JsonWebTokenError) {
      return { valid: false, error: "Invalid token" };
    } else {
      return { valid: false, error: "Token verification failed" };
    }
  }
}

/**
 * Verify token and fetch user data from database
 * @param token - JWT token to verify
 * @returns Verification result with user data if valid
 */
export async function getUserFromToken(
  token: string
): Promise<VerificationResult> {
  // First verify the token
  const verification = verifyJwt(token);

  if (!verification.valid || !verification.payload) {
    return {
      valid: false,
      error: verification.error || "Invalid token",
    };
  }

  // Fetch fresh user data from database
  const user = await getUserById(verification.payload.userId);

  if (!user) {
    return {
      valid: false,
      error: "User not found",
    };
  }

  return {
    valid: true,
    user,
    payload: verification.payload,
  };
}

/**
 * Check if a token is expired without throwing an error
 * @param token - JWT token to check
 * @returns True if token is expired
 */
export function isTokenExpired(token: string): boolean {
  try {
    const decoded = jwt.decode(token) as JwtPayload;

    if (!decoded || !decoded.exp) {
      return true;
    }

    const currentTime = Math.floor(Date.now() / 1000);
    return decoded.exp < currentTime;
  } catch (error) {
    return true;
  }
}

/**
 * Handle token refresh logic
 * @param refreshToken - Refresh token to validate
 * @returns New access and refresh tokens if valid
 */
export async function refreshToken(
  refreshToken: string
): Promise<RefreshResult> {
  // Verify the refresh token
  const verification = await getUserFromToken(refreshToken);

  if (!verification.valid || !verification.user) {
    return {
      success: false,
      error: verification.error || "Invalid refresh token",
    };
  }

  const user = verification.user;

  // Create new tokens
  const tokenPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
    customerId: user.customerId,
  };

  try {
    const newAccessToken = signJwt(tokenPayload);
    const newRefreshToken = signRefreshToken(tokenPayload);

    return {
      success: true,
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
      user,
    };
  } catch (error) {
    return {
      success: false,
      error: "Failed to generate new tokens",
    };
  }
}
