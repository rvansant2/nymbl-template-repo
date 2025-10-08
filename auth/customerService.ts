import { eq, desc, sql, and, like } from "drizzle-orm";
import { database } from "../database/context";
import { customer, user } from "../database/schema";

/**
 * Customer service for handling all customer-related database operations.
 *
 * This module handles:
 * - Customer database operations
 * - Customer creation and retrieval
 * - Customer listing with pagination and search
 */

export interface Customer {
  id: string;
  name: string;
  email: string;
  created_at?: Date;
  updated_at?: Date;
}

export interface CreateCustomerData {
  name: string;
  email: string;
}

export interface UpdateCustomerData {
  name?: string;
  email?: string;
}

/**
 * Get all customers with pagination and search
 * @param options - Pagination and filtering options
 * @returns Paginated customer list
 */
export async function getAllCustomers(
  options: {
    page?: number;
    limit?: number;
    search?: string;
  } = {}
): Promise<{ customers: Customer[]; total: number }> {
  try {
    const { page = 1, limit = 10, search } = options;
    const offset = (page - 1) * limit;

    let query = database()
      .select({
        id: customer.id,
        name: customer.name,
        email: customer.email,
        created_at: customer.created_at,
        updated_at: customer.updated_at,
      })
      .from(customer);

    // Add search filter if provided
    if (search) {
      query = query.where(
        and(
          // Search in name or email (case insensitive)
          like(customer.name, `%${search}%`),
          like(customer.email, `%${search}%`)
        )
      );
    }

    // Get total count for pagination
    const totalQuery = database()
      .select({ count: sql<number>`count(*)` })
      .from(customer);

    const [totalResult] = await totalQuery;
    const total = totalResult.count;

    // Apply pagination and ordering
    const customers = await query
      .orderBy(desc(customer.created_at))
      .limit(limit)
      .offset(offset);

    // Transform to Customer objects
    const customerList: Customer[] = customers.map((customerData) => ({
      id: customerData.id,
      name: customerData.name,
      email: customerData.email,
      created_at: customerData.created_at || undefined,
      updated_at: customerData.updated_at || undefined,
    }));

    return { customers: customerList, total };
  } catch (error) {
    console.error("Error getting all customers:", error);
    return { customers: [], total: 0 };
  }
}

/**
 * Retrieve customer data by ID
 * @param id - Customer ID
 * @returns Customer data if found, null if not found
 */
export async function getCustomerById(id: string): Promise<Customer | null> {
  try {
    const customers = await database()
      .select({
        id: customer.id,
        name: customer.name,
        email: customer.email,
        created_at: customer.created_at,
        updated_at: customer.updated_at,
      })
      .from(customer)
      .where(eq(customer.id, id))
      .limit(1);

    if (customers.length === 0) {
      return null;
    }

    const customerData = customers[0];
    return {
      id: customerData.id,
      name: customerData.name,
      email: customerData.email,
      created_at: customerData.created_at || undefined,
      updated_at: customerData.updated_at || undefined,
    };
  } catch (error) {
    console.error("Error getting customer by ID:", error);
    return null;
  }
}

/**
 * Create a new customer
 * @param customerData - Customer data to create
 * @returns Created customer data if successful, null if failed
 */
export async function createCustomer(
  customerData: CreateCustomerData
): Promise<Customer | null> {
  try {
    // Insert customer into database
    const newCustomers = await database()
      .insert(customer)
      .values({
        name: customerData.name,
        email: customerData.email,
      })
      .returning({
        id: customer.id,
        name: customer.name,
        email: customer.email,
        created_at: customer.created_at,
        updated_at: customer.updated_at,
      });

    if (newCustomers.length === 0) {
      return null;
    }

    const newCustomer = newCustomers[0];
    return {
      id: newCustomer.id,
      name: newCustomer.name,
      email: newCustomer.email,
      created_at: newCustomer.created_at || undefined,
      updated_at: newCustomer.updated_at || undefined,
    };
  } catch (error) {
    console.error("Error creating customer:", error);
    return null;
  }
}

/**
 * Update customer information
 * @param customerId - Customer ID to update
 * @param updateData - Data to update
 * @returns Success status
 */
export async function updateCustomer(
  customerId: string,
  updateData: UpdateCustomerData
): Promise<boolean> {
  try {
    const updateFields: any = {
      updated_at: new Date(),
    };

    if (updateData.name) {
      updateFields.name = updateData.name;
    }

    if (updateData.email) {
      updateFields.email = updateData.email;
    }

    const result = await database()
      .update(customer)
      .set(updateFields)
      .where(eq(customer.id, customerId));

    return true;
  } catch (error) {
    console.error("Error updating customer:", error);
    return false;
  }
}

/**
 * Delete customer (admin only operation)
 * @param customerId - Customer ID to delete
 * @returns Success status
 */
export async function deleteCustomer(customerId: string): Promise<boolean> {
  try {
    // First, update all users associated with this customer to remove the customer_id
    await database()
      .update(user)
      .set({ customer_id: null })
      .where(eq(user.customer_id, customerId));

    // Then delete the customer
    const result = await database()
      .delete(customer)
      .where(eq(customer.id, customerId));

    return true;
  } catch (error) {
    console.error("Error deleting customer:", error);
    return false;
  }
}

/**
 * Get customer statistics
 * @returns Customer statistics
 */
export async function getCustomerStats(): Promise<{
  totalCustomers: number;
  recentCustomers: number;
}> {
  try {
    // Total customers
    const [totalResult] = await database()
      .select({ count: sql<number>`count(*)` })
      .from(customer);

    // Customers created in the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [recentResult] = await database()
      .select({ count: sql<number>`count(*)` })
      .from(customer)
      .where(sql`${customer.created_at} >= ${thirtyDaysAgo}`);

    return {
      totalCustomers: totalResult.count,
      recentCustomers: recentResult.count,
    };
  } catch (error) {
    console.error("Error getting customer stats:", error);
    return { totalCustomers: 0, recentCustomers: 0 };
  }
}
