# Project Overview

## Tech Stack

- **Frontend**: React 19 + React Router v7 with SSR
- **Backend**: Express.js with Node.js
- **Database**: PostgreSQL with DrizzleORM
- **Authentication**: JWT with bcrypt password hashing
- **Styling**: Tailwind CSS v4
- **Email**: Nodemailer for transactional emails

## Folder Structure

```
new-arsenal/
├── app/                    # React Router application
│   ├── features/          # Feature-based modules (see below)
│   ├── routes/            # Auth routes and API endpoints
│   ├── layouts/           # Layout components (main-layout.tsx)
│   ├── components/        # Reusable UI components
│   └── utils/             # Auth middleware and client utilities
├── server/                # Express.js server configuration
├── database/              # Database schema and client configuration
├── drizzle/               # Generated migration files
├── auth/                  # Authentication utilities and email templates
├── email/                 # Email template system
├── scripts/               # Build and deployment scripts
├── storage/               # File storage (if applicable)
└── terraform/             # Infrastructure as code
```

## Feature Organization

Features follow a **granular route pattern** in `app/features/[feature-name]/`:

- `index.tsx` - List/overview page
- `create.tsx` - Create new records
- `edit.tsx` - Edit existing records
- `view.tsx` - View record details
- `delete.tsx` - Delete confirmation/action
- `README.md` - Feature documentation

### Current Features

- **`user-management/`** - Admin-only user account management with role-based access control
- **`customer-management/`** - CRUD operations for customer records with file attachments
- **`product-management/`** - Product catalog and management

## Authentication Flow

1. **Email-only registration** - Users register with email address only
2. **Secure password setup** - 24-hour email links for password creation
3. **JWT tokens**:
   - Access tokens (24h) in localStorage
   - Refresh tokens (7d) in HttpOnly cookies
4. **Role-based access** - Admin, PowerUser, User roles

## Database Schema

- **user** - Authentication with email/password, roles, customer relationships
- **customer** - Customer records with contact information
- **order** - Order management linked to customers

All routes are defined in `app/routes.ts` with clear separation between auth routes and main layout routes.

---

# Best Practices

## Core Principles

### DRY (Don't Repeat Yourself)

- Extract shared logic into `app/utils/` or feature-level utilities
- Reusable UI components live in `app/components/ui/`
- Common authentication logic in `auth/` folder
- Shared database queries should be extracted into repository functions

### SOLID Principles

**Single Responsibility**
- Each route file handles one action (create, edit, view, delete)
- Components should have one clear purpose
- Loaders fetch data, actions handle mutations


**Dependency Inversion**
- Import from abstraction layers (database client, not raw SQL)
- Use DrizzleORM for type-safe database access

### YAGNI (You Aren't Gonna Need It)

- Implement only what's requested - no speculative features
- Don't add abstractions until you need them in multiple places
- Keep components simple until complexity is justified

## Project-Specific Conventions

### File Organization

**Granular Routes Over Monoliths**
- Prefer multiple small route files over one large file with multiple responsibilities
- Each user action should have its own route file
- This makes changes isolated and easier to test

**Co-located Functionality**
- Keep related code together in feature folders
- If a component is only used in one feature, keep it there
- Move to shared components only when used in 2+ features

### Type Safety

- Always use TypeScript types, never `any`
- Leverage DrizzleORM's generated types for database queries
- Define clear interfaces for component props and API responses
- Use React Router's typed loaders and actions

### Security

**Never Expose Secrets**
- Environment variables for sensitive data
- No hardcoded credentials or API keys
- Redact sensitive data in logs

**Validate Inputs**
- Validate all user input on both client and server
- Use role-based access control for protected routes
- Sanitize data before database queries (DrizzleORM handles this)

**Authentication Boundaries**
- Check authentication in loaders before data access
- Verify user roles for protected actions
- Use HttpOnly cookies for refresh tokens (XSS protection)

### Testing

- Write tests for critical business logic
- Test authentication and authorization flows
- Run tests scoped to changed packages/files
- Integration tests for complete user flows

### Commands

Use selective scope when running commands:

```bash
npm run lint              # Lint all
npm run typecheck         # Type check all
npm run test              # Run all tests
npm run dev               # Development server
```

For targeted checks:
- Focus on changed files/packages
- Run only affected tests
- Lint specific directories when possible

## Adding New Features

1. Create folder in `app/features/[feature-name]/`
2. Add route files following the pattern (index, create, edit, view, delete)
3. Create `README.md` documenting the feature
4. Update `app/routes.ts` to register routes
5. Add database schema changes if needed (with migrations)
6. Update this OVERVIEW.md if the feature introduces new patterns

## Maintainability

- **Prefer edits over new files** - Modify existing code when appropriate
- **Keep changes minimal** - Smallest change that satisfies the requirement
- **Document non-obvious decisions** - Add comments for complex logic
- **Update READMEs** - Keep folder documentation current
