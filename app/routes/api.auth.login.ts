import type { Route } from "./+types/api.auth.login";

export async function action({ request }: Route.ActionArgs) {
  if (request.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  try {
    const { accessToken, refreshToken } = await request.json();

    if (!accessToken || !refreshToken) {
      return Response.json(
        { error: "Access token and refresh token are required" },
        { status: 400 }
      );
    }

    // Return success response and set HttpOnly refresh token cookie
    const response = Response.json({
      success: true,
      message: "Login session established",
    });

    // Set refresh token as HttpOnly cookie
    response.headers.set(
      "Set-Cookie",
      `refresh_token=${refreshToken}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${7 * 24 * 60 * 60}`
    );

    return response;
  } catch (error) {
    console.error("Login API error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function loader({ request }: Route.LoaderArgs) {
  return Response.json({ error: "Method not allowed" }, { status: 405 });
}
