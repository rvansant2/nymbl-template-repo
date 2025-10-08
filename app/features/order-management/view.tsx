import type { Route } from "./+types/view";
import { useNavigate, Link } from "react-router";
import { getOrderById } from "../../../auth/orderService";
import { getCustomerById } from "../../../auth/customerService";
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

  return { order, customer };
}

export default function ViewOrder({ loaderData }: Route.ComponentProps) {
  const { order, customer } = loaderData;
  const navigate = useNavigate();

  const formatDate = (date: Date | undefined) => {
    if (!date) return "N/A";
    return (
      new Date(date).toLocaleDateString() +
      " at " +
      new Date(date).toLocaleTimeString()
    );
  };

  const formatPrice = (price: string | null | undefined) => {
    if (!price) return "N/A";
    return `$${parseFloat(price).toFixed(2)}`;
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
                  Total Amount
                </Text>
                <Text size="lg" fw={600}>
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
