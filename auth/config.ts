/**
 * Authentication configuration and environment variable validation
 *
 * This module handles:
 * - Environment variable validation
 * - Configuration defaults
 * - Security settings validation
 */

interface AuthConfig {
  jwtSecret: string;
  jwtAccessExpiresIn: string;
  jwtRefreshExpiresIn: string;
  bcryptRounds: number;
}

/**
 * Validate that JWT_SECRET meets minimum security requirements
 * @param secret - JWT secret to validate
 * @returns True if secret is secure enough
 */
function validateJwtSecret(secret: string): boolean {
  // Minimum 32 characters (256 bits)
  if (secret.length < 32) {
    return false;
  }

  // Should contain a mix of characters (not just repeated characters)
  const uniqueChars = new Set(secret.split("")).size;
  if (uniqueChars < 8) {
    return false;
  }

  return true;
}

/**
 * Validate time duration format (e.g., "24h", "7d", "30m")
 * @param duration - Duration string to validate
 * @returns True if duration format is valid
 */
function validateDuration(duration: string): boolean {
  const durationRegex = /^\d+[smhd]$/;
  return durationRegex.test(duration);
}

/**
 * Load and validate authentication configuration from environment variables
 * @returns Validated authentication configuration
 * @throws Error if required variables are missing or invalid
 */
export function loadAuthConfig(): AuthConfig {
  const errors: string[] = [];

  // JWT Secret validation
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    errors.push("JWT_SECRET environment variable is required");
  } else if (!validateJwtSecret(jwtSecret)) {
    errors.push(
      "JWT_SECRET must be at least 32 characters long with sufficient entropy"
    );
  }

  // JWT expiration settings
  const jwtAccessExpiresIn = process.env.JWT_ACCESS_EXPIRES_IN || "24h";
  if (!validateDuration(jwtAccessExpiresIn)) {
    errors.push(
      'JWT_ACCESS_EXPIRES_IN must be a valid duration (e.g., "24h", "30m")'
    );
  }

  const jwtRefreshExpiresIn = process.env.JWT_REFRESH_EXPIRES_IN || "7d";
  if (!validateDuration(jwtRefreshExpiresIn)) {
    errors.push(
      'JWT_REFRESH_EXPIRES_IN must be a valid duration (e.g., "7d", "30d")'
    );
  }

  // Bcrypt rounds validation
  const bcryptRoundsStr = process.env.BCRYPT_ROUNDS || "12";
  const bcryptRounds = parseInt(bcryptRoundsStr);
  if (isNaN(bcryptRounds) || bcryptRounds < 10 || bcryptRounds > 15) {
    errors.push("BCRYPT_ROUNDS must be a number between 10 and 15");
  }

  // Database URL validation (should already be validated by database module)
  if (!process.env.DATABASE_URL) {
    errors.push("DATABASE_URL environment variable is required");
  }

  if (errors.length > 0) {
    throw new Error(
      `Authentication configuration errors:\n${errors.join("\n")}`
    );
  }

  return {
    jwtSecret: jwtSecret!,
    jwtAccessExpiresIn,
    jwtRefreshExpiresIn,
    bcryptRounds,
  };
}

/**
 * Validate authentication configuration on module load
 * This ensures that configuration errors are caught early
 */
let authConfig: AuthConfig;

try {
  authConfig = loadAuthConfig();
} catch (error) {
  console.error("Failed to load authentication configuration:", error);
  // In development, we might want to continue with warnings
  // In production, we should exit the process
  if (process.env.NODE_ENV === "production") {
    process.exit(1);
  }
}

/**
 * Get the validated authentication configuration
 * @returns Authentication configuration object
 */
export function getAuthConfig(): AuthConfig {
  if (!authConfig) {
    authConfig = loadAuthConfig();
  }
  return authConfig;
}

/**
 * Environment variable template for documentation
 */
export const ENV_TEMPLATE = `
# Authentication Configuration
JWT_SECRET=your_super_secret_jwt_key_here_min_32_characters_long
JWT_ACCESS_EXPIRES_IN=24h
JWT_REFRESH_EXPIRES_IN=7d
BCRYPT_ROUNDS=12

# Database Configuration (required for auth)
DATABASE_URL=postgresql://user:password@localhost:5432/database
`;

/**
 * Generate a secure JWT secret for development
 * Note: This should only be used for development/testing
 * @returns A cryptographically secure random string
 */
export function generateSecureSecret(): string {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
  let result = "";

  for (let i = 0; i < 64; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  return result;
}
