import type { Route } from "./+types/delete";
import { redirect, useNavigate } from "react-router";
import { getOrderById, deleteOrder } from "../../../auth/orderService";
import { getCustomerById } from "../../../auth/customerService";
import {
  Modal,
  Stack,
  Title,
  Text,
  Button,
  Group,
  Alert,
  ThemeIcon,
  Center,
  Checkbox,
  Box,
  Badge,
} from "@mantine/core";
import { FaTriangleExclamation } from "react-icons/fa6";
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

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const orderId = formData.get("orderId") as string;
  const confirmDelete = formData.get("confirmDelete") as string;

  if (!orderId) {
    return {
      error: "Order ID is required",
    };
  }

  // Only proceed if user confirmed deletion
  if (confirmDelete !== "yes") {
    return {
      error: "Deletion must be confirmed",
    };
  }

  // Delete the order
  const success = await deleteOrder(orderId);

  if (!success) {
    return {
      error: "Failed to delete order",
    };
  }

  // Redirect back to order management
  return redirect("/order-management");
}

export default function DeleteOrderModal({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const { order, customer } = loaderData;
  const navigate = useNavigate();

  const handleCancel = () => {
    navigate(-1); // Go back to previous page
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
    <Modal
      opened={true}
      onClose={handleCancel}
      title="Delete Order"
      centered
      size="md"
    >
      <Stack gap="md">
        {/* Warning Icon */}
        <Center>
          <ThemeIcon color="red" size={64} radius="xl" variant="light">
            <FaTriangleExclamation size={32} />
          </ThemeIcon>
        </Center>

        {/* Warning Message */}
        <Box style={{ textAlign: "center" }}>
          <Title order={4} mb="xs">
            Are you sure you want to delete this order?
          </Title>
          <Text size="sm" c="dimmed">
            This action cannot be undone. This will permanently delete the order
            and remove all associated data.
          </Text>
        </Box>

        {/* Order Details */}
        <Alert color="gray" title="Order Details">
          <Stack gap="xs">
            <Group justify="space-between">
              <Text size="sm" fw={500}>
                Order Number:
              </Text>
              <Text size="sm">{order.order_number || "N/A"}</Text>
            </Group>
            <Group justify="space-between">
              <Text size="sm" fw={500}>
                Customer:
              </Text>
              <Text size="sm">{customer?.name || "N/A"}</Text>
            </Group>
            <Group justify="space-between">
              <Text size="sm" fw={500}>
                Total Amount:
              </Text>
              <Text size="sm">{formatPrice(order.total_amount)}</Text>
            </Group>
            <Group justify="space-between">
              <Text size="sm" fw={500}>
                Status:
              </Text>
              <Badge color={getStatusColor(order.status)}>
                {order.status || "pending"}
              </Badge>
            </Group>
            <Group justify="space-between">
              <Text size="sm" fw={500}>
                Ship Date:
              </Text>
              <Text size="sm">{formatDateOnly(order.ship_date)}</Text>
            </Group>
            <Group justify="space-between">
              <Text size="sm" fw={500}>
                Order ID:
              </Text>
              <Text size="xs" ff="monospace">
                {order.id}
              </Text>
            </Group>
          </Stack>
        </Alert>

        {/* Error Message */}
        {actionData?.error && (
          <Alert color="red" title="Error">
            {actionData.error}
          </Alert>
        )}

        {/* Confirmation Form */}
        <form method="post">
          <Stack gap="md">
            <input type="hidden" name="orderId" value={order.id} />

            {/* Confirmation Checkbox */}
            <Checkbox
              id="confirmDelete"
              name="confirmDelete"
              value="yes"
              label="I understand this action cannot be undone"
            />

            {/* Actions */}
            <Group gap="sm" grow>
              <Button type="submit" color="red">
                Delete Order
              </Button>
              <Button type="button" onClick={handleCancel} variant="default">
                Cancel
              </Button>
            </Group>
          </Stack>
        </form>
      </Stack>
    </Modal>
  );
}
