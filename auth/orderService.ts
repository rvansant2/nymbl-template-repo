import { eq, desc, count } from "drizzle-orm";
import { database } from "../database/context";
import { order, order_product } from "../database/schema";

/**
 * Order service for handling all order-related database operations.
 *
 * This module handles:
 * - Order database operations
 * - Order creation and retrieval
 * - Order listing with pagination
 */

export interface OrderProduct {
  id?: string;
  order_id?: string;
  product_id: string;
  quantity: number;
  created_at?: Date;
  updated_at?: Date;
}

export interface Order {
  id: string;
  customer_id: string;
  order_number: string;
  description?: string | null;
  subtotal?: string | null;
  tax_rate?: number | null;
  tax_amount?: string | null;
  discount_code?: string | null;
  discount_type?: string | null;
  discount_value?: number | null;
  discount_amount?: string | null;
  total_amount?: string | null;
  status?: string | null;
  ship_date?: string | null; // Keep as string to avoid timezone conversion issues
  created_at?: Date;
  updated_at?: Date;
  order_products?: OrderProduct[]; // associated product rows
}

export interface CreateOrderData {
  customer_id: string;
  order_number: string;
  description?: string;
  subtotal?: string;
  tax_rate?: number;
  tax_amount?: string | null;
  discount_code?: string | null;
  discount_type?: string | null;
  discount_value?: number | null;
  discount_amount?: string | null;
  total_amount?: string | null;
  status?: string | null;
  ship_date?: string;
  line_items?: Array<{
    product_id: string;
    quantity: number;
  }>;
}

export interface UpdateOrderData {
  customer_id?: string;
  order_number?: string;
  description?: string;
  subtotal?: string;
  tax_rate?: number;
  tax_amount?: string | null;
  discount_code?: string | null;
  discount_type?: string | null;
  discount_value?: number | null;
  discount_amount?: string | null;
  total_amount?: string | null;
  status?: string | null;
  ship_date?: string;
  line_items?: Array<{
    product_id: string;
    quantity: number;
  }>;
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
        subtotal: order.subtotal,
        tax_rate: order.tax_rate,
        tax_amount: order.tax_amount,
        discount_code: order.discount_code,
        discount_type: order.discount_type,
        discount_value: order.discount_value,
        discount_amount: order.discount_amount,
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
      subtotal: orderData.subtotal,
      tax_rate: typeof orderData.tax_rate === "string"
        ? (orderData.tax_rate !== "" ? Number(orderData.tax_rate) : null)
        : orderData.tax_rate ?? null,
      tax_amount: orderData.tax_amount,
      discount_code: orderData.discount_code,
      discount_type: orderData.discount_type,
      discount_value: typeof orderData.discount_value === "string"
        ? (orderData.discount_value !== "" ? Number(orderData.discount_value) : null)
        : orderData.discount_value ?? null,
      discount_amount: orderData.discount_amount,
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
        subtotal: order.subtotal,
        tax_rate: order.tax_rate,
        tax_amount: order.tax_amount,
        discount_code: order.discount_code,
        discount_type: order.discount_type,
        discount_value: order.discount_value,
        discount_amount: order.discount_amount,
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

    // Load associated order_product rows
    let products: OrderProduct[] = [];
    try {
      const rows = await database()
        .select({
          id: order_product.id,
          order_id: order_product.order_id,
          product_id: order_product.product_id,
          quantity: order_product.quantity,
          created_at: order_product.created_at,
          updated_at: order_product.updated_at,
        })
        .from(order_product)
        .where(eq(order_product.order_id, orderData.id));

      products = rows.map((r: any) => ({
        id: r.id,
        order_id: r.order_id,
        product_id: r.product_id,
        quantity: r.quantity,
        created_at: r.created_at || undefined,
        updated_at: r.updated_at || undefined,
      }));
    } catch (err) {
      // ignore if table not present or other non-fatal error
    }

