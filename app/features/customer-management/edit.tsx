import type { Route } from "./+types/edit";
import { redirect, useNavigate, Link } from "react-router";
import { getCustomerById, updateCustomer } from "../../../auth/customerService";
import {
  Stack,
  Title,
  Text,
  Button,
  TextInput,
  Paper,
  Group,
  Alert,
  Container,
  Anchor,
  SimpleGrid,
  Box,
} from "@mantine/core";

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
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;

  if (!customerId || !name || !email) {
    return {
      error: "Customer ID, name, and email are required",
      values: { customerId, name, email },
    };
  }

  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return {
      error: "Please enter a valid email address",
      values: { customerId, name, email },
    };
  }

  // Update customer
  const success = await updateCustomer(customerId, { name, email });

  if (!success) {
    return {
      error: "Failed to update customer",
      values: { customerId, name, email },
    };
  }

  // Redirect back to customer management
  return redirect("/customer-management");
}

export default function EditCustomer({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const { customer } = loaderData;
  const navigate = useNavigate();

  return (
    <Container size="md">
      <Stack gap="lg">
        {/* Header */}
        <Group justify="space-between" align="flex-start">
          <div>
            <Title order={2}>Edit Customer</Title>
            <Text c="dimmed">Update customer information and details</Text>
          </div>
          <Anchor onClick={() => navigate("/customer-management")} size="sm">
            ← Back to Customers
          </Anchor>
        </Group>

        {/* Customer Info Card */}
        <Paper shadow="sm" p="md" withBorder>
          <Title order={4} mb="md">
            Current Customer Information
          </Title>
          <SimpleGrid cols={2} spacing="md">
            <Box>
              <Text size="sm" fw={500} c="dimmed">
                Customer ID:
              </Text>
              <Text size="sm" ff="monospace">
                {customer.id}
              </Text>
            </Box>
            <Box>
              <Text size="sm" fw={500} c="dimmed">
                Created:
              </Text>
              <Text size="sm">
                {customer.created_at
                  ? new Date(customer.created_at).toLocaleDateString()
                  : "N/A"}
              </Text>
            </Box>
            <Box>
              <Text size="sm" fw={500} c="dimmed">
                Last Updated:
              </Text>
              <Text size="sm">
                {customer.updated_at
                  ? new Date(customer.updated_at).toLocaleDateString()
                  : "N/A"}
              </Text>
            </Box>
          </SimpleGrid>
        </Paper>

        {/* Edit Form */}
        <Paper shadow="sm" p="xl" withBorder>
          <Title order={4} mb="md">
            Edit Customer Details
          </Title>

          <form method="post">
            <Stack gap="md">
              {/* Hidden Customer ID */}
              <input type="hidden" name="customerId" value={customer.id} />

              {/* Error Message */}
              {actionData?.error && (
                <Alert color="red" title="Error">
                  {actionData.error}
                </Alert>
              )}

              {/* Current Info Display */}
              <Alert color="gray" title="Current Information">
                <Stack gap="xs">
                  <Group gap="xs">
                    <Text size="sm" fw={500}>
                      Current Name:
                    </Text>
                    <Text size="sm">{customer.name}</Text>
                  </Group>
                  <Group gap="xs">
                    <Text size="sm" fw={500}>
                      Current Email:
                    </Text>
                    <Text size="sm">{customer.email}</Text>
                  </Group>
                </Stack>
              </Alert>

              {/* New Name */}
              <TextInput
                label="Customer Name"
                name="name"
                defaultValue={actionData?.values?.name || customer.name}
                required
                placeholder="Enter customer name"
              />

              {/* New Email */}
              <TextInput
                label="Email Address"
                name="email"
                type="email"
                defaultValue={actionData?.values?.email || customer.email}
                required
                placeholder="customer@example.com"
                description="Email will be used for customer communications"
              />

              {/* Actions */}
              <Group gap="sm" mt="md">
                <Button type="submit">Update Customer</Button>
                <Button
                  type="button"
                  variant="default"
                  onClick={() => navigate("/customer-management")}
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
            to={`/customer-management/view?customerId=${customer.id}`}
            variant="default"
            fullWidth
          >
            View Customer Details
          </Button>
        </Paper>
      </Stack>
    </Container>
  );
}
