# Authentication System Plan

## Overview

This document outlines the modular authentication system for the New Arsenal application. The system follows a clean architecture pattern with clear separation of concerns, making it secure, testable, and maintainable.

## Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   userService   │    │    signJwt      │    │   verifyJwt     │
│                 │    │                 │    │                 │
│ • Credential    │    │ • Pure JWT      │    │ • JWT           │
│   validation    │◄──►│   signing       │◄──►│   verification  │
│ • User DB ops   │    │ • Token         │    │ • User data     │
│ • Password      │    │   creation      │    │   retrieval     │
│   hashing       │    │                 │    │ • Token refresh │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         ▲                       ▲                       ▲
         └───────────────────────┼───────────────────────┘
                                 ▼
                       ┌─────────────────┐
                       │     index       │
                       │                 │
                       │ • Authentication│
                       │   orchestrator  │
                       │ • Main API      │
                       └─────────────────┘
```

## Module Responsibilities

### userService.ts

**Purpose**: Handle all user-related database operations and credential validation

**Functions**:

- `validateCredentials(email, password)` - Validate user credentials against database
- `getUserById(id)` - Retrieve user data by ID
- `createUser(userData)` - Create new user accounts
- `hashPassword(password)` - Hash passwords using bcrypt

**Dependencies**: Database context, bcrypt

### signJwt.ts

**Purpose**: Pure JWT token creation and signing

**Functions**:

- `signJwt(payload, expiresIn?)` - Create and sign JWT tokens
- `signRefreshToken(payload)` - Create refresh tokens with longer expiry

**Dependencies**: jsonwebtoken, JWT_SECRET env var

**Note**: This module does NOT handle user authentication - it only signs tokens

### verifyJwt.ts

**Purpose**: JWT token verification and user data retrieval

**Functions**:

- `verifyJwt(token)` - Verify JWT token and extract payload
- `getUserFromToken(token)` - Verify token and fetch user data
- `isTokenExpired(token)` - Check if token is expired
- `refreshToken(refreshToken)` - Handle token refresh logic

**Dependencies**: jsonwebtoken, userService, JWT_SECRET env var

### index.ts

**Purpose**: Main authentication orchestrator and public API

**Functions**:

- `authenticate(email, password)` - Complete login flow
- `verify(token)` - Verify token and return user data
- `register(userData)` - User registration flow
- `logout(token)` - Token revocation (if implemented)

**Dependencies**: All other auth modules

## Database Schema

### User Table

```sql
CREATE TABLE "user" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "email" varchar(255) NOT NULL UNIQUE,
  "password_hash" varchar(255) NOT NULL,
  "customer_id" uuid REFERENCES "customer"("id"),
  "created_at" timestamp DEFAULT NOW(),
  "updated_at" timestamp DEFAULT NOW()
);
```

### Relationships

- User ↔ Customer (optional): One user can be linked to one customer
- User → Orders: Through customer relationship

## Authentication Flow

### Login Process

```
1. User submits email + password
2. index.authenticate() called
3. userService.validateCredentials()
   ├── Query user by email
   ├── Verify password hash
   └── Return user data or null
4. signJwt.signJwt() creates token
5. Return { token, user }
```

### Token Verification Process

```
1. Request includes Authorization header
2. verifyJwt.verifyJwt() called
3. Verify JWT signature
4. Extract payload (userId, email, etc.)
5. userService.getUserById() fetches fresh user data
6. Return { valid: true, user, payload }
```

## Security Considerations

### Password Security

- bcrypt with salt rounds (12+ recommended)
- No plain text password storage
- Minimum password requirements:
  - At least 8 characters long
  - At least one uppercase letter (A-Z)
  - At least one number (0-9)
  - At least one special character (!@#$%^&\*)

### JWT Security

- Strong, random JWT_SECRET (256+ bits)
- Reasonable token expiration (24 hours for access, 7 days for refresh)
- HTTPS only in production
- Token revocation strategy (future enhancement)

### Rate Limiting

- Consider implementing rate limiting for:
  - Login attempts
  - Token verification requests
  - Password reset requests

## Usage Examples

### Basic Authentication

```typescript
import { authenticate, verify } from "~/auth";

// Login user
const result = await authenticate("user@example.com", "password123");
// Returns: { token: "jwt_token", user: { id, email, customerId } }

// Verify token in protected route
const userData = await verify(request.headers.authorization);
// Returns: { valid: true, user: {...}, payload: {...} }
```

### API Integration

```typescript
// In your route handlers
app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await authenticate(email, password);
    res.json(result);
  } catch (error) {
    res.status(401).json({ error: "Invalid credentials" });
  }
});

// Protected route middleware
app.get("/api/profile", async (req, res) => {
  try {
    const auth = req.headers.authorization?.replace("Bearer ", "");
    const result = await verify(auth);

    if (!result.valid) {
      return res.status(401).json({ error: "Invalid token" });
    }

    res.json({ user: result.user });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});
```

## Environment Variables

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/database

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_min_256_bits
JWT_ACCESS_EXPIRES_IN=24h
JWT_REFRESH_EXPIRES_IN=7d

# Security
BCRYPT_ROUNDS=12
```

## Future Enhancements

### Phase 1 (Immediate)

- [ ] Implement userService.ts
- [ ] Implement signJwt.ts
- [ ] Implement verifyJwt.ts
- [ ] Create database migration for user table
- [ ] Add environment variable validation

### Phase 2 (Short Term)

- [ ] User registration functionality
- [ ] Password reset via email
- [ ] Token refresh mechanism
- [ ] Rate limiting implementation

### Phase 3 (Long Term)

- [ ] Multi-factor authentication (MFA)
- [ ] Social login integration
- [ ] Session management
- [ ] Audit logging
- [ ] Token blacklisting/revocation

## Testing Strategy

### Unit Tests

- Test each module in isolation
- Mock database calls and external dependencies
- Test error conditions and edge cases

### Integration Tests

- Test complete authentication flows
- Test database integration
- Test token lifecycle management

### Security Testing

- Test for common vulnerabilities (timing attacks, etc.)
- Validate JWT handling
- Test password hashing strength

## Dependencies

### Runtime Dependencies

- `bcrypt` - Password hashing
- `jsonwebtoken` - JWT operations
- `drizzle-orm` - Database operations (already installed)

### Development Dependencies

- `@types/bcrypt` - TypeScript types for bcrypt
- `@types/jsonwebtoken` - TypeScript types for jsonwebtoken

## Implementation Notes

### Error Handling

- Consistent error messages (don't leak sensitive info)
- Proper HTTP status codes
- Structured error responses

### Logging

- Log authentication attempts (without sensitive data)
- Log token verification failures
- Monitor for suspicious activity

### Performance

- Database query optimization
- JWT verification caching (if needed)
- Connection pooling for database

---

_This plan provides a solid foundation for a secure, scalable authentication system. Each module has clear responsibilities, making the system easy to test, maintain, and extend._
