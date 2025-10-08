import type { Route } from "./+types/health";

export async function loader({ request }: Route.LoaderArgs) {
  if (request.method !== "GET") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  try {
    // Simple health check - could be extended to check database connections, etc.
    return Response.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      service: "nymbl-arsenal",
    });
  } catch (error) {
    console.error("Health check error:", error);
    return Response.json(
      {
        status: "unhealthy",
        timestamp: new Date().toISOString(),
        service: "nymbl-arsenal",
        error: "Internal server error",
      },
      { status: 500 }
    );
  }
}

export async function action({ request }: Route.ActionArgs) {
  return Response.json({ error: "Method not allowed" }, { status: 405 });
}
