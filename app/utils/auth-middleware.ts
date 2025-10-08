import { redirect } from "react-router";
import { verify } from "../../auth";

/**
 * Server-side authentication middleware for React Router loaders
 *
 * Checks for refresh token in HttpOnly cookies and verifies authentication.
 * Redirects to login page if authentication fails.
 *
 * @param request - The Request object from the loader
 * @returns User data if authenticated, throws redirect if not
 *
 * @example
 * ```typescript
 * // In your route loader
 * export async function loader({ request }: Route.LoaderArgs) {
 *   const user = await requireAuth(request);
 *
 *   // User is guaranteed to be authenticated here
 *   return { user };
 * }
 * ```
 */
export async function requireAuth(request: Request) {
  // Check for refresh token in HttpOnly cookie
  const cookies = request.headers.get("cookie") || "";
  const refreshTokenCookie = cookies
    .split(";")
    .find((c) => c.trim().startsWith("refresh_token="));

  if (!refreshTokenCookie) {
    throw redirect("/auth/login");
  }

  const refreshToken = refreshTokenCookie.split("=")[1];

  if (!refreshToken) {
    throw redirect("/auth/login");
  }

  // Verify the refresh token
  const verification = await verify(`Bearer ${refreshToken}`);

  if (!verification.valid) {
    throw redirect("/auth/login");
  }

  return verification.user;
}

/**
 * Optional authentication check for React Router loaders
 *
 * Similar to requireAuth but returns null instead of redirecting if not authenticated.
 * Useful for pages that work for both authenticated and unauthenticated users.
 *
 * @param request - The Request object from the loader
 * @returns User data if authenticated, null if not
 *
 * @example
 * ```typescript
 * // In your route loader
 * export async function loader({ request }: Route.LoaderArgs) {
 *   const user = await checkAuth(request);
 *
 *   // User might be null if not authenticated
 *   return {
 *     user,
 *     isAuthenticated: !!user
 *   };
 * }
 * ```
 */
export async function checkAuth(request: Request) {
  try {
    return await requireAuth(request);
  } catch (error) {
    // If requireAuth throws a redirect, return null instead
    if (error instanceof Response && error.status === 302) {
      return null;
    }
    throw error;
  }
}

/**
 * Role-based authentication check for React Router loaders
 *
 * Checks authentication and verifies user has one of the required roles.
 * Redirects to login if not authenticated, throws 403 if insufficient permissions.
 *
 * @param request - The Request object from the loader
 * @param allowedRoles - Array of roles that are allowed to access this resource
 * @returns User data if authenticated and authorized
 *
 * @example
 * ```typescript
 * // Admin only route
 * export async function loader({ request }: Route.LoaderArgs) {
 *   const user = await requireRole(request, ['Admin']);
 *   return { user };
 * }
 *
 * // Admin or PowerUser route
 * export async function loader({ request }: Route.LoaderArgs) {
 *   const user = await requireRole(request, ['Admin', 'PowerUser']);
 *   return { user };
 * }
 * ```
 */
export async function requireRole(request: Request, allowedRoles: string[]) {
  const user = await requireAuth(request);

  if (!user || !allowedRoles.includes(user.role)) {
    throw new Response("Forbidden", { status: 403 });
  }

  return user;
}

/**
 * Usage Examples:
 *
 * ## Protected Route (requires authentication)
 * ```typescript
 * import { requireAuth } from "~/utils/auth-middleware";
 *
 * export async function loader({ request }: Route.LoaderArgs) {
 *   const user = await requireAuth(request);
 *   return { user };
 * }
 * ```
 *
 * ## Optional Authentication Route
 * ```typescript
 * import { checkAuth } from "~/utils/auth-middleware";
 *
 * export async function loader({ request }: Route.LoaderArgs) {
 *   const user = await checkAuth(request);
 *   return {
 *     user,
 *     showLoginPrompt: !user
 *   };
 * }
 * ```
 *
 * ## Role-based Protected Route
 * ```typescript
 * import { requireRole } from "~/utils/auth-middleware";
 *
 * export async function loader({ request }: Route.LoaderArgs) {
 *   const user = await requireRole(request, ['Admin', 'PowerUser']);
 *   return { user };
 * }
 * ```
 *
 * ## Component Usage
 * ```typescript
 * export default function MyPage({ loaderData }: Route.ComponentProps) {
 *   if (loaderData.user) {
 *     return <div>Welcome {loaderData.user.email} ({loaderData.user.role})!</div>;
 *   }
 *   return <div>Please log in to continue.</div>;
 * }
 * ```
 */
