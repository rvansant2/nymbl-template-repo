# Authentication System

This directory contains a complete, modular authentication system for the New Arsenal application with secure email-only registration flow.

## Quick Start

### 1. Environment Variables

Create a `.env` file in the project root with the following variables:

```env
# Database Configuration
DATABASE_URL=postgresql://user:password@localhost:5432/new_arsenal

# Authentication Configuration
JWT_SECRET=your_super_secret_jwt_key_here_min_32_characters_long
JWT_ACCESS_EXPIRES_IN=24h
JWT_REFRESH_EXPIRES_IN=7d
BCRYPT_ROUNDS=12

# Email Configuration (for password setup emails)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
SMTP_FROM=noreply@newarsenal.com
FRONTEND_URL=http://localhost:3000
```

### 2. Database Migration

Run the database migration to create the user table:

```bash
npm run db:migrate
```

### 3. Basic Usage

```typescript
import {
  authenticate,
  verify,
  register,
  initiatePasswordSetup,
  completePasswordSetup,
} from "./auth";

// Email-only registration (new flow)
const registrationResult = await register("user@example.com");
if (registrationResult.success) {
  // User account created, now send password setup email
  const setupResult = await initiatePasswordSetup("user@example.com");
  if (setupResult.success) {
    // Email sent with secure link to set password
    console.log("Password setup email sent");
  }
}

// Complete password setup (from email link)
const passwordResult = await completePasswordSetup(token, "SecurePass123!");
if (passwordResult.success) {
  console.log("Password set successfully, user can now login");
}

// Login user (existing flow)
const loginResult = await authenticate("user@example.com", "SecurePass123!");
if (loginResult.success) {
  console.log("Access token:", loginResult.token);
  console.log("Refresh token:", loginResult.refreshToken);
}

// Verify token in middleware
const verifyResult = await verify(request.headers.authorization);
if (verifyResult.valid) {
  console.log("User:", verifyResult.user);
}
```

## API Reference

### `authenticate(email, password)`

Authenticates a user with email and password.

**Returns:** `AuthenticationResult`

```typescript
{
  success: boolean;
  token?: string;           // Access token (24h)
  refreshToken?: string;    // Refresh token (7d)
  user?: User;             // User data
  error?: string;          // Error message if failed
}
```

### `verify(token)`

Verifies a JWT token and returns user data.

**Parameters:**

- `token`: JWT token (can include "Bearer " prefix)

**Returns:** `VerificationResult`

```typescript
{
  valid: boolean;
  user?: User;            // Fresh user data from database
  error?: string;         // Error message if invalid
}
```

### `register(email)`

Registers a new user account with email-only registration.

**Parameters:**

- `email`: User email address

**Returns:** `RegistrationResult`

```typescript
{
  success: boolean;
  user?: User;            // User record (no password set yet)
  error?: string;
}
```

### `initiatePasswordSetup(email)`

Generates a secure password setup token and sends email to user.

**Parameters:**

- `email`: User email address

**Returns:** `{ success: boolean; token?: string; error?: string }`

### `completePasswordSetup(token, password)`

Completes the password setup process using the secure token.

**Parameters:**

- `token`: Secure token from email link
- `password`: User password (must meet security requirements)

**Returns:** `PasswordSetupResult`

```typescript
{
  success: boolean;
  error?: string;
}
```

### `refreshToken(refreshToken)`

Refreshes an access token using a valid refresh token.

**Returns:** `TokenRefreshResult`

```typescript
{
  success: boolean;
  accessToken?: string;   // New access token
  refreshToken?: string;  // New refresh token
  user?: User;           // Updated user data
  error?: string;
}
```

## Password Requirements

Passwords must meet the following requirements:

