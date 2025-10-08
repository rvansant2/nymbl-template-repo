import { db } from "~/database/client";
import { order } from "~/database/schema";
import { count } from "drizzle-orm";
import type { Route } from "../+types";

export interface APIResponse {
  data: (typeof order.$inferSelect)[];
  rowCount: number;
}

export async function loader({
  request,
}: Route.LoaderArgs): Promise<APIResponse> {
  const url = new URL(request.url);
  const limit = parseInt(url.searchParams.get("limit") || "10", 10);
  const offset = parseInt(url.searchParams.get("offset") || "0", 10);

  // Get total count and orders in parallel
  const [countResult, orders] = await Promise.all([
    db.select({ totalCount: count() }).from(order),
    db
      .select()
      .from(order)
      .limit(limit)
      .offset(offset)
      .orderBy(order.created_at),
  ]);

  const [{ totalCount }] = countResult;
  return { data: orders, rowCount: totalCount };
}
