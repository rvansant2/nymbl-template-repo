import type { Route } from "./+types/view";
import { useNavigate, Link } from "react-router";
import { getOrderById } from "../../../auth/orderService";
import { getCustomerById } from "../../../auth/customerService";
import { getAllProducts } from "../../../auth/productService";
import {
  Stack,
  Title,
  Text,
  Button,
  Paper,
  Group,
  Avatar,
  SimpleGrid,
  Box,
  Container,
  Anchor,
  Badge,
  Table,
} from "@mantine/core";
import { FaPencil, FaTrash, FaReceipt } from "react-icons/fa6";
import { formatDateOnly } from "~/utils/date-formatting";

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const orderId = url.searchParams.get("orderId");

  if (!orderId) {
    throw new Response("Order ID is required", { status: 400 });
  }

  const order = await getOrderById(orderId);

  if (!order) {
    throw new Response("Order not found", { status: 404 });
  }

  // Get customer information
  const customer = await getCustomerById(order.customer_id);
  // load products so we can show product details for associated items
  const { products } = await getAllProducts({ limit: 1000 });

  return { order, customer, products };
}

export default function ViewOrder({ loaderData }: Route.ComponentProps) {
  const { order, customer, products } = loaderData;
  const navigate = useNavigate();

  const formatDate = (date: Date | undefined) => {
    if (!date) return "N/A";
    return (
      new Date(date).toLocaleDateString() +
      " at " +
      new Date(date).toLocaleTimeString()
    );
  };

  const formatPrice = (val: string | number | null | undefined) => {
    if (val === null || val === undefined) return "N/A";
    const n = Number(val);
    if (Number.isNaN(n)) return "N/A";
    return `$${n.toFixed(2)}`;
  };

  const getStatusColor = (status: string | null | undefined) => {
    switch (status) {
      case "completed":
        return "green";
      case "processing":
        return "blue";
      case "cancelled":
        return "red";
      case "pending":
      default:
        return "yellow";
    }
  };

  return (
    <Container size="lg">
      <Stack gap="lg">
        {/* Header */}
        <Group justify="space-between" align="flex-start">
          <div>
            <Title order={2}>Order Details</Title>
            <Text c="dimmed">View complete order information and details</Text>
          </div>
          <Anchor onClick={() => navigate("/order-management")} size="sm">
            ← Back to Orders
          </Anchor>
        </Group>

        {/* Order Overview Card */}
        <Paper shadow="sm" p="lg" withBorder>
          <Group justify="space-between" align="flex-start">
            <Group>
              <Avatar color="primary" size="lg" radius="xl">
                <FaReceipt size={24} />
              </Avatar>
              <div>
                <Group gap="xs">
                  <Title order={3}>
                    {order.order_number || "Unnamed Order"}
                  </Title>
                  <Badge color={getStatusColor(order.status)}>
                    {order.status || "pending"}
                  </Badge>
                </Group>
                <Text c="dimmed" size="sm">
                  {customer?.name || "Unknown Customer"} (
                  {customer?.email || "N/A"})
                </Text>
              </div>
            </Group>
            <Button
              component={Link}
              to={`/order-management/edit?orderId=${order.id}`}
              leftSection={<FaPencil size={16} />}
            >
              Edit Order
            </Button>
          </Group>
        </Paper>

        {/* Products associated with this order */}
        <Paper shadow="sm" p="md" withBorder>
          <Title order={4} mb="md">
            Products
          </Title>
          {order.order_products && order.order_products.length > 0 ? (
            <Table striped>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Unit Price</th>
                  <th>Quantity</th>
                  <th>Line Total</th>
                </tr>
              </thead>
              <tbody>
                {order.order_products.map((op) => {
                  const p = (products || []).find((x: any) => x.id === op.product_id);
                  const name = p?.name ?? op.product_id;
                  const unitPrice = p?.price ?? p?.unit_price ?? null;
                  const lineTotal =
                    unitPrice != null ? (Number(unitPrice) * (op.quantity || 0)).toFixed(2) : null;

                  return (
                    <tr key={op.id ?? `${op.product_id}-${op.quantity}`}>
                      <td>{name}</td>
                      <td>{unitPrice != null ? `$${Number(unitPrice).toFixed(2)}` : "N/A"}</td>
                      <td>{op.quantity}</td>
                      <td>{lineTotal != null ? `$${lineTotal}` : "N/A"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          ) : (
            <Text c="dimmed">No products associated with this order.</Text>
          )}
        </Paper>

        {/* Detailed Information */}
        <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
          {/* Order Information */}
          <Paper shadow="sm" p="md" withBorder>
            <Title order={4} mb="md">
              Order Information
            </Title>
            <Stack gap="sm">
              <Box>
                <Text size="sm" c="dimmed" fw={500}>
                  Order ID
                </Text>
                <Text size="sm" ff="monospace">
                  {order.id}
                </Text>
              </Box>
              <Box>
                <Text size="sm" c="dimmed" fw={500}>
                  Order Number
                </Text>
                <Text size="sm">{order.order_number || "N/A"}</Text>
              </Box>
              <Box>
                <Text size="sm" c="dimmed" fw={500}>
                  Status
                </Text>
                <Badge color={getStatusColor(order.status)}>
                  {order.status || "pending"}
                </Badge>
              </Box>
              <Box>
                <Text size="sm" c="dimmed" fw={500}>
                  Ship Date
                </Text>
                <Text size="sm">{formatDateOnly(order.ship_date)}</Text>
              </Box>
            </Stack>
          </Paper>

          {/* Customer & Financial Information */}
          <Paper shadow="sm" p="md" withBorder>
            <Title order={4} mb="md">
              Customer & Financial
            </Title>
            <Stack gap="sm">
              <Box>
                <Text size="sm" c="dimmed" fw={500}>
                  Customer Name
                </Text>
                <Text size="sm">{customer?.name || "N/A"}</Text>
              </Box>
              <Box>
                <Text size="sm" c="dimmed" fw={500}>
                  Customer Email
                </Text>
                <Text size="sm">{customer?.email || "N/A"}</Text>
              </Box>

              <Box>
                <Text size="sm" c="dimmed" fw={500}>
                  Pre-discount Subtotal
                </Text>
                <Text size="sm" fw={600}>
                  {formatPrice(order.subtotal)}
                </Text>
              </Box>

              <Box>
                <Text size="sm" c="dimmed" fw={500}>
                  Discount
                </Text>
                <Text size="sm">
                  {order.discount_type
                    ? `${order.discount_type}${order.discount_type === "percentage" && order.discount_value ? ` (${Number(order.discount_value)}%)` : ""}`
                    : "None"}
                </Text>
                <Text size="sm" c="dimmed">
                  Amount: {order.discount_amount ? <span style={{ fontWeight: 600 }}>{formatPrice(order.discount_amount)}</span> : <span>N/A</span>}
                </Text>
                <Text size="sm" c="dimmed">
                  Code: {order.discount_code ? <span style={{ fontWeight: 600 }}>{order.discount_code}</span> : <span>N/A</span>}
                </Text>
              </Box>

              <Box>
                <Text size="sm" c="dimmed" fw={500}>
                  Tax Amount
                </Text>
                <Text size="sm" fw={600}>
                  {formatPrice(order.tax_amount)}
                </Text>
              </Box>

              <Box>
                <Text size="sm" c="dimmed" fw={500}>
                  Grand Total
                </Text>
                <Text size="lg" fw={700}>
                  {formatPrice(order.total_amount)}
                </Text>
              </Box>
            </Stack>
          </Paper>
        </SimpleGrid>

        {/* Description */}
        <Paper shadow="sm" p="md" withBorder>
          <Title order={4} mb="md">
            Description
          </Title>
          <Text size="sm">
            {order.description || "No description available."}
          </Text>
        </Paper>

        {/* Timeline */}
        <Paper shadow="sm" p="md" withBorder>
          <Title order={4} mb="md">
            Timeline
          </Title>
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
            <Box>
              <Text size="sm" c="dimmed" fw={500}>
                Created
              </Text>
              <Text size="sm">{formatDate(order.created_at)}</Text>
            </Box>
            <Box>
              <Text size="sm" c="dimmed" fw={500}>
                Last Updated
              </Text>
              <Text size="sm">{formatDate(order.updated_at)}</Text>
            </Box>
          </SimpleGrid>
        </Paper>

        {/* Quick Actions */}
        <Paper shadow="sm" p="md" withBorder>
          <Title order={4} mb="md">
            Quick Actions
          </Title>
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
            <Button
              component={Link}
              to={`/order-management/edit?orderId=${order.id}`}
              leftSection={<FaPencil size={16} />}
              fullWidth
            >
              Edit Order
            </Button>
            <Button
              component={Link}
              to={`/order-management/delete?orderId=${order.id}`}
              color="red"
              leftSection={<FaTrash size={16} />}
              fullWidth
            >
              Delete Order
            </Button>
          </SimpleGrid>
        </Paper>
      </Stack>
    </Container>
  );
}
