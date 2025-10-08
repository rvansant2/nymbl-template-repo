/**
 * Database Seed File
 *
 * This file seeds the database with sample data for development and testing.
 *
 * SEED LOGIN CREDENTIALS:
 * ======================
 *
 * Admin User:
 *   Email: admin@company.com
 *   Password: SecurePass123!
 *   Role: Admin
 *
 * Manager User:
 *   Email: manager@company.com
 *   Password: SecurePass123!
 *   Role: PowerUser
 *
 * Regular User:
 *   Email: user@company.com
 *   Password: SecurePass123!
 *   Role: User
 *
 * All passwords are hashed using bcrypt before storage.
 *
 * To run this seed file:
 *   npm run db:seed
 *
 * WARNING: This will clear all existing data in the database!
 */

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import bcrypt from "bcrypt";
import { user, customer, product, order, order_product } from "./schema";

// Initialize database connection
const connectionString = process.env.DATABASE_URL!;
if (!connectionString) {
  throw new Error("DATABASE_URL environment variable is required");
}

const client = postgres(connectionString, { prepare: false });
const db = drizzle(client);

async function seed() {
  console.log("🌱 Seeding database...");

  try {
    // Clear existing data in reverse dependency order
    console.log("🧹 Clearing existing data...");
    await db.delete(order_product);
    await db.delete(order);
    await db.delete(product);
    await db.delete(user);
    await db.delete(customer);

    // Hash password for seeding
    const hashedPassword = await bcrypt.hash("SecurePass123!", 10);

    // Seed users
    console.log("👥 Seeding users...");
    const users = await db
      .insert(user)
      .values([
        {
          email: "admin@company.com",
          password_hash: hashedPassword,
          role: "Admin",
          status: "active",
          email_verified: "true",
        },
        {
          email: "manager@company.com",
          password_hash: hashedPassword,
          role: "PowerUser",
          status: "active",
          email_verified: "true",
        },
        {
          email: "user@company.com",
          password_hash: hashedPassword,
          role: "User",
          status: "active",
          email_verified: "true",
        },
      ])
      .returning();

    // Seed customers
    console.log("🏢 Seeding customers...");
    const customers = await db
      .insert(customer)
      .values([
        {
          name: "Acme Corporation",
          email: "contact@acme.com",
        },
        {
          name: "TechStart Inc",
          email: "orders@techstart.com",
        },
        {
          name: "Global Solutions Ltd",
          email: "procurement@globalsolutions.com",
        },
        {
          name: "Innovate Labs",
          email: "purchasing@innovatelabs.com",
        },
        {
          name: "Prime Industries",
          email: "orders@primeindustries.com",
        },
      ])
      .returning();

    // Seed products
    console.log("📦 Seeding products...");
    const products = await db
      .insert(product)
      .values([
        {
          name: "Premium Widget Pro",
          description:
            "High-performance industrial widget with advanced features and extended warranty",
          price: "299.99",
          category: "Industrial Equipment",
          status: "active",
        },
        {
          name: "Basic Widget Standard",
          description:
            "Reliable basic widget for everyday industrial applications",
          price: "149.99",
          category: "Industrial Equipment",
          status: "active",
        },
        {
          name: "Advanced Gadget Suite",
          description:
            "Complete gadget suite with monitoring and analytics capabilities",
          price: "499.99",
          category: "Technology Solutions",
          status: "active",
        },
        {
          name: "Compact Tool Kit",
          description:
            "Essential toolkit for maintenance and repair operations",
          price: "89.99",
          category: "Tools & Accessories",
          status: "active",
        },
        {
          name: "Enterprise Software License",
          description:
            "Annual software license for enterprise-grade applications",
          price: "999.99",
          category: "Software",
          status: "active",
        },
        {
          name: "Deluxe Support Package",
          description:
            "Premium support package with 24/7 assistance and priority response",
          price: "249.99",
          category: "Services",
          status: "active",
        },
        {
          name: "Economy Widget Basic",
          description:
            "Cost-effective basic widget for budget-conscious applications",
          price: "79.99",
          category: "Industrial Equipment",
          status: "inactive",
        },
        {
          name: "Professional Consulting Day",
          description: "One day of professional consulting services",
          price: "1200.00",
          category: "Services",
          status: "active",
        },
      ])
      .returning();

    // Seed orders
    console.log("📋 Seeding orders...");
    const orders = await db
      .insert(order)
      .values([
        {
          customer_id: customers[0].id, // Acme Corporation
          order_number: "ORD-2024-001",
          description: "Initial order for industrial equipment upgrade",
          total_amount: "449.98", // 299.99 + 149.99
          status: "completed",
          ship_date: "2024-01-15",
        },
        {
          customer_id: customers[1].id, // TechStart Inc
          order_number: "ORD-2024-002",
          description: "Technology solutions implementation",
          total_amount: "499.99", // Advanced Gadget Suite
          status: "processing",
          ship_date: "2024-01-20",
        },
        {
          customer_id: customers[2].id, // Global Solutions Ltd
          order_number: "ORD-2024-003",
          description: "Annual software license renewal",
          total_amount: "999.99", // Enterprise Software License
          status: "pending",
        },
        {
          customer_id: customers[3].id, // Innovate Labs
          order_number: "ORD-2024-004",
          description: "Complete toolkit and support package",
          total_amount: "339.98", // 89.99 + 249.99
          status: "shipped",
          ship_date: "2024-01-18",
        },
        {
          customer_id: customers[4].id, // Prime Industries
          order_number: "ORD-2024-005",
          description: "Consulting and premium support services",
          total_amount: "1449.99", // 1200.00 + 249.99
          status: "completed",
          ship_date: "2024-01-12",
        },
        {
          customer_id: customers[0].id, // Acme Corporation
          order_number: "ORD-2024-006",
          description: "Additional equipment for expansion",
          total_amount: "299.99", // Premium Widget Pro
          status: "pending",
        },
      ])
      .returning();

    // Seed order_product relationships
    console.log("🔗 Seeding order-product relationships...");
    await db.insert(order_product).values([
      // Order 1: Premium Widget Pro + Basic Widget Standard
      {
        order_id: orders[0].id,
        product_id: products[0].id, // Premium Widget Pro
        quantity: 1,
      },
      {
        order_id: orders[0].id,
        product_id: products[1].id, // Basic Widget Standard
        quantity: 1,
      },
      // Order 2: Advanced Gadget Suite
      {
        order_id: orders[1].id,
        product_id: products[2].id, // Advanced Gadget Suite
        quantity: 1,
      },
      // Order 3: Enterprise Software License
      {
        order_id: orders[2].id,
        product_id: products[4].id, // Enterprise Software License
        quantity: 1,
      },
      // Order 4: Compact Tool Kit + Deluxe Support Package
      {
        order_id: orders[3].id,
        product_id: products[3].id, // Compact Tool Kit
        quantity: 1,
      },
      {
        order_id: orders[3].id,
        product_id: products[5].id, // Deluxe Support Package
        quantity: 1,
      },
      // Order 5: Professional Consulting Day + Deluxe Support Package
      {
        order_id: orders[4].id,
        product_id: products[7].id, // Professional Consulting Day
        quantity: 1,
      },
      {
        order_id: orders[4].id,
        product_id: products[5].id, // Deluxe Support Package
        quantity: 1,
      },
      // Order 6: Premium Widget Pro
      {
        order_id: orders[5].id,
        product_id: products[0].id, // Premium Widget Pro
        quantity: 1,
      },
    ]);

    console.log("✅ Database seeded successfully!");
    console.log(`   👥 Created ${users.length} users`);
    console.log(`   🏢 Created ${customers.length} customers`);
    console.log(`   📦 Created ${products.length} products`);
    console.log(`   📋 Created ${orders.length} orders`);
    console.log("   🔗 Created order-product relationships");

    console.log("\n📊 Sample Data Summary:");
    console.log("   Admin user: admin@company.com / SecurePass123!");
    console.log("   Manager user: manager@company.com / SecurePass123!");
    console.log("   Regular user: user@company.com / SecurePass123!");
    console.log("   Total order value across all orders: $3,539.92");
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    throw error;
  } finally {
    await client.end();
  }
}

// Run seeding
seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
