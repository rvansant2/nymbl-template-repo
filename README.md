# New Arsenal

## Running Locally

### Environment Variables

Create a `.env` file in the root directory with the following environment variables:

```env
# Application Environment
NODE_ENV=development

# Database Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/database_name

# Frontend URL
FRONTEND_URL=http://localhost:3000

# SMTP Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=your-email@gmail.com

# JWT Authentication
JWT_SECRET=your_super_secret_jwt_key_here_minimum_32_characters_long
JWT_ACCESS_EXPIRES_IN=24h
JWT_REFRESH_EXPIRES_IN=7d
BCRYPT_ROUNDS=12
```

### Required Environment Variables

- **`NODE_ENV`**: Application environment (`development` or `production`)
- **`DATABASE_URL`**: PostgreSQL connection string
- **`FRONTEND_URL`**: Base URL for the frontend application
- **`SMTP_HOST`**: SMTP server hostname for email delivery
- **`SMTP_PORT`**: SMTP server port (587 for TLS)
- **`SMTP_SECURE`**: Whether to use TLS encryption (`false` for port 587)
- **`SMTP_USER`**: SMTP authentication username
- **`SMTP_PASS`**: SMTP authentication password
- **`SMTP_FROM`**: Default email sender address
- **`JWT_SECRET`**: Secret key for JWT token signing (minimum 32 characters)
- **`JWT_ACCESS_EXPIRES_IN`**: Access token expiration time
- **`JWT_REFRESH_EXPIRES_IN`**: Refresh token expiration time
- **`BCRYPT_ROUNDS`**: Number of bcrypt hashing rounds for password security

### Setup and Run

```bash
npm i
npm run dev
```

The app will be available at `http://localhost:3000`.

## Authentication

Secure JWT-based authentication system with enterprise-grade security and email-only registration:

### Registration Flow

- **Email-Only Registration**: Users register with just their email address
- **Secure Password Setup**: 24-hour email links for password creation
- **Professional Email Templates**: Welcome messages with setup instructions
- **Token Security**: Cryptographically secure tokens with expiry enforcement
- **One-Time Use**: Password setup links are invalidated after use

### Token Management

- **Access Tokens**: 24-hour expiry stored in localStorage
- **Refresh Tokens**: 7-day expiry stored in HttpOnly cookies
- **XSS Protection**: Refresh tokens immune to JavaScript attacks
- **CSRF Protection**: HttpOnly cookies prevent cross-site request forgery
- **Automatic Refresh**: Seamless token renewal without user intervention

### Routes

- **Registration**: `/auth/register` - Email-only registration form
- **Password Setup**: `/auth/changepassword` - Secure password creation page
- **Login**: `/auth/login` - Standard email/password login

## Core Features

The `app/features/` folder contains the core business functionality of the application, organized around the principle of **co-located concerns**. Each feature is self-contained with its own components, routes, and business logic.

### Feature Organization Pattern

Each feature follows a consistent, granular structure designed for maintainability and separation of concerns:

```
features/
├── feature-name/
│   ├── index.tsx          # Main feature page with list/overview
│   ├── create.tsx         # Create new records
│   ├── edit.tsx           # Edit existing records
│   ├── view.tsx           # View record details
│   ├── delete.tsx         # Delete confirmation/action
│   └── README.md          # Feature documentation
```

### Current Features (Examples)

- **`customer-management/`**: Complete CRUD operations for customer records with search, pagination, and validation
- **`user-management/`**: Admin-only user account management with role-based access control and secure password handling

### Design Principles

1. **Granular Routes**: Each action (create, edit, view, delete) gets its own route file, avoiding monolithic components with multiple responsibilities

2. **Co-located Functionality**: All related code (components, loaders, actions, types) lives together in the feature folder

3. **Single Responsibility**: Each file handles one specific action or view, making it easier to:
   - Find code related to a specific feature
   - Make changes with confidence they're isolated
   - Test individual pieces of functionality
   - Debug issues without affecting other features

4. **Maintainability**: When something needs to change, you can be reasonably certain the impact is contained within that feature's folder

### Route Integration

Features are integrated into the main routing structure in `app/routes.ts`, where each feature's files are mapped to specific URL paths. This keeps the routing configuration clean and organized by feature area.

### Adding New Features

To add a new feature:

1. Create a new folder under `app/features/`
2. Add the necessary route files following the pattern above
3. Update `app/routes.ts` to include the new routes
4. Create a README.md documenting the feature's purpose and functionality

This architecture promotes clean, maintainable code that's easy to extend and modify without unintended side effects.

## Database

PostgreSQL database with DrizzleORM and secure user management:

- **User Table**: Email/password authentication with bcrypt hashing, password reset tokens, and email verification
- **Customer Table**: Customer information with UUID relationships
- **Order Table**: Order management linked to customers
- **Token Security**: Secure password reset tokens with 24-hour expiry
- **Migrations**: Automated schema management with Drizzle Kit
- **Type Safety**: Full TypeScript integration with generated types

## Styling

This template uses CSS modules and custom CSS variables for styling. You can use whatever CSS framework you prefer.

---

Based on the [React Router node-postgres template](https://github.com/remix-run/react-router-templates/tree/main/node-postgres).
