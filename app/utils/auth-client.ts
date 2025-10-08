/**
 * Client-side authentication utilities for managing JWT tokens
 * Uses hybrid storage: localStorage for access tokens, HttpOnly cookies for refresh tokens
 */

const ACCESS_TOKEN_KEY = "auth_access_token";

export interface AuthUser {
  id: string;
  email: string;
  role: string;
  customerId?: string;
}

interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

interface RefreshResponse {
  accessToken: string;
  refreshToken: string;
}

export class AuthClient {
  // Access Token (localStorage)
  static getAccessToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  }

  static setAccessToken(token: string): void {
    if (typeof window === "undefined") return;
    localStorage.setItem(ACCESS_TOKEN_KEY, token);
  }

  static removeAccessToken(): void {
    if (typeof window === "undefined") return;
    localStorage.removeItem(ACCESS_TOKEN_KEY);
  }

  // Get current user from token
  static getCurrentUser(): AuthUser | null {
    const token = this.getAccessToken();
    if (!token) return null;

    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      return {
        id: payload.userId,
        email: payload.email,
        role: payload.role,
        customerId: payload.customerId,
      };
    } catch {
      return null;
    }
  }

  // Check if user is authenticated
  static isAuthenticated(): boolean {
    const token = this.getAccessToken();
    return token !== null && !this.isTokenExpired(token);
  }

  // Check if token is expired
  static isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      return payload.exp * 1000 < Date.now();
    } catch {
      return true;
    }
  }

  // Refresh tokens using HttpOnly cookie
  static async refreshTokens(): Promise<RefreshResponse | null> {
    try {
      const response = await fetch("/api/auth/refresh", {
        method: "POST",
        credentials: "include", // Include HttpOnly cookies
      });

      if (!response.ok) {
        console.error("Token refresh failed:", response.status);
        return null;
      }

      const data: RefreshResponse = await response.json();
      this.setAccessToken(data.accessToken);

      return data;
    } catch (error) {
      console.error("Token refresh error:", error);
      return null;
    }
  }

  // Logout - clear all tokens
  static async logout(): Promise<void> {
    // Clear localStorage first
    this.removeAccessToken();

    try {
      // Clear HttpOnly cookie by calling logout endpoint
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        console.error("Logout API call failed:", response.status);
      }
    } catch (error) {
      console.error("Logout error:", error);
    }
  }

  // Get authorization header
  static getAuthHeader(): string | null {
    const token = this.getAccessToken();
    return token ? `Bearer ${token}` : null;
  }

  // Make authenticated request with automatic token refresh
  static async authenticatedFetch(
    url: string,
    options: RequestInit = {}
  ): Promise<Response> {
    let token = this.getAccessToken();

    // If no token, try to refresh
    if (!token) {
      const refreshResult = await this.refreshTokens();
      if (refreshResult) {
        token = refreshResult.accessToken;
      }
    }

    // If still no token after refresh, proceed without auth
    if (!token) {
      return fetch(url, options);
    }

    // Check if token is expired
    if (this.isTokenExpired(token)) {
      const refreshResult = await this.refreshTokens();
      if (!refreshResult) {
        // Refresh failed, proceed without auth or handle error
        return fetch(url, options);
      }
      token = refreshResult.accessToken;
    }

    // Make request with fresh token
    const headers = new Headers(options.headers);
    headers.set("Authorization", `Bearer ${token}`);

    return fetch(url, {
      ...options,
      headers,
      credentials: "include",
    });
  }
}

// Export convenience functions
export const getCurrentUser = () => AuthClient.getCurrentUser();
export const isAuthenticated = () => AuthClient.isAuthenticated();
export const logout = () => AuthClient.logout();
export const getAuthHeader = () => AuthClient.getAuthHeader();
export const authenticatedFetch = (url: string, options?: RequestInit) =>
  AuthClient.authenticatedFetch(url, options);
