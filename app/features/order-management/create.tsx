import type { Route } from "./+types/create";
import { redirect, useNavigate } from "react-router";
import { createOrder } from "../../../auth/orderService";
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
  Select,
} from "@mantine/core";
import { DateInput } from "@mantine/dates";
import { parseDateString } from "~/utils/date-formatting";

export async function loader({ request }: Route.LoaderArgs) {
  // Get all customers for the dropdown
  const { customers } = await getAllCustomers({ limit: 1000 });

  return { customers };
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const customer_id = formData.get("customer_id") as string;
  const order_number = formData.get("order_number") as string;
  const description = formData.get("description") as string;
  const total_amount = formData.get("total_amount") as string;
  const status = formData.get("status") as string;
  const ship_date_raw = formData.get("ship_date");

  // Convert ship_date to ISO string format if it exists
  let ship_date: string | undefined;
  if (ship_date_raw && ship_date_raw !== "") {
    try {
      const dateObj = new Date(ship_date_raw.toString());
      ship_date = dateObj.toISOString().split("T")[0]; // Format as YYYY-MM-DD
    } catch (e) {
      // If conversion fails, leave it undefined
      ship_date = undefined;
    }
  }

  if (!customer_id || !order_number) {
    return {
      error: "Customer and order number are required",
      values: {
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
        customer_id,
        order_number,
        description,
        total_amount,
        status,
        ship_date,
      },
    };
  }

  // Create order
  const newOrder = await createOrder({
    customer_id,
    order_number,
    description: description || undefined,
    total_amount: total_amount || undefined,
    status: status || "pending",
    ship_date: ship_date || undefined,
  });

  if (!newOrder) {
    return {
      error: "Failed to create order. Order number may already exist.",
      values: {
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

export default function CreateOrder({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const { customers } = loaderData;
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
            <Title order={2}>Create Order</Title>
            <Text c="dimmed">Add a new order to the system</Text>
          </div>
          <Anchor onClick={() => navigate("/order-management")} size="sm">
            ← Back to Orders
          </Anchor>
        </Group>

        {/* Create Form */}
        <Paper shadow="sm" p="xl" withBorder>
          <Title order={4} mb="md">
            Order Details
          </Title>

          <form method="post">
            <Stack gap="md">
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
                defaultValue={actionData?.values?.customer_id || ""}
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
                defaultValue={actionData?.values?.order_number || ""}
                required
                placeholder="e.g., ORD-001"
                description="Must be unique"
              />

              {/* Description */}
              <Textarea
                label="Description"
                name="description"
                defaultValue={actionData?.values?.description || ""}
                placeholder="Enter order description"
                minRows={4}
              />

              {/* Total Amount */}
              <TextInput
                label="Total Amount"
                name="total_amount"
                type="number"
                step="0.01"
                defaultValue={actionData?.values?.total_amount || ""}
                placeholder="0.00"
                leftSection={<Text size="sm">$</Text>}
                description="Enter the total order amount"
              />

              {/* Status */}
              <Select
                label="Status"
                name="status"
                defaultValue={actionData?.values?.status || "pending"}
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
                    : undefined
                }
                placeholder="Select ship date"
                description="Optional: Select the expected ship date"
                clearable
              />

              {/* Actions */}
              <Group gap="sm" mt="md">
                <Button type="submit">Create Order</Button>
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
      </Stack>
    </Container>
  );
}