    return {
      id: orderData.id,
      customer_id: orderData.customer_id,
      order_number: orderData.order_number,
      description: orderData.description,
      subtotal: orderData.subtotal,
      tax_rate: typeof orderData.tax_rate === "string"
        ? (orderData.tax_rate !== "" ? Number(orderData.tax_rate) : null)
        : orderData.tax_rate ?? null,
      tax_amount: orderData.tax_amount,
      discount_code: orderData.discount_code,
      discount_type: orderData.discount_type,
      discount_value: typeof orderData.discount_value === "string"
        ? (orderData.discount_value !== "" ? Number(orderData.discount_value) : null)
        : orderData.discount_value ?? null,
      discount_amount: orderData.discount_amount,
      total_amount: orderData.total_amount,
      status: orderData.status,
      ship_date: orderData.ship_date ? orderData.ship_date.toString() : null,
      created_at: orderData.created_at || undefined,
      updated_at: orderData.updated_at || undefined,
      order_products: products,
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
    // Insert order and order_product rows in a transaction for atomicity
    const result = await database().transaction(async (tx) => {
      const inserted = await tx
        .insert(order)
        .values({
          customer_id: orderData.customer_id,
          order_number: orderData.order_number,
          description: orderData.description || null,
          subtotal: orderData.subtotal ?? null,
          tax_rate: orderData.tax_rate ?? null,
          tax_amount: orderData.tax_amount ?? null,
          discount_code: orderData.discount_code || null,
          discount_type: orderData.discount_type ?? null,
          discount_value: orderData.discount_value ?? null,
          discount_amount: orderData.discount_amount ?? null,
          total_amount: orderData.total_amount || null,
          status: orderData.status || "pending",
          ship_date: orderData.ship_date || null,
        })
        .returning({
          id: order.id,
          customer_id: order.customer_id,
          order_number: order.order_number,
          description: order.description,
          subtotal: order.subtotal,
          tax_rate: order.tax_rate,
          tax_amount: order.tax_amount,
          discount_code: order.discount_code,
          discount_type: order.discount_type,
          discount_value: order.discount_value,
          discount_amount: order.discount_amount,
          total_amount: order.total_amount,
          status: order.status,
          ship_date: order.ship_date,
          created_at: order.created_at,
          updated_at: order.updated_at,
        });

      if (!inserted || inserted.length === 0) {
        throw new Error("Failed to insert order");
      }

      const newOrder = inserted[0];

      let insertedProducts: OrderProduct[] = [];
      if (orderData.line_items && orderData.line_items.length > 0) {
        const values = orderData.line_items.map((li) => ({
          order_id: newOrder.id,
          product_id: li.product_id,
          quantity: li.quantity,
          created_at: new Date(),
          updated_at: new Date(),
        }));

        await tx.insert(order_product).values(values);

        insertedProducts = values.map((v: any) => ({
          id: undefined,
          order_id: v.order_id,
          product_id: v.product_id,
          quantity: v.quantity,
          created_at: v.created_at,
          updated_at: v.updated_at,
        }));
      }

      return {
        id: newOrder.id,
        customer_id: newOrder.customer_id,
        order_number: newOrder.order_number,
        description: newOrder.description,
        subtotal: newOrder.subtotal,
        tax_rate: newOrder.tax_rate ?? null,
        tax_amount: newOrder.tax_amount,
        discount_code: newOrder.discount_code,
        discount_type: newOrder.discount_type,
        discount_value: newOrder.discount_value ?? null,
        discount_amount: newOrder.discount_amount,
        total_amount: newOrder.total_amount,
        status: newOrder.status,
        ship_date: newOrder.ship_date ? newOrder.ship_date.toString() : null,
        created_at: newOrder.created_at || undefined,
        updated_at: newOrder.updated_at || undefined,
        order_products: insertedProducts,
      } as Order;
    });

    return result;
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
    // If line_items present, use transaction to update order and replace order_product rows
    if (updateData.line_items) {
      await database().transaction(async (tx) => {
        const updates: any = { updated_at: new Date() };

        if (updateData.customer_id !== undefined) updates.customer_id = updateData.customer_id;
        if (updateData.order_number !== undefined) updates.order_number = updateData.order_number;
        if (updateData.description !== undefined) updates.description = updateData.description;
        if (updateData.subtotal !== undefined) updates.subtotal = updateData.subtotal;
        if (updateData.tax_rate !== undefined) updates.tax_rate = updateData.tax_rate;
        if (updateData.tax_amount !== undefined) updates.tax_amount = updateData.tax_amount;
        if (updateData.discount_code !== undefined) updates.discount_code = updateData.discount_code;
        if (updateData.discount_type !== undefined) updates.discount_type = updateData.discount_type;
        if (updateData.discount_value !== undefined) updates.discount_value = updateData.discount_value;
        if (updateData.discount_amount !== undefined) updates.discount_amount = updateData.discount_amount;
        if (updateData.total_amount !== undefined) updates.total_amount = updateData.total_amount;
        if (updateData.status !== undefined) updates.status = updateData.status;
        if (updateData.ship_date !== undefined) updates.ship_date = updateData.ship_date || null;

        await tx.update(order).set(updates).where(eq(order.id, orderId));

        // remove existing product associations for this order
        await tx.delete(order_product).where(eq(order_product.order_id, orderId));

        // insert new associations
        if (updateData.line_items && updateData.line_items.length > 0) {
          const values = updateData.line_items.map((li) => ({
            order_id: orderId,
            product_id: li.product_id,
            quantity: li.quantity,
            created_at: new Date(),
            updated_at: new Date(),
          }));
          await tx.insert(order_product).values(values);
        }
      });

      return true;
    } else {
      const updates: any = { updated_at: new Date() };

      if (updateData.customer_id !== undefined) updates.customer_id = updateData.customer_id;
      if (updateData.order_number !== undefined) updates.order_number = updateData.order_number;
      if (updateData.description !== undefined) updates.description = updateData.description;
      if (updateData.subtotal !== undefined) updates.subtotal = updateData.subtotal;
      if (updateData.tax_rate !== undefined) updates.tax_rate = updateData.tax_rate;
      if (updateData.tax_amount !== undefined) updates.tax_amount = updateData.tax_amount;
      if (updateData.discount_code !== undefined) updates.discount_code = updateData.discount_code;
      if (updateData.discount_type !== undefined) updates.discount_type = updateData.discount_type;
      if (updateData.discount_value !== undefined) updates.discount_value = updateData.discount_value;
      if (updateData.discount_amount !== undefined) updates.discount_amount = updateData.discount_amount;
      if (updateData.total_amount !== undefined) updates.total_amount = updateData.total_amount;
      if (updateData.status !== undefined) updates.status = updateData.status;
      if (updateData.ship_date !== undefined) updates.ship_date = updateData.ship_date || null;

      await database().update(order).set(updates).where(eq(order.id, orderId));
      return true;
    }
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
