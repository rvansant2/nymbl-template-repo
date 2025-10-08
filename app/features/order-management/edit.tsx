import type { Route } from "./+types/edit";
import { redirect, useNavigate, Link } from "react-router";
import { getOrderById, updateOrder } from "../../../auth/orderService";
import { getAllCustomers } from "../../../auth/customerService";
import {
  Stack,
  Title,
  Text,
  Button,
  TextInput,
  Textarea,
  Paper,
  Group,
  Alert,
  Container,
  Anchor,
  SimpleGrid,
  Box,
  Select,
} from "@mantine/core";
import { DateInput } from "@mantine/dates";
import { parseDateString } from "~/utils/date-formatting";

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

  // Get all customers for the dropdown
  const { customers } = await getAllCustomers({ limit: 1000 });

  return { order, customers };
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const orderId = formData.get("orderId") as string;
  const customer_id = formData.get("customer_id") as string;
  const order_number = formData.get("order_number") as string;
  const description = formData.get("description") as string;
  const total_amount = formData.get("total_amount") as string;
  const status = formData.get("status") as string;
  const ship_date = formData.get("ship_date") as string;

  if (!orderId || !customer_id || !order_number) {
    return {
      error: "Order ID, customer, and order number are required",
      values: {
        orderId,
        customer_id,
        order_number,
        description,
        total_amount,
        status,
        ship_date,
      },
    };
  }

  // Total amount validation
  if (total_amount && isNaN(parseFloat(total_amount))) {
    return {
      error: "Please enter a valid total amount",
      values: {
        orderId,
        customer_id,
        order_number,
        description,
        total_amount,
        status,
        ship_date,
      },
    };
  }

  // Update order
  const success = await updateOrder(orderId, {
    customer_id,
    order_number,
    description: description || undefined,
    total_amount: total_amount || undefined,
    status: status || "pending",
    ship_date: ship_date || undefined,
  });

  if (!success) {
    return {
      error: "Failed to update order",
      values: {
        orderId,
        customer_id,
        order_number,
        description,
        total_amount,
        status,
        ship_date,
      },
    };
  }

  // Redirect back to order management
  return redirect("/order-management");
}

export default function EditOrder({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const { order, customers } = loaderData;
  const navigate = useNavigate();

  // Transform customers for Select component
  const customerOptions = customers.map((customer) => ({
    value: customer.id,
    label: `${customer.name} (${customer.email})`,
  }));

  return (
    <Container size="md">
      <Stack gap="lg">
        {/* Header */}
        <Group justify="space-between" align="flex-start">
          <div>
            <Title order={2}>Edit Order</Title>
            <Text c="dimmed">Update order information and details</Text>
          </div>
          <Anchor onClick={() => navigate("/order-management")} size="sm">
            ← Back to Orders
          </Anchor>
        </Group>

        {/* Order Info Card */}
        <Paper shadow="sm" p="md" withBorder>
          <Title order={4} mb="md">
            Current Order Information
          </Title>
          <SimpleGrid cols={2} spacing="md">
            <Box>
              <Text size="sm" fw={500} c="dimmed">
                Order ID:
              </Text>
              <Text size="sm" ff="monospace">
                {order.id}
              </Text>
            </Box>
            <Box>
              <Text size="sm" fw={500} c="dimmed">
                Created:
              </Text>
              <Text size="sm">
                {order.created_at
                  ? new Date(order.created_at).toLocaleDateString()
                  : "N/A"}
              </Text>
            </Box>
            <Box>
              <Text size="sm" fw={500} c="dimmed">
                Last Updated:
              </Text>
              <Text size="sm">
                {order.updated_at
                  ? new Date(order.updated_at).toLocaleDateString()
                  : "N/A"}
              </Text>
            </Box>
            <Box>
              <Text size="sm" fw={500} c="dimmed">
                Status:
              </Text>
              <Text size="sm">{order.status || "pending"}</Text>
            </Box>
          </SimpleGrid>
        </Paper>

        {/* Edit Form */}
        <Paper shadow="sm" p="xl" withBorder>
          <Title order={4} mb="md">
            Edit Order Details
          </Title>

          <form method="post">
            <Stack gap="md">
              {/* Hidden Order ID */}
              <input type="hidden" name="orderId" value={order.id} />

              {/* Error Message */}
              {actionData?.error && (
                <Alert color="red" title="Error">
                  {actionData.error}
                </Alert>
              )}

              {/* Customer Selection */}
              <Select
                label="Customer"
                name="customer_id"
                defaultValue={
                  actionData?.values?.customer_id || order.customer_id
                }
                data={customerOptions}
                searchable
                required
                placeholder="Select a customer"
                description="Choose the customer for this order"
              />

              {/* Order Number */}
              <TextInput
                label="Order Number"
                name="order_number"
                defaultValue={
                  actionData?.values?.order_number || order.order_number || ""
                }
                required
                placeholder="Enter order number"
              />

              {/* Description */}
              <Textarea
                label="Description"
                name="description"
                defaultValue={
                  actionData?.values?.description || order.description || ""
                }
                placeholder="Enter order description"
                minRows={4}
              />

              {/* Total Amount */}
              <TextInput
                label="Total Amount"
                name="total_amount"
                type="number"
                step="0.01"
                defaultValue={
                  actionData?.values?.total_amount || order.total_amount || ""
                }
                placeholder="0.00"
                leftSection={<Text size="sm">$</Text>}
                description="Enter the total order amount"
              />

              {/* Status */}
              <Select
                label="Status"
                name="status"
                defaultValue={
                  actionData?.values?.status || order.status || "pending"
                }
                data={[
                  { value: "pending", label: "Pending" },
                  { value: "processing", label: "Processing" },
                  { value: "completed", label: "Completed" },
                  { value: "cancelled", label: "Cancelled" },
                ]}
                required
              />

              {/* Ship Date */}
              <DateInput
                label="Ship Date"
                name="ship_date"
                defaultValue={
                  actionData?.values?.ship_date
                    ? parseDateString(actionData.values.ship_date)
                    : parseDateString(order.ship_date)
                }
                placeholder="Select ship date"
                description="Optional: Select the expected ship date"
                clearable
              />

              {/* Actions */}
              <Group gap="sm" mt="md">
                <Button type="submit">Update Order</Button>
                <Button
                  type="button"
                  variant="default"
                  onClick={() => navigate("/order-management")}
                >
                  Cancel
                </Button>
              </Group>
            </Stack>
          </form>
        </Paper>

        {/* Additional Actions */}
        <Paper shadow="sm" p="md" withBorder>
          <Title order={4} mb="md">
            Additional Actions
          </Title>
          <Button
            component={Link}
            to={`/order-management/view?orderId=${order.id}`}
            variant="default"
            fullWidth
          >
            View Order Details
          </Button>
        </Paper>
      </Stack>
    </Container>
  );
}
