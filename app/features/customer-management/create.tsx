import type { Route } from "./+types/create";
import { redirect, useNavigate } from "react-router";
import { createCustomer } from "../../../auth/customerService";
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
  List,
} from "@mantine/core";

export async function loader({ request }: Route.LoaderArgs) {
  return {};
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;

  // Basic validation
  if (!name || !email) {
    return {
      error: "All fields are required",
      values: { name, email },
    };
  }

  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return {
      error: "Please enter a valid email address",
      values: { name, email },
    };
  }

  // Create customer
  const customer = await createCustomer({
    name,
    email,
  });

  if (!customer) {
    return {
      error: "Failed to create customer. Email may already exist.",
      values: { name, email },
    };
  }

  // Redirect back to customer management
  return redirect("/customer-management");
}

export default function CreateCustomer({ actionData }: Route.ComponentProps) {
  const navigate = useNavigate();

  return (
    <Container size="md">
      <Stack gap="lg">
        {/* Header */}
        <Group justify="space-between" align="flex-start">
          <div>
            <Title order={2}>Create New Customer</Title>
            <Text c="dimmed">Add a new customer to the system</Text>
          </div>
          <Anchor onClick={() => navigate("/customer-management")} size="sm">
            ← Back to Customers
          </Anchor>
        </Group>

        {/* Form */}
        <Paper shadow="sm" p="xl" withBorder>
          <form method="post">
            <Stack gap="md">
              {/* Error Message */}
              {actionData?.error && (
                <Alert color="red" title="Error">
                  {actionData.error}
                </Alert>
              )}

              {/* Name */}
              <TextInput
                label="Customer Name"
                name="name"
                defaultValue={actionData?.values?.name || ""}
                required
                placeholder="Enter customer name"
                withAsterisk
              />

              {/* Email */}
              <TextInput
                label="Email Address"
                name="email"
                type="email"
                defaultValue={actionData?.values?.email || ""}
                required
                placeholder="customer@example.com"
                description="This email will be used for customer communications"
                withAsterisk
              />

              {/* Actions */}
              <Group gap="sm" mt="md">
                <Button type="submit">Create Customer</Button>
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

        {/* Additional Info */}
        <Alert color="blue" title="Customer Information">
          <List size="sm">
            <List.Item>
              Customer names should be descriptive and easily identifiable
            </List.Item>
            <List.Item>
              Email addresses must be unique across all customers
            </List.Item>
            <List.Item>
              Customer information can be edited later if needed
            </List.Item>
          </List>
        </Alert>
      </Stack>
    </Container>
  );
}
