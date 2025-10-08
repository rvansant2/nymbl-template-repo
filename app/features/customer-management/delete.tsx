import type { Route } from "./+types/delete";
import { redirect, useNavigate } from "react-router";
import { getCustomerById, deleteCustomer } from "../../../auth/customerService";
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
} from "@mantine/core";
import { FaTriangleExclamation } from "react-icons/fa6";

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const customerId = url.searchParams.get("customerId");

  if (!customerId) {
    throw new Response("Customer ID is required", { status: 400 });
  }

  const customer = await getCustomerById(customerId);

  if (!customer) {
    throw new Response("Customer not found", { status: 404 });
  }

  return { customer };
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const customerId = formData.get("customerId") as string;
  const confirmDelete = formData.get("confirmDelete") as string;

  if (!customerId) {
    return {
      error: "Customer ID is required",
    };
  }

  // Only proceed if user confirmed deletion
  if (confirmDelete !== "yes") {
    return {
      error: "Deletion must be confirmed",
    };
  }

  // Delete the customer
  const success = await deleteCustomer(customerId);

  if (!success) {
    return {
      error: "Failed to delete customer",
    };
  }

  // Redirect back to customer management
  return redirect("/customer-management");
}

export default function DeleteCustomerModal({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const { customer } = loaderData;
  const navigate = useNavigate();

  const handleCancel = () => {
    navigate(-1); // Go back to previous page
  };

  return (
    <Modal
      opened={true}
      onClose={handleCancel}
      title="Delete Customer"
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
            Are you sure you want to delete this customer?
          </Title>
          <Text size="sm" c="dimmed">
            This action cannot be undone. This will permanently delete the
            customer and remove all associated data.
          </Text>
        </Box>

        {/* Customer Details */}
        <Alert color="gray" title="Customer Details">
          <Stack gap="xs">
            <Group justify="space-between">
              <Text size="sm" fw={500}>
                Name:
              </Text>
              <Text size="sm">{customer.name}</Text>
            </Group>
            <Group justify="space-between">
              <Text size="sm" fw={500}>
                Email:
              </Text>
              <Text size="sm">{customer.email}</Text>
            </Group>
            <Group justify="space-between">
              <Text size="sm" fw={500}>
                Customer ID:
              </Text>
              <Text size="xs" ff="monospace">
                {customer.id}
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
            <input type="hidden" name="customerId" value={customer.id} />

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
                Delete Customer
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
