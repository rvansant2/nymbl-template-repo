import {
  validateCredentials,
  createUser,
  generatePasswordResetToken,
  setPasswordResetToken,
  validatePasswordResetToken,
  setUserPassword,
  type User,
  type CreateUserData,
} from "./userService";
import { signJwt, signRefreshToken } from "./signJwt";
import {
  getUserFromToken,
  refreshToken as refreshTokenUtil,
} from "./verifyJwt";

/**
 * Main authentication orchestrator and public API
 *
 * This module provides the primary interface for authentication operations:
 * - User login and registration
 * - Token verification and refresh
 * - User logout functionality
 */

export interface AuthenticationResult {
  success: boolean;
  token?: string;
  refreshToken?: string;
  user?: User;
  error?: string;
}

export interface VerificationResult {
  valid: boolean;
  user?: User;
  error?: string;
}

export interface RegistrationResult {
  success: boolean;
  user?: User;
  token?: string;
  refreshToken?: string;
  error?: string;
}

export interface PasswordSetupResult {
  success: boolean;
  error?: string;
}

export interface TokenRefreshResult {
  success: boolean;
  accessToken?: string;
  refreshToken?: string;
  user?: User;
  error?: string;
}

/**
 * Complete login flow - authenticate user and return tokens
 * @param email - User email
 * @param password - User password
 * @returns Authentication result with tokens and user data
 */
export async function authenticate(
  email: string,
  password: string
): Promise<AuthenticationResult> {
  try {
    // Validate credentials against database
    const user = await validateCredentials(email, password);

    if (!user) {
      return {
        success: false,
        error: "Invalid email or password",
      };
    }

    // Create JWT tokens
    const tokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      customerId: user.customerId,
    };

    const accessToken = signJwt(tokenPayload);
    const refreshToken = signRefreshToken(tokenPayload);

    return {
      success: true,
      token: accessToken,
      refreshToken,
      user,
    };
  } catch (error) {
    console.error("Authentication error:", error);
    return {
      success: false,
      error: "Authentication failed",
    };
  }
}

/**
 * Verify token and return user data
 * @param token - JWT token to verify (can include "Bearer " prefix)
 * @returns Verification result with user data
 */
export async function verify(token?: string): Promise<VerificationResult> {
  if (!token) {
    return {
      valid: false,
      error: "No token provided",
    };
  }

  // Remove "Bearer " prefix if present
  const cleanToken = token.replace(/^Bearer\s+/, "");

  try {
    const result = await getUserFromToken(cleanToken);

    return {
      valid: result.valid,
      user: result.user,
      error: result.error,
    };
  } catch (error) {
    console.error("Token verification error:", error);
    return {
      valid: false,
      error: "Token verification failed",
    };
  }
}

/**
 * User registration flow (email-only, triggers password setup email)
 * @param email - User email
 * @returns Registration result without tokens
 */
export async function register(email: string): Promise<RegistrationResult> {
  try {
    // Create new user without password
    const user = await createUser({ email });

    if (!user) {
      return {
        success: false,
        error: "Failed to create user account",
      };
    }

    return {
      success: true,
      user,
    };
  } catch (error) {
    console.error("Registration error:", error);
    return {
      success: false,
      error: "Registration failed",
    };
  }
}

/**
 * Initiate password setup process
 * @param email - User email
 * @returns Success status and token for email
 */
export async function initiatePasswordSetup(
  email: string
): Promise<{ success: boolean; token?: string; error?: string }> {
  try {
    // Generate secure token
    const token = generatePasswordResetToken();

    // Set expiry to 24 hours from now
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24);

    // Store hashed token in database
    const success = await setPasswordResetToken(email, token, expiresAt);

    if (!success) {
      return {
        success: false,
        error: "Failed to generate password setup link",
      };
    }

    return {
      success: true,
      token, // Return plain token for email link
    };
  } catch (error) {
    console.error("Password setup initiation error:", error);
    return {
      success: false,
      error: "Failed to initiate password setup",
    };
  }
}

/**
 * Complete password setup process
 * @param token - Reset token from URL
 * @param password - New password
 * @returns Success status
 */
export async function completePasswordSetup(
  token: string,
  password: string
): Promise<PasswordSetupResult> {
  try {
    // Validate token and get user
    const user = await validatePasswordResetToken(token);

    if (!user) {
      return {
        success: false,
        error: "Invalid or expired password setup link",
      };
    }

    // Set the user's password
    const success = await setUserPassword(user.id, password);

    if (!success) {
      return {
        success: false,
        error: "Failed to set password",
      };
    }

    return {
      success: true,
    };
  } catch (error) {
    console.error("Password setup completion error:", error);
    return {
      success: false,
      error: "Failed to complete password setup",
    };
  }
}

/**
 * Refresh access token using refresh token
 * @param refreshToken - Valid refresh token
 * @returns New tokens and user data
 */
export async function refreshToken(
  refreshToken: string
): Promise<TokenRefreshResult> {
  try {
    const result = await refreshTokenUtil(refreshToken);

    return {
      success: result.success,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      user: result.user,
      error: result.error,
    };
  } catch (error) {
    console.error("Token refresh error:", error);
    return {
      success: false,
      error: "Token refresh failed",
    };
  }
}

/**
 * Logout user (token revocation placeholder)
 * Note: This is a placeholder for future token blacklisting implementation
 * @param token - JWT token to revoke
 * @returns Success status
 */
export async function logout(
  token: string
): Promise<{ success: boolean; error?: string }> {
  // TODO: Implement token blacklisting/revocation
  // For now, we'll just return success as the client can discard the token

  try {
    // Verify token exists and is valid
    const verification = await verify(token);

    if (!verification.valid) {
      return {
        success: false,
        error: "Invalid token",
      };
    }

    // In a future implementation, add token to blacklist here

    return {
      success: true,
    };
  } catch (error) {
    console.error("Logout error:", error);
    return {
      success: false,
      error: "Logout failed",
    };
  }
}

// Re-export types and utilities that might be needed
export type { User, CreateUserData } from "./userService";
export type { UserRole } from "../database/schema";
export { validatePassword } from "./userService";
export { isTokenExpired } from "./verifyJwt";
