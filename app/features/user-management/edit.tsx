import type { Route } from "./+types/edit";
import { redirect, useNavigate, useLoaderData, Link } from "react-router";
import { requireRole } from "../../utils/auth-middleware";
import { getUserByIdForAdmin, updateUserRole } from "../../../auth/userService";
import type { UserRole } from "../../../database/schema";
import {
  Stack,
  Title,
  Text,
  Button,
  TextInput,
  Select,
  Paper,
  Group,
  Alert,
  Container,
  Anchor,
  SimpleGrid,
  Box,
  Badge,
} from "@mantine/core";

export async function loader({ request }: Route.LoaderArgs) {
  // Ensure only admin users can access this route
  await requireRole(request, ["Admin"]);

  const url = new URL(request.url);
  const userId = url.searchParams.get("userId");

  if (!userId) {
    throw new Response("User ID is required", { status: 400 });
  }

  const user = await getUserByIdForAdmin(userId);

  if (!user) {
    throw new Response("User not found", { status: 404 });
  }

  return { user };
}

export async function action({ request }: Route.ActionArgs) {
  // Ensure only admin users can perform this action
  await requireRole(request, ["Admin"]);

  const formData = await request.formData();
  const userId = formData.get("userId") as string;
  const role = formData.get("role") as UserRole;
  const customerId = formData.get("customerId") as string;

  if (!userId || !role) {
    return {
      error: "User ID and role are required",
      values: { userId, role, customerId },
    };
  }

  // Update user role
  const success = await updateUserRole(userId, role);

  if (!success) {
    return {
      error: "Failed to update user",
      values: { userId, role, customerId },
    };
  }

  // Redirect back to user management
  return redirect("/user-management");
}

export default function EditUser({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const { user } = loaderData;
  const navigate = useNavigate();

  const getRoleBadgeColor = (role: string): string => {
    switch (role) {
      case "Admin":
        return "red";
      case "PowerUser":
        return "blue";
      case "User":
        return "gray";
      default:
        return "gray";
    }
  };

  return (
    <Container size="md">
      <Stack gap="lg">
        {/* Header */}
        <Group justify="space-between" align="flex-start">
          <div>
            <Title order={2}>Edit User</Title>
            <Text c="dimmed">Update user information and permissions</Text>
          </div>
          <Anchor onClick={() => navigate("/user-management")} size="sm">
            ← Back to Users
          </Anchor>
        </Group>

        {/* User Info Card */}
        <Paper shadow="sm" p="md" withBorder>
          <Title order={4} mb="md">
            User Information
          </Title>
          <SimpleGrid cols={2} spacing="md">
            <Box>
              <Text size="sm" fw={500} c="dimmed">
                Email:
              </Text>
              <Text size="sm">{user.email}</Text>
            </Box>
            <Box>
              <Text size="sm" fw={500} c="dimmed">
                Created:
              </Text>
              <Text size="sm">
                {user.created_at
                  ? new Date(user.created_at).toLocaleDateString()
                  : "N/A"}
              </Text>
            </Box>
            <Box>
              <Text size="sm" fw={500} c="dimmed">
                Email Verified:
              </Text>
              <Text size="sm">{user.email_verified ? "Yes" : "No"}</Text>
            </Box>
            <Box>
              <Text size="sm" fw={500} c="dimmed">
                Customer ID:
              </Text>
              <Text size="sm">{user.customerId || "None"}</Text>
            </Box>
          </SimpleGrid>
        </Paper>

        {/* Edit Form */}
        <Paper shadow="sm" p="xl" withBorder>
          <Title order={4} mb="md">
            Edit Permissions
          </Title>

          <form method="post">
            <Stack gap="md">
              {/* Hidden User ID */}
              <input type="hidden" name="userId" value={user.id} />

              {/* Error Message */}
              {actionData?.error && (
                <Alert color="red" title="Error">
                  {actionData.error}
                </Alert>
              )}

              {/* Current Role Display */}
              <Alert color="gray" title="Current Role">
                <Badge
                  color={getRoleBadgeColor(user.role)}
                  variant="light"
                  size="lg"
                >
                  {user.role}
                </Badge>
              </Alert>

              {/* New Role */}
              <Select
                label="Update Role"
                name="role"
                defaultValue={actionData?.values?.role || user.role}
                required
                data={[
                  { value: "User", label: "User" },
                  { value: "PowerUser", label: "Power User" },
                  { value: "Admin", label: "Admin" },
                ]}
                description="Changing roles will affect user permissions immediately"
              />

              {/* Customer ID */}
              <TextInput
                label="Customer ID"
                name="customerId"
                defaultValue={
                  actionData?.values?.customerId || user.customerId || ""
                }
                placeholder="Optional customer association"
              />

              {/* Actions */}
              <Group gap="sm" mt="md">
                <Button type="submit">Update User</Button>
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

        {/* Additional Actions */}
        <Paper shadow="sm" p="md" withBorder>
          <Title order={4} mb="md">
            Additional Actions
          </Title>
          <Stack gap="xs">
            <Button
              component={Link}
              to={`/user-management/view?userId=${user.id}`}
              variant="default"
              fullWidth
            >
              View User Details
            </Button>
            <Button
              color="red"
              fullWidth
              onClick={() => {
                // TODO: Implement password reset functionality
                console.log("Reset password for user", user.id);
              }}
            >
              Send Password Reset Email
            </Button>
          </Stack>
        </Paper>
      </Stack>
    </Container>
  );
}
