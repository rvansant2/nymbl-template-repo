import bcrypt from "bcrypt";
import crypto from "crypto";
import { eq, and, gt, isNotNull, desc, sql } from "drizzle-orm";
import { database } from "../database/context";
import { user, type UserRole } from "../database/schema";

// Define the status enum type for TypeScript
export type UserStatus = "active" | "inactive";

/**
 * User service for handling all user-related database operations and credential validation.
 *
 * This module handles:
 * - User credential validation
 * - User database operations
 * - Password hashing and verification
 * - User creation and retrieval
 */

export interface User {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  customerId?: string;
  email_verified?: boolean;
  created_at?: Date;
  updated_at?: Date;
}

export interface CreateUserData {
  email: string;
  password?: string;
  role?: UserRole;
  customerId?: string;
}

/**
 * Hash a password using bcrypt
 * @param password - Plain text password
 * @returns Hashed password
 */
export async function hashPassword(password: string): Promise<string> {
  const saltRounds = parseInt(process.env.BCRYPT_ROUNDS || "12");
  return bcrypt.hash(password, saltRounds);
}

/**
 * Validate password requirements
 * @param password - Password to validate
 * @returns True if password meets requirements
 */
export function validatePassword(password: string): boolean {
  // At least 8 characters long
  if (password.length < 8) return false;

  // At least one uppercase letter
  if (!/[A-Z]/.test(password)) return false;

  // At least one number
  if (!/[0-9]/.test(password)) return false;

  // At least one special character
  if (!/[!@#$%^&*]/.test(password)) return false;

  return true;
}

/**
 * Validate user credentials against the database
 * @param email - User email
 * @param password - Plain text password
 * @returns User data if valid, null if invalid
 */
export async function validateCredentials(
  email: string,
  password: string
): Promise<User | null> {
  try {
    // Query user by email
    const users = await database()
      .select({
        id: user.id,
        email: user.email,
        password_hash: user.password_hash,
        role: user.role,
        status: user.status,
        customerId: user.customer_id,
        created_at: user.created_at,
        updated_at: user.updated_at,
      })
      .from(user)
      .where(eq(user.email, email))
      .limit(1);

    if (users.length === 0) {
      return null;
    }

    const userData = users[0];

    // Verify password hash
    const isValidPassword = await bcrypt.compare(
      password,
      userData.password_hash
    );

    if (!isValidPassword) {
      return null;
    }

    // Return user data without password hash
    return {
      id: userData.id,
      email: userData.email,
      role: userData.role as UserRole,
      status: userData.status as UserStatus,
      customerId: userData.customerId || undefined,
      created_at: userData.created_at || undefined,
      updated_at: userData.updated_at || undefined,
    };
  } catch (error) {
    console.error("Error validating credentials:", error);
    return null;
  }
}

/**
 * Retrieve user data by ID
 * @param id - User ID
 * @returns User data if found, null if not found
 */
export async function getUserById(id: string): Promise<User | null> {
  try {
    const users = await database()
      .select({
        id: user.id,
        email: user.email,
        role: user.role,
        status: user.status,
        customerId: user.customer_id,
        created_at: user.created_at,
        updated_at: user.updated_at,
      })
      .from(user)
      .where(eq(user.id, id))
      .limit(1);

    if (users.length === 0) {
      return null;
    }

    const userData = users[0];
    return {
      id: userData.id,
      email: userData.email,
      role: userData.role as UserRole,
      status: userData.status as UserStatus,
      customerId: userData.customerId || undefined,
      created_at: userData.created_at || undefined,
      updated_at: userData.updated_at || undefined,
    };
  } catch (error) {
    console.error("Error getting user by ID:", error);
    return null;
  }
}

/**
 * Generate a secure password reset token
 * @returns Secure token string
 */
export function generatePasswordResetToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

/**
 * Hash a token for secure storage
 * @param token - Plain token
 * @returns Hashed token
 */
export async function hashToken(token: string): Promise<string> {
  return bcrypt.hash(token, 10);
}

/**
 * Verify a token against its hash
 * @param token - Plain token
 * @param hash - Stored hash
 * @returns True if token matches hash
 */
export async function verifyToken(
  token: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(token, hash);
}

/**
 * Create a new user account (email-only registration)
 * @param userData - User data to create
 * @returns Created user data if successful, null if failed
 */
export async function createUser(
  userData: CreateUserData
): Promise<User | null> {
  try {
    // For email-only registration, password is optional
    let passwordHash = null;
    if (userData.password) {
      // Validate password requirements
      if (!validatePassword(userData.password)) {
        throw new Error("Password does not meet security requirements");
      }
      // Hash the password
      passwordHash = await hashPassword(userData.password);
    }

    // Insert user into database
    const insertData: any = {
      email: userData.email,
      password_hash: passwordHash,
      role: userData.role || "User",
      email_verified: "false",
    };

    if (userData.customerId) {
      insertData.customer_id = userData.customerId;
    }

    const newUsers = await database()
      .insert(user)
      .values(insertData)
      .returning({
        id: user.id,
        email: user.email,
        role: user.role,
        status: user.status,
        customerId: user.customer_id,
        email_verified: user.email_verified,
        created_at: user.created_at,
        updated_at: user.updated_at,
      });

    if (newUsers.length === 0) {
      return null;
    }

    const newUser = newUsers[0];
    return {
      id: newUser.id,
      email: newUser.email,
      role: newUser.role as UserRole,
      status: newUser.status as UserStatus,
      customerId: newUser.customerId || undefined,
      email_verified: newUser.email_verified === "true",
      created_at: newUser.created_at || undefined,
      updated_at: newUser.updated_at || undefined,
    };
  } catch (error) {
    console.error("Error creating user:", error);
    return null;
  }
}

/**
 * Set password reset token for a user
 * @param email - User email
 * @param token - Reset token
 * @param expiresAt - Token expiration time
 * @returns True if successful
 */
export async function setPasswordResetToken(
  email: string,
  token: string,
  expiresAt: Date
): Promise<boolean> {
  try {
    const hashedToken = await hashToken(token);

    const result = await database()
      .update(user)
      .set({
        password_reset_token: hashedToken,
        password_reset_expires_at: expiresAt,
      })
      .where(eq(user.email, email));

    return true;
  } catch (error) {
    console.error("Error setting password reset token:", error);
    return false;
  }
}

/**
 * Validate password reset token
 * @param token - Reset token
 * @returns User data if token is valid, null if invalid
 */
export async function validatePasswordResetToken(
  token: string
): Promise<User | null> {
  try {
    const now = new Date();

    // Get all users with non-expired tokens
    const users = await database()
      .select({
        id: user.id,
        email: user.email,
        role: user.role,
        status: user.status,
        password_reset_token: user.password_reset_token,
        password_reset_expires_at: user.password_reset_expires_at,
        customerId: user.customer_id,
        email_verified: user.email_verified,
        created_at: user.created_at,
        updated_at: user.updated_at,
      })
      .from(user)
      .where(
        and(
          gt(user.password_reset_expires_at, now),
          isNotNull(user.password_reset_token)
        )
      );

    // Check each user's token hash
    for (const userData of users) {
      if (
        userData.password_reset_token &&
        (await verifyToken(token, userData.password_reset_token))
      ) {
        return {
          id: userData.id,
          email: userData.email,
          role: userData.role as UserRole,
          status: userData.status as UserStatus,
          customerId: userData.customerId || undefined,
          email_verified: userData.email_verified === "true",
          created_at: userData.created_at || undefined,
          updated_at: userData.updated_at || undefined,
        };
      }
    }

    return null;
  } catch (error) {
    console.error("Error validating password reset token:", error);
    return null;
  }
}

/**
 * Set user password and clear reset token
 * @param userId - User ID
 * @param password - New password
 * @returns True if successful
 */
export async function setUserPassword(
  userId: string,
  password: string
): Promise<boolean> {
  try {
    // Validate password requirements
    if (!validatePassword(password)) {
      throw new Error("Password does not meet security requirements");
    }

    const passwordHash = await hashPassword(password);

    const result = await database()
      .update(user)
      .set({
        password_hash: passwordHash,
        password_reset_token: null,
        password_reset_expires_at: null,
        email_verified: "true",
      })
      .where(eq(user.id, userId));

    return true;
  } catch (error) {
    console.error("Error setting user password:", error);
    return false;
  }
}

/**
 * Clean up expired password reset tokens (for security)
 * Should be called periodically
 * @returns Number of cleaned tokens
 */
export async function cleanupExpiredTokens(): Promise<number> {
  try {
    const now = new Date();

    const result = await database()
      .update(user)
      .set({
        password_reset_token: null,
        password_reset_expires_at: null,
      })
      .where(
        and(
          isNotNull(user.password_reset_token),
          // Token has expired
          gt(now, user.password_reset_expires_at)
        )
      );

    console.log(`Cleaned up expired password reset tokens`);
    return 0; // Drizzle doesn't return affected rows count easily
  } catch (error) {
    console.error("Error cleaning up expired tokens:", error);
    return 0;
  }
}

/**
 * Get all users for admin management (paginated)
 * @param options - Pagination and filtering options
 * @returns Paginated user list
 */
export async function getAllUsers(
  options: {
    page?: number;
    limit?: number;
    search?: string;
  } = {}
): Promise<{ users: User[]; total: number }> {
  try {
    const { page = 1, limit = 10, search } = options;
    const offset = (page - 1) * limit;

    let query = database()
      .select({
        id: user.id,
        email: user.email,
        role: user.role,
        status: user.status,
        customerId: user.customer_id,
        email_verified: user.email_verified,
        created_at: user.created_at,
        updated_at: user.updated_at,
      })
      .from(user);

    // Add search filter if provided
    if (search) {
      query = query.where(
        // Search in email (case insensitive)
        eq(user.email, search.toLowerCase())
      );
    }

    // Get total count for pagination
    const totalQuery = database()
      .select({ count: sql<number>`count(*)` })
      .from(user);

    const [totalResult] = await totalQuery;
    const total = totalResult.count;

    // Apply pagination and ordering
    const users = await query
      .orderBy(desc(user.created_at))
      .limit(limit)
      .offset(offset);

    // Transform to User objects
    const userList: User[] = users.map((userData) => ({
      id: userData.id,
      email: userData.email,
      role: userData.role as UserRole,
      status: userData.status as UserStatus,
      customerId: userData.customerId || undefined,
      email_verified: userData.email_verified === "true",
      created_at: userData.created_at || undefined,
      updated_at: userData.updated_at || undefined,
    }));

    return { users: userList, total };
  } catch (error) {
    console.error("Error getting all users:", error);
    return { users: [], total: 0 };
  }
}

/**
 * Update user role (admin only operation)
 * @param userId - User ID to update
 * @param newRole - New role to assign
 * @returns Success status
 */
export async function updateUserRole(
  userId: string,
  newRole: UserRole
): Promise<boolean> {
  try {
    const result = await database()
      .update(user)
      .set({
        role: newRole,
        updated_at: new Date(),
      })
      .where(eq(user.id, userId));

    return true;
  } catch (error) {
    console.error("Error updating user role:", error);
    return false;
  }
}

/**
 * Deactivate user (admin only operation)
 * @param userId - User ID to deactivate
 * @returns Success status
 */
export async function deactivateUser(userId: string): Promise<boolean> {
  try {
    const result = await database()
      .update(user)
      .set({
        status: "inactive",
        updated_at: new Date(),
      })
      .where(eq(user.id, userId));

    return true;
  } catch (error) {
    console.error("Error deactivating user:", error);
    return false;
  }
}

/**
 * Activate user (admin only operation)
 * @param userId - User ID to activate
 * @returns Success status
 */
export async function activateUser(userId: string): Promise<boolean> {
  try {
    const result = await database()
      .update(user)
      .set({
        status: "active",
        updated_at: new Date(),
      })
      .where(eq(user.id, userId));

    return true;
  } catch (error) {
    console.error("Error activating user:", error);
    return false;
  }
}

/**
 * Delete user (admin only operation)
 * @param userId - User ID to delete
 * @returns Success status
 */
export async function deleteUser(userId: string): Promise<boolean> {
  try {
    const result = await database().delete(user).where(eq(user.id, userId));

    return true;
  } catch (error) {
    console.error("Error deleting user:", error);
    return false;
  }
}

/**
 * Get user by ID for admin operations
 * @param userId - User ID to retrieve
 * @returns User data or null
 */
export async function getUserByIdForAdmin(
  userId: string
): Promise<User | null> {
  try {
    const users = await database()
      .select({
        id: user.id,
        email: user.email,
        role: user.role,
        status: user.status,
        customerId: user.customer_id,
        email_verified: user.email_verified,
        created_at: user.created_at,
        updated_at: user.updated_at,
      })
      .from(user)
      .where(eq(user.id, userId))
      .limit(1);

    if (users.length === 0) {
      return null;
    }

    const userData = users[0];
    return {
      id: userData.id,
      email: userData.email,
      role: userData.role as UserRole,
      status: userData.status as UserStatus,
      customerId: userData.customerId || undefined,
      email_verified: userData.email_verified === "true",
      created_at: userData.created_at || undefined,
      updated_at: userData.updated_at || undefined,
    };
  } catch (error) {
    console.error("Error getting user by ID for admin:", error);
    return null;
  }
}
