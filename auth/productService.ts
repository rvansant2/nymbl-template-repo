import { eq, desc, sql, and, like } from "drizzle-orm";
import { database } from "../database/context";
import { product } from "../database/schema";

/**
 * Product service for handling all product-related database operations.
 *
 * This module handles:
 * - Product database operations
 * - Product creation and retrieval
 * - Product listing with pagination and search
 */

export interface Product {
  id: string;
  name: string | null;
  description: string | null;
  price: string | null;
  category: string | null;
  status: "active" | "inactive";
  created_at?: Date;
  updated_at?: Date;
}

export interface CreateProductData {
  name: string;
  description?: string;
  price?: string;
  category?: string;
  status?: "active" | "inactive";
}

export interface UpdateProductData {
  name?: string;
  description?: string;
  price?: string;
  category?: string;
  status?: "active" | "inactive";
}

/**
 * Get all products with pagination and search
 * @param options - Pagination and filtering options
 * @returns Paginated product list
 */
export async function getAllProducts(
  options: {
    page?: number;
    limit?: number;
    search?: string;
  } = {}
): Promise<{ products: Product[]; total: number }> {
  try {
    const { page = 1, limit = 10, search } = options;
    const offset = (page - 1) * limit;

    let query = database()
      .select({
        id: product.id,
        name: product.name,
        description: product.description,
        price: product.price,
        category: product.category,
        status: product.status,
        created_at: product.created_at,
        updated_at: product.updated_at,
      })
      .from(product);

    // Add search filter if provided
    if (search) {
      query = query.where(
        and(
          // Search in name or description (case insensitive)
          like(product.name, `%${search}%`),
          like(product.description, `%${search}%`)
        )
      );
    }

    // Get total count for pagination
    const totalQuery = database()
      .select({ count: sql<number>`count(*)` })
      .from(product);

    const [totalResult] = await totalQuery;
    const total = totalResult.count;

    // Apply pagination and ordering
    const products = await query
      .orderBy(desc(product.created_at))
      .limit(limit)
      .offset(offset);

    // Transform to Product objects
    const productList: Product[] = products.map((productData) => ({
      id: productData.id,
      name: productData.name,
      description: productData.description,
      price: productData.price,
      category: productData.category,
      status: productData.status,
      created_at: productData.created_at || undefined,
      updated_at: productData.updated_at || undefined,
    }));

    return { products: productList, total };
  } catch (error) {
    console.error("Error getting all products:", error);
    return { products: [], total: 0 };
  }
}

/**
 * Retrieve product data by ID
 * @param id - Product ID
 * @returns Product data if found, null if not found
 */
export async function getProductById(id: string): Promise<Product | null> {
  try {
    const products = await database()
      .select({
        id: product.id,
        name: product.name,
        description: product.description,
        price: product.price,
        category: product.category,
        status: product.status,
        created_at: product.created_at,
        updated_at: product.updated_at,
      })
      .from(product)
      .where(eq(product.id, id))
      .limit(1);

    if (products.length === 0) {
      return null;
    }

    const productData = products[0];
    return {
      id: productData.id,
      name: productData.name,
      description: productData.description,
      price: productData.price,
      category: productData.category,
      status: productData.status,
      created_at: productData.created_at || undefined,
      updated_at: productData.updated_at || undefined,
    };
  } catch (error) {
    console.error("Error getting product by ID:", error);
    return null;
  }
}

/**
 * Create a new product
 * @param productData - Product data to create
 * @returns Created product data if successful, null if failed
 */
export async function createProduct(
  productData: CreateProductData
): Promise<Product | null> {
  try {
    // Insert product into database
    const newProducts = await database()
      .insert(product)
      .values({
        name: productData.name,
        description: productData.description || null,
        price: productData.price || null,
        category: productData.category || null,
        status: productData.status || "active",
      })
      .returning({
        id: product.id,
        name: product.name,
        description: product.description,
        price: product.price,
        category: product.category,
        status: product.status,
        created_at: product.created_at,
        updated_at: product.updated_at,
      });

    if (newProducts.length === 0) {
      return null;
    }

    const newProduct = newProducts[0];
    return {
      id: newProduct.id,
      name: newProduct.name,
      description: newProduct.description,
      price: newProduct.price,
      category: newProduct.category,
      status: newProduct.status,
      created_at: newProduct.created_at || undefined,
      updated_at: newProduct.updated_at || undefined,
    };
  } catch (error) {
    console.error("Error creating product:", error);
    return null;
  }
}

/**
 * Update product information
 * @param productId - Product ID to update
 * @param updateData - Data to update
 * @returns Success status
 */
export async function updateProduct(
  productId: string,
  updateData: UpdateProductData
): Promise<boolean> {
  try {
    const updateFields: any = {
      updated_at: new Date(),
    };

    if (updateData.name !== undefined) {
      updateFields.name = updateData.name;
    }

    if (updateData.description !== undefined) {
      updateFields.description = updateData.description;
    }

    if (updateData.price !== undefined) {
      updateFields.price = updateData.price;
    }

    if (updateData.category !== undefined) {
      updateFields.category = updateData.category;
    }

    if (updateData.status !== undefined) {
      updateFields.status = updateData.status;
    }

    const result = await database()
      .update(product)
      .set(updateFields)
      .where(eq(product.id, productId));

    return true;
  } catch (error) {
    console.error("Error updating product:", error);
    return false;
  }
}

/**
 * Delete product
 * @param productId - Product ID to delete
 * @returns Success status
 */
export async function deleteProduct(productId: string): Promise<boolean> {
  try {
    const result = await database()
      .delete(product)
      .where(eq(product.id, productId));

    return true;
  } catch (error) {
    console.error("Error deleting product:", error);
    return false;
  }
}

/**
 * Get product statistics
 * @returns Product statistics
 */
export async function getProductStats(): Promise<{
  totalProducts: number;
  activeProducts: number;
  recentProducts: number;
}> {
  try {
    // Total products
    const [totalResult] = await database()
      .select({ count: sql<number>`count(*)` })
      .from(product);

    // Active products
    const [activeResult] = await database()
      .select({ count: sql<number>`count(*)` })
      .from(product)
      .where(eq(product.status, "active"));

    // Products created in the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [recentResult] = await database()
      .select({ count: sql<number>`count(*)` })
      .from(product)
      .where(sql`${product.created_at} >= ${thirtyDaysAgo}`);

    return {
      totalProducts: totalResult.count,
      activeProducts: activeResult.count,
      recentProducts: recentResult.count,
    };
  } catch (error) {
    console.error("Error getting product stats:", error);
    return { totalProducts: 0, activeProducts: 0, recentProducts: 0 };
  }
}