- At least 8 characters long
- At least one uppercase letter (A-Z)
- At least one number (0-9)
- At least one special character (!@#$%^&\*)

## Security Features

### Password Security

- **bcrypt Password Hashing**: Passwords are hashed with configurable salt rounds (default: 12)
- **Strong Password Requirements**: Length, uppercase, numbers, and special characters
- **Secure Token Generation**: Cryptographically secure password setup tokens
- **Token Expiry**: 24-hour expiry on password setup links
- **One-Time Use**: Tokens are invalidated after successful password setup

### Authentication Security

- **JWT Tokens**: Secure token-based authentication with configurable expiration
- **Token Refresh**: Automatic token refresh mechanism
- **Input Validation**: Email format and password strength validation
- **Environment Validation**: Startup validation of security configuration

### Email Security

- **Professional Templates**: Branded email templates for password setup
- **Secure Links**: Tamper-proof password setup URLs
- **Email Verification**: Automatic email verification on password setup
- **Token Cleanup**: Automatic cleanup of expired tokens

## Architecture

The authentication system is built with a modular architecture:

- **userService.ts**: Database operations and credential validation
- **signJwt.ts**: JWT token creation and signing
- **verifyJwt.ts**: JWT token verification and user retrieval
- **index.ts**: Main authentication orchestrator
- **config.ts**: Environment validation and configuration

## Client-Side Integration

The authentication system includes complete client-side integration with hybrid token storage:

### Security-First Token Storage Strategy

- **Access Tokens**: Stored in localStorage (24h expiry)
- **Refresh Tokens**: Stored in HttpOnly cookies (7d expiry)
- **Automatic Refresh**: Seamless token renewal
- **Secure Logout**: Complete token cleanup
- **XSS Protection**: Refresh tokens immune to JavaScript attacks
- **CSRF Protection**: HttpOnly cookies prevent CSRF attacks

### Client-Side Usage

```typescript
import { AuthClient } from "~/utils/auth-client";

// Check if user is authenticated
const isLoggedIn = AuthClient.isAuthenticated();

// Get current user info
const user = AuthClient.getCurrentUser();

// Get authorization header for API calls
const authHeader = AuthClient.getAuthHeader();

// Make authenticated requests
const response = await AuthClient.authenticatedFetch("/api/protected-data");

// Logout user
await AuthClient.logout();
```

### Available Routes

- **Registration Page**: `/auth/register` - Email-only registration form
- **Password Setup Page**: `/auth/changepassword` - Secure password creation (via email link)
- **Login Page**: `/auth/login` - Standard email/password authentication
- **Token Refresh API**: `/api/auth/refresh` - Automatic token refresh
- **Logout API**: `/api/auth/logout` - Secure logout with token cleanup

## Error Handling

All authentication functions return structured results with success/error states:

```typescript
// Success
{ success: true, user: {...}, token: "..." }

// Error
{ success: false, error: "Invalid credentials" }
```

## Express.js Integration Example

```typescript
import express from "express";
import { authenticate, verify } from "./auth";

const app = express();

// Login endpoint
app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await authenticate(email, password);

    if (result.success) {
      res.json({
        token: result.token,
        refreshToken: result.refreshToken,
        user: result.user,
      });
    } else {
      res.status(401).json({ error: result.error });
    }
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// Protected route middleware
async function requireAuth(req, res, next) {
  try {
    const token = req.headers.authorization?.replace("Bearer ", "");
    const result = await verify(token);

    if (result.valid) {
      req.user = result.user;
      next();
    } else {
      res.status(401).json({ error: "Invalid token" });
    }
  } catch (error) {
    res.status(500).json({ error: "Authentication error" });
  }
}

// Protected route
app.get("/api/profile", requireAuth, (req, res) => {
  res.json({ user: req.user });
});
```

## Testing

The authentication system is designed to be easily testable:

```typescript
import {
  authenticate,
  register,
  initiatePasswordSetup,
  completePasswordSetup,
} from "./auth";

// Test email-only registration flow
describe("User Registration", () => {
  test("should register new user with email only", async () => {
    const result = await register("test@example.com");

    expect(result.success).toBe(true);
    expect(result.user?.email).toBe("test@example.com");
    expect(result.user?.email_verified).toBe(false);
  });

  test("should complete password setup", async () => {
    // First register user
    await register("test@example.com");

    // Initiate password setup
    const setupResult = await initiatePasswordSetup("test@example.com");
    expect(setupResult.success).toBe(true);
    expect(setupResult.token).toBeDefined();

    // Complete password setup
    const passwordResult = await completePasswordSetup(
      setupResult.token!,
      "TestPass123!"
    );
    expect(passwordResult.success).toBe(true);

    // User should now be able to login
    const loginResult = await authenticate("test@example.com", "TestPass123!");
    expect(loginResult.success).toBe(true);
  });
});
```
