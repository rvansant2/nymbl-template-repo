import type { Route } from "./+types/home";
import { Title, Text, Paper, Container, Stack, Center, Card, Group, Table, Anchor } from "@mantine/core";
import { Link } from "react-router";
import { db } from "~/database/client";
import { order, order_product, customer, product } from "~/database/schema";
import { sql } from "drizzle-orm";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Home" },
    { name: "description", content: "Welcome home page" },
  ];
}

export type DashboardData = {
  topOrders: Array<{ id: number; order_number: string; total_amount: string; created_at: string }>;
  topCustomers: Array<{ customer_id: number; name: string; total_spent: string }>;
  topProducts: Array<{ product_id: number; name: string; qty_sold: string }>;
};

export async function loader({ request }: Route.LoaderArgs) {
  // Quick, small aggregations for dashboard
  const url = new URL(request.url);
  const days = Math.min(90, Number(url.searchParams.get("days") || 30));
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
  const limit = 5;

  // TODO: Should move the database queries into its own service file.
  const topOrdersQ = db
    .select({
      id: order.id,
      order_number: order.order_number,
      total_amount: order.total_amount,
      created_at: order.created_at,
    })
    .from(order)
    .where(sql`${order.created_at} >= ${since}`)
    // Cast total_amount to numeric for numeric ordering
    .orderBy(sql`CAST(${order.total_amount} AS numeric) DESC`)
    .limit(limit);

  const topCustomersQ = db
    .select({
      customer_id: order.customer_id,
      name: customer.name,
      // Cast before aggregating
      total_spent: sql`SUM(CAST(${order.total_amount} AS numeric))`,
    })
    .from(order)
    .leftJoin(customer, sql`${order.customer_id} = ${customer.id}`)
    .where(sql`${order.created_at} >= ${since}`)
    .groupBy(order.customer_id, customer.name)
    .orderBy(sql`SUM(CAST(${order.total_amount} AS numeric)) DESC`)
    .limit(limit);

  const topProductsQ = db
    .select({
      product_id: order_product.product_id,
      name: product.name,
      qty_sold: sql`SUM(${order_product.quantity})`,
    })
    .from(order_product)
    .leftJoin(product, sql`${order_product.product_id} = ${product.id}`)
    .leftJoin(order, sql`${order_product.order_id} = ${order.id}`)
    .where(sql`${order.created_at} >= ${since}`)
    .groupBy(order_product.product_id, product.name)
    .orderBy(sql`SUM(${order_product.quantity}) DESC`)
    .limit(limit);

  const [topOrders, topCustomers, topProducts] = await Promise.all([topOrdersQ, topCustomersQ, topProductsQ]);

  return { topOrders: topOrders as any, topCustomers: topCustomers as any, topProducts: topProducts as any };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const data = loaderData as DashboardData;

  return (
    <Container size="lg">
      <Stack gap="xl">
        <Center>
          <Title order={1}>Welcome Home</Title>
        </Center>

        <Paper shadow="md" p="xl" radius="md" withBorder>
          <Stack gap="md">
            <Title order={2}>Welcome to your dashboard!</Title>
            <Text c="dimmed" size="lg">
              You're successfully logged in.
            </Text>
          </Stack>
        </Paper>

        <Group grow align="flex-start">
          <Card shadow="sm" p="md">
            <Title order={4}>Top Orders</Title>
            <Table>
              <tbody>
                {(data?.topOrders || []).map((o) => (
                  <tr key={o.id}>
                    <td>
                      <Anchor component={Link} to={`/order-management/view?orderId=${o.id}`}>
                        {o.order_number}
                      </Anchor>
                    </td>
                    <td style={{ textAlign: "right" }}>${parseFloat(String(o.total_amount || 0)).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card>

          <Card shadow="sm" p="md">
            <Title order={4}>Top Customers</Title>
            <Table>
              <tbody>
                {(data?.topCustomers || []).map((c) => (
                  <tr key={c.customer_id}>
                    <td>
                      <Anchor component={Link} to={`/customer-management/view?customerId=${c.customer_id}`}>
                        {c.name}
                      </Anchor>
                    </td>
                    <td style={{ textAlign: "right" }}>${parseFloat(String(c.total_spent || 0)).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card>

          <Card shadow="sm" p="md">
            <Title order={4}>Top Products</Title>
            <Table>
              <tbody>
                {(data?.topProducts || []).map((p) => (
                  <tr key={p.product_id}>
                    <td>
                      <Anchor component={Link} to={`/product-management/view?productId=${p.product_id}`}>
                        {p.name}
                      </Anchor>
                    </td>
                    <td style={{ textAlign: "right" }}>{p.qty_sold}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card>
        </Group>
      </Stack>
    </Container>
  );
}
