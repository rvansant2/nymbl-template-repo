// filepath: 
import {
  uuid,
  pgTable,
  varchar,
  timestamp,
  date,
  text,
  numeric,
  integer,
  pgEnum,
} from "drizzle-orm/pg-core";

// Define enums
export const productStatusEnum = pgEnum("product_status", [
  "active",
  "inactive",
]);

export const user = pgTable("user", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: varchar({ length: 255 }).notNull().unique(),
  password_hash: varchar({ length: 255 }),
  password_reset_token: varchar({ length: 255 }),
  password_reset_expires_at: timestamp(),
  email_verified: varchar({ length: 10 }).default("false"),
  role: varchar({ length: 50 }).default("User").notNull(),
  status: varchar({ length: 20 }).default("active").notNull(),
  customer_id: uuid("customer_id").references(() => customer.id),
  created_at: timestamp().defaultNow(),
  updated_at: timestamp().defaultNow(),
});

export const customer = pgTable("customer", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar({ length: 255 }).notNull(),
  email: varchar({ length: 255 }).notNull().unique(),
  created_at: timestamp().defaultNow(),
  updated_at: timestamp().defaultNow(),
});

export const order = pgTable("order", {
  id: uuid("id").primaryKey().defaultRandom(),
  customer_id: uuid("customer_id")
    .references(() => customer.id)
    .notNull(),
  order_number: varchar({ length: 50 }).notNull().unique(),
  description: text(),
  // existing total_amount left as-is for compatibility
  total_amount: varchar({ length: 50 }), // Using varchar for decimal precision

  // NEW financial columns
  discount_code: varchar({ length: 255 }),
  subtotal: numeric({ precision: 12, scale: 2 }),
  tax_rate: numeric({ precision: 5, scale: 2 }),
  tax_amount: numeric({ precision: 12, scale: 2 }),
  discount_type: varchar({ length: 64 }),
  discount_value: numeric({ precision: 12, scale: 2 }),
  discount_amount: numeric({ precision: 12, scale: 2 }),

  status: varchar({ length: 50 }).default("pending"),
  ship_date: date(),
  created_at: timestamp().defaultNow(),
  updated_at: timestamp().defaultNow(),
});

export const product = pgTable("product", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text(),
  description: text(),
  price: numeric({ precision: 10, scale: 2 }), // Money type for currency precision
  category: text(),
  status: productStatusEnum().default("active").notNull(),
  created_at: timestamp().defaultNow(),
  updated_at: timestamp().defaultNow(),
});

export const order_product = pgTable("order_product", {
  id: uuid("id").primaryKey().defaultRandom(),
  order_id: uuid("order_id")
    .references(() => order.id)
    .notNull(),
  product_id: uuid("product_id")
    .references(() => product.id)
    .notNull(),
  quantity: integer("quantity").notNull(),
  created_at: timestamp().defaultNow(),
  updated_at: timestamp().defaultNow(),
});

// Define enum types for TypeScript
export type UserRole = "User" | "PowerUser" | "Admin";
export type ProductStatus = "active" | "inactive";