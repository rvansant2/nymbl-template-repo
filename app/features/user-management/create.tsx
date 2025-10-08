import type { Route } from "./+types/create";
import { redirect, useNavigate } from "react-router";
import { requireRole } from "../../utils/auth-middleware";
import { createUser, validatePassword } from "../../../auth/userService";
import type { UserRole } from "../../../database/schema";
import {
  Stack,
  Title,
  Text,
  Button,
  TextInput,
  PasswordInput,
  Select,
  Paper,
  Group,
  Alert,
  Container,
  Anchor,
  List,
} from "@mantine/core";

export async function loader({ request }: Route.LoaderArgs) {
  // Ensure only admin users can access this route
  await requireRole(request, ["Admin"]);
  return {};
}

export async function action({ request }: Route.ActionArgs) {
  // Ensure only admin users can perform this action
  await requireRole(request, ["Admin"]);

  const formData = await request.formData();
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const role = formData.get("role") as UserRole;
  const customerId = formData.get("customerId") as string;

  // Basic validation
  if (!email || !password || !role) {
    return {
      error: "All fields are required",
      values: { email, role, customerId },
    };
  }

  // Validate password strength
  if (!validatePassword(password)) {
    return {
      error:
        "Password must be at least 8 characters long and contain uppercase, lowercase, number, and special character",
      values: { email, role, customerId },
    };
  }

  // Create user
  const user = await createUser({
    email,
    password,
    role,
    customerId: customerId || undefined,
  });

  if (!user) {
    return {
      error: "Failed to create user. Email may already exist.",
      values: { email, role, customerId },
    };
  }

  // Redirect back to user management
  return redirect("/user-management");
}

export default function CreateUser({ actionData }: Route.ComponentProps) {
  const navigate = useNavigate();

  return (
    <Container size="md">
      <Stack gap="lg">
        {/* Header */}
        <Group justify="space-between" align="flex-start">
          <div>
            <Title order={2}>Create New User</Title>
            <Text c="dimmed">Add a new user to the system</Text>
          </div>
          <Anchor onClick={() => navigate("/user-management")} size="sm">
            ← Back to Users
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

              {/* Email */}
              <TextInput
                label="Email Address"
                name="email"
                type="email"
                defaultValue={actionData?.values?.email || ""}
                required
                placeholder="user@example.com"
                withAsterisk
              />

              {/* Password */}
              <PasswordInput
                label="Password"
                name="password"
                required
                placeholder="Enter a strong password"
                description="Must be at least 8 characters with uppercase, lowercase, number, and special character"
                withAsterisk
              />

              {/* Role */}
              <Select
                label="Role"
                name="role"
                defaultValue={actionData?.values?.role || "User"}
                required
                data={[
                  { value: "User", label: "User" },
                  { value: "PowerUser", label: "Power User" },
                  { value: "Admin", label: "Admin" },
                ]}
                withAsterisk
              />

              {/* Customer ID (Optional) */}
              <TextInput
                label="Customer ID (Optional)"
                name="customerId"
                defaultValue={actionData?.values?.customerId || ""}
                placeholder="Optional customer association"
              />

              {/* Actions */}
              <Group gap="sm" mt="md">
                <Button type="submit">Create User</Button>
                <Button
                  type="button"
                  variant="default"
                  onClick={() => navigate("/user-management")}
                >
                  Cancel
                </Button>
              </Group>
            </Stack>
          </form>
        </Paper>

        {/* Password Requirements Info */}
        <Alert color="blue" title="Password Requirements">
          <List size="sm">
            <List.Item>At least 8 characters long</List.Item>
            <List.Item>At least one uppercase letter (A-Z)</List.Item>
            <List.Item>At least one lowercase letter (a-z)</List.Item>
            <List.Item>At least one number (0-9)</List.Item>
            <List.Item>At least one special character (!@#$%^&*)</List.Item>
          </List>
        </Alert>
      </Stack>
    </Container>
  );
}
