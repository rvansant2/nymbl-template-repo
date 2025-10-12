import { db } from "~/database/client";
import { order, customer } from "~/database/schema";
import { count } from "drizzle-orm";
import { sql } from "drizzle-orm";
import type { Route } from "../+types";

export interface APIResponse {
  data: (typeof order.$inferSelect)[];
  rowCount: number;
}

export async function loader({
  request,
}: Route.LoaderArgs): Promise<APIResponse> {
  try {
    const url = new URL(request.url);
    const limit = parseInt(url.searchParams.get("limit") || "10", 10);
    const offset = parseInt(url.searchParams.get("offset") || "0", 10);

    // Raw query params
    const qRaw = (url.searchParams.get("q") || "").trim();
    const statusRaw = (url.searchParams.get("status") || "").trim();
    const dateFromRaw = (url.searchParams.get("date_from") || "").trim();
    const dateToRaw = (url.searchParams.get("date_to") || "").trim();
    const sortField = (url.searchParams.get("sort_field") || "").trim();
    const sortDirRaw = (url.searchParams.get("sort_dir") || "asc").toLowerCase();
    const sortDir = sortDirRaw === "desc" ? "DESC" : "ASC";

    // Validate inputs
    const q = qRaw;
    const allowedStatuses = new Set(["pending", "processing", "completed", "cancelled"]);
    const status = allowedStatuses.has(statusRaw) ? statusRaw : "";

    const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;
    const dateFrom = isoDateRegex.test(dateFromRaw) ? dateFromRaw : "";
    const dateTo = isoDateRegex.test(dateToRaw) ? dateToRaw : "";

    // Build WHERE fragments (only add validated values)
    const whereClauses: any[] = [];

    if (q.length > 0) {
      if (/^\d+$/.test(q)) {
        whereClauses.push(sql`${order.id} = ${Number(q)}`);
      } else {
        const like = `%${q}%`;
        whereClauses.push(sql`(
          ${order.order_number} ILIKE ${like}
          OR ${order.description} ILIKE ${like}
          OR ${customer.name} ILIKE ${like}
          OR ${customer.email} ILIKE ${like}
        )`);
      }
    }

    if (status) {
      whereClauses.push(sql`${order.status} = ${status}`);
    }

    if (dateFrom) {
      whereClauses.push(sql`${order.created_at} >= ${dateFrom}`);
    }
    if (dateTo) {
      whereClauses.push(sql`${order.created_at} <= ${dateTo}`);
    }

    let whereFragment: any = null;
    if (whereClauses.length > 0) {
      whereFragment = whereClauses.reduce((acc, cur, idx) =>
        idx === 0 ? cur : sql`${acc} AND ${cur}`
      );
    }

    // Count query (apply join if searching customer fields)
    const countQuery = whereFragment
      ? db
          .select({ totalCount: count() })
          .from(order)
          .leftJoin(customer, sql`${order.customer_id} = ${customer.id}`)
          // @ts-ignore - apply where sql fragment
          .where(whereFragment)
      : db.select({ totalCount: count() }).from(order);

    // Build safe orderBy fragment
    let orderByFragment = sql`${order.created_at} ${sql.raw(sortDir)}`;
    if (sortField) {
      switch (sortField) {
        case "order_number":
          orderByFragment = sql`${order.order_number} ${sql.raw(sortDir)}`;
          break;
        case "total_amount":
          orderByFragment = sql`${order.total_amount} ${sql.raw(sortDir)}`;
          break;
        case "status":
          orderByFragment = sql`${order.status} ${sql.raw(sortDir)}`;
          break;
        case "ship_date":
          orderByFragment = sql`${order.ship_date} ${sql.raw(sortDir)}`;
          break;
        case "created_at":
        default:
          orderByFragment = sql`${order.created_at} ${sql.raw(sortDir)}`;
          break;
      }
    }

    // Data query: explicitly select order columns
    let dataQuery = db
      .select({
        id: order.id,
        order_number: order.order_number,
        customer_id: order.customer_id,
        description: order.description,
        subtotal: order.subtotal,
        tax_rate: order.tax_rate,
        tax_amount: order.tax_amount,
        discount_type: order.discount_type,
        discount_value: order.discount_value,
        discount_code: order.discount_code,
        discount_amount: order.discount_amount,
        total_amount: order.total_amount,
        status: order.status,
        ship_date: order.ship_date,
        created_at: order.created_at,
        updated_at: order.updated_at,
      })
      .from(order)
      .leftJoin(customer, sql`${order.customer_id} = ${customer.id}`)
      .limit(limit)
      .offset(offset);

    if (whereFragment) {
      // @ts-ignore
      (dataQuery as any).where(whereFragment);
    }

    // @ts-ignore
    dataQuery = (dataQuery as any).orderBy(orderByFragment);

    const [countResult, orders] = await Promise.all([countQuery, dataQuery]);

    const [{ totalCount }] = (countResult as any[]) ?? [{ totalCount: 0 }];
    return { data: (orders as any) ?? [], rowCount: totalCount ?? 0 };
  } catch (err) {
    console.error("order-grid loader error:", err);
    // Return empty response instead of crashing the page
    return { data: [], rowCount: 0 };
  }
}
