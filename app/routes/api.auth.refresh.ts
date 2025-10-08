import { refreshToken as refreshTokenUtil } from "../../auth";

import type { Route } from "./+types/api.auth.refresh";

export async function action({ request }: Route.ActionArgs) {
  if (request.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  try {
    // Extract refresh token from HttpOnly cookie
    const cookies = request.headers.get("cookie") || "";
    const refreshTokenCookie = cookies
      .split(";")
      .find((c) => c.trim().startsWith("refresh_token="));

    if (!refreshTokenCookie) {
      return Response.json(
        { error: "No refresh token found" },
        { status: 401 }
      );
    }

    const refreshToken = refreshTokenCookie.split("=")[1];

    if (!refreshToken) {
      return Response.json({ error: "Invalid refresh token" }, { status: 401 });
    }

    const result = await refreshTokenUtil(refreshToken);

    if (!result.success) {
      return Response.json(
        { error: result.error || "Invalid refresh token" },
        { status: 401 }
      );
    }

    // Return new tokens and set new HttpOnly refresh cookie
    const response = Response.json({
      accessToken: result.accessToken,
    });

    // Set new refresh token cookie
    response.headers.set(
      "Set-Cookie",
      `refresh_token=${result.refreshToken}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${7 * 24 * 60 * 60}`
    );

    return response;
  } catch (error) {
    console.error("Token refresh error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function loader({ request }: Route.LoaderArgs) {
  return Response.json({ error: "Method not allowed" }, { status: 405 });
}
