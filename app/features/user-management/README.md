# User Management

Admin-only feature for comprehensive user account management with role-based access control, secure password handling, and user lifecycle operations.

**Features:**

- Admin-restricted access with role-based permissions
- List users with pagination and search by email
- Create users with strong password validation and role assignment
- View, edit user details including roles and customer associations
- Delete users (with proper cleanup)
- Email verification status tracking
- Password reset token management
- Role management (User, PowerUser, Admin)

**Security Features:**

- Admin-only access for all operations
- Strong password requirements (8+ chars, mixed case, numbers, special chars)
- Secure password hashing with bcrypt
- Password reset token generation and validation
- Email verification workflow support

**Data Model:**

- Email (required, unique)
- Password (hashed, validated)
- Role (User/PowerUser/Admin)
- Customer ID (optional association)
- Email verification status
- Password reset tokens (with expiration)
- Created/Updated timestamps

**User Roles:**

- **User**: Basic user permissions
- **PowerUser**: Enhanced permissions for power users
- **Admin**: Full system access and user management

This feature integrates with the authentication middleware and database layer for secure, role-based user administration.
