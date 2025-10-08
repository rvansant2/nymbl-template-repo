import type { Route } from "./+types/api.auth.logout";

export async function action({ request }: Route.ActionArgs) {
  if (request.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  try {
    // Clear HttpOnly refresh token cookie
    const response = Response.json({ success: true });

    response.headers.set(
      "Set-Cookie",
      "refresh_token=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0"
    );

    return response;
  } catch (error) {
    console.error("Logout error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function loader({ request }: Route.LoaderArgs) {
  return Response.json({ error: "Method not allowed" }, { status: 405 });
}
