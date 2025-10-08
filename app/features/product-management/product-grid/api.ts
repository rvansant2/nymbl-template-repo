import { db } from "~/database/client";
import { product } from "~/database/schema";
import { count, eq } from "drizzle-orm";
import type { Route } from "../+types";

export interface APIResponse {
  data: (typeof product.$inferSelect)[];
  rowCount: number;
}

export async function loader({
  request,
}: Route.LoaderArgs): Promise<APIResponse> {
  const url = new URL(request.url);
  const limit = parseInt(url.searchParams.get("limit") || "10", 10);
  const offset = parseInt(url.searchParams.get("offset") || "0", 10);

  // Get total count and products in parallel
  const [countResult, products] = await Promise.all([
    db.select({ totalCount: count() }).from(product),
    db.select().from(product).limit(limit).offset(offset).orderBy(product.name),
  ]);

  const [{ totalCount }] = countResult;
  return { data: products, rowCount: totalCount };
}

export async function action({ request }: Route.ActionArgs) {
  if (request.method === "PATCH") {
    const body = await request.json();
    const { id, price } = body;

    if (!id || price === undefined) {
      return new Response(JSON.stringify({ error: "Missing id or price" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const parsedPrice = Number(price);

    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      return new Response(JSON.stringify({ error: "Price must be a positive number" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    try {
      await db
        .update(product)
        .set({ price: parsedPrice.toString() })
        .where(eq(product.id, id));

      return new Response(
        JSON.stringify({
          success: true,
          message: "Price updated successfully",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    } catch (error) {
      console.error("Error updating price:", error);
      return new Response(JSON.stringify({ error: "Failed to update price" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }
  }

  return new Response(JSON.stringify({ error: "Method not allowed" }), {
    status: 405,
    headers: { "Content-Type": "application/json" },
  });
}
