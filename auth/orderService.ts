import { eq, desc, count } from "drizzle-orm";
import { database } from "../database/context";
import { order } from "../database/schema";

/**
 * Order service for handling all order-related database operations.
 *
 * This module handles:
 * - Order database operations
 * - Order creation and retrieval
 * - Order listing with pagination
 */

export interface Order {
  id: string;
  customer_id: string;
  order_number: string;
  description?: string | null;
  total_amount?: string | null;
  status?: string | null;
  ship_date?: string | null; // Keep as string to avoid timezone conversion issues
  created_at?: Date;
  updated_at?: Date;
}

export interface CreateOrderData {
  customer_id: string;
  order_number: string;
  description?: string;
  total_amount?: string;
  status?: string;
  ship_date?: string;
}

export interface UpdateOrderData {
  customer_id?: string;
  order_number?: string;
  description?: string;
  total_amount?: string;
  status?: string;
  ship_date?: string;
}

/**
 * Get all orders with pagination
 * @param options - Pagination options
 * @returns Paginated order list
 */
export async function getAllOrders(
  options: {
    page?: number;
    limit?: number;
  } = {}
): Promise<{ orders: Order[]; total: number }> {
  try {
    const { page = 1, limit = 10 } = options;
    const offset = (page - 1) * limit;

    // Get total count for pagination
    const totalQuery = database().select({ count: count() }).from(order);

    const [totalResult] = await totalQuery;
    const total = totalResult?.count || 0;

    // Apply pagination and ordering
    const orders = await database()
      .select({
        id: order.id,
        customer_id: order.customer_id,
        order_number: order.order_number,
        description: order.description,
        total_amount: order.total_amount,
        status: order.status,
        ship_date: order.ship_date,
        created_at: order.created_at,
        updated_at: order.updated_at,
      })
      .from(order)
      .orderBy(desc(order.created_at))
      .limit(limit)
      .offset(offset);

    // Transform to Order objects
    const orderList: Order[] = orders.map((orderData) => ({
      id: orderData.id,
      customer_id: orderData.customer_id,
      order_number: orderData.order_number,
      description: orderData.description,
      total_amount: orderData.total_amount,
      status: orderData.status,
      ship_date: orderData.ship_date ? orderData.ship_date.toString() : null,
      created_at: orderData.created_at || undefined,
      updated_at: orderData.updated_at || undefined,
    }));

    return { orders: orderList, total };
  } catch (error) {
    console.error("Error getting all orders:", error);
    return { orders: [], total: 0 };
  }
}

/**
 * Retrieve order data by ID
 * @param id - Order ID
 * @returns Order data if found, null if not found
 */
export async function getOrderById(id: string): Promise<Order | null> {
  try {
    const orders = await database()
      .select({
        id: order.id,
        customer_id: order.customer_id,
        order_number: order.order_number,
        description: order.description,
        total_amount: order.total_amount,
        status: order.status,
        ship_date: order.ship_date,
        created_at: order.created_at,
        updated_at: order.updated_at,
      })
      .from(order)
      .where(eq(order.id, id));

    if (orders.length === 0) {
      return null;
    }

    const orderData = orders[0];
    return {
      id: orderData.id,
      customer_id: orderData.customer_id,
      order_number: orderData.order_number,
      description: orderData.description,
      total_amount: orderData.total_amount,
      status: orderData.status,
      ship_date: orderData.ship_date ? orderData.ship_date.toString() : null,
      created_at: orderData.created_at || undefined,
      updated_at: orderData.updated_at || undefined,
    };
  } catch (error) {
    console.error("Error getting order by id:", error);
    return null;
  }
}

/**
 * Create a new order
 * @param orderData - Order data to create
 * @returns Created order data if successful, null if failed
 */
export async function createOrder(
  orderData: CreateOrderData
): Promise<Order | null> {
  try {
    // Insert order into database
    const newOrders = await database()
      .insert(order)
      .values({
        customer_id: orderData.customer_id,
        order_number: orderData.order_number,
        description: orderData.description || null,
        total_amount: orderData.total_amount || null,
        status: orderData.status || "pending",
        ship_date: orderData.ship_date || null,
      })
      .returning({
        id: order.id,
        customer_id: order.customer_id,
        order_number: order.order_number,
        description: order.description,
        total_amount: order.total_amount,
        status: order.status,
        ship_date: order.ship_date,
        created_at: order.created_at,
        updated_at: order.updated_at,
      });

    if (newOrders.length === 0) {
      return null;
    }

    const newOrder = newOrders[0];
    return {
      id: newOrder.id,
      customer_id: newOrder.customer_id,
      order_number: newOrder.order_number,
      description: newOrder.description,
      total_amount: newOrder.total_amount,
      status: newOrder.status,
      ship_date: newOrder.ship_date ? newOrder.ship_date.toString() : null,
      created_at: newOrder.created_at || undefined,
      updated_at: newOrder.updated_at || undefined,
    };
  } catch (error) {
    console.error("Error creating order:", error);
    return null;
  }
}

/**
 * Update order information
 * @param orderId - Order ID to update
 * @param updateData - Data to update
 * @returns Success status
 */
export async function updateOrder(
  orderId: string,
  updateData: UpdateOrderData
): Promise<boolean> {
  try {
    const updates: any = {
      updated_at: new Date(),
    };

    if (updateData.customer_id !== undefined) {
      updates.customer_id = updateData.customer_id;
    }
    if (updateData.order_number !== undefined) {
      updates.order_number = updateData.order_number;
    }
    if (updateData.description !== undefined) {
      updates.description = updateData.description;
    }
    if (updateData.total_amount !== undefined) {
      updates.total_amount = updateData.total_amount;
    }
    if (updateData.status !== undefined) {
      updates.status = updateData.status;
    }
    if (updateData.ship_date !== undefined) {
      updates.ship_date = updateData.ship_date || null;
    }

    await database().update(order).set(updates).where(eq(order.id, orderId));

    return true;
  } catch (error) {
    console.error("Error updating order:", error);
    return false;
  }
}

/**
 * Delete an order
 * @param orderId - Order ID to delete
 * @returns Success status
 */
export async function deleteOrder(orderId: string): Promise<boolean> {
  try {
    await database().delete(order).where(eq(order.id, orderId));
    return true;
  } catch (error) {
    console.error("Error deleting order:", error);
    return false;
  }
}
