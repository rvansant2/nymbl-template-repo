import type { Route } from "./+types/view";
import { Link, useNavigate, useLoaderData, Outlet } from "react-router";
import { requireRole } from "../../utils/auth-middleware";
import { getUserByIdForAdmin } from "../../../auth/userService";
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
import { FaPencil, FaKey, FaPowerOff, FaCheck, FaTrash } from "react-icons/fa6";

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

export default function ViewUser({ loaderData }: Route.ComponentProps) {
  const { user } = loaderData;
  const navigate = useNavigate();

  const formatDate = (date: Date | undefined) => {
    if (!date) return "N/A";
    return (
      new Date(date).toLocaleDateString() +
      " at " +
      new Date(date).toLocaleTimeString()
    );
  };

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
    <Container size="lg">
      <Stack gap="lg">
        {/* Header */}
        <Group justify="space-between" align="flex-start">
          <div>
            <Title order={2}>User Details</Title>
            <Text c="dimmed">View complete user information and activity</Text>
          </div>
          <Anchor onClick={() => navigate("/user-management")} size="sm">
            ← Back to Users
          </Anchor>
        </Group>

        {/* User Overview Card */}
        <Paper shadow="sm" p="lg" withBorder>
          <Group justify="space-between" align="flex-start">
            <Group>
              <Avatar color="gray" size="lg" radius="xl">
                {user.email.charAt(0).toUpperCase()}
              </Avatar>
              <div>
                <Title order={3}>{user.email}</Title>
                <Group gap="xs" mt="xs">
                  <Badge color={getRoleBadgeColor(user.role)} variant="light">
                    {user.role}
                  </Badge>
                  <Badge
                    color={user.email_verified ? "green" : "yellow"}
                    variant="light"
                  >
                    {user.email_verified ? "Verified" : "Unverified"}
                  </Badge>
                  <Badge
                    color={user.status === "active" ? "green" : "red"}
                    variant="light"
                  >
                    {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                  </Badge>
                </Group>
              </div>
            </Group>
            <Group gap="xs">
              <Button
                component={Link}
                to={`/user-management/edit?userId=${user.id}`}
                leftSection={<FaPencil size={14} />}
              >
                Edit User
              </Button>
              {user.status === "active" ? (
                <Button
                  component={Link}
                  to={`/user-management/view/deactivate?userId=${user.id}`}
                  color="orange"
                  leftSection={<FaPowerOff size={14} />}
                >
                  Deactivate
                </Button>
              ) : (
                <>
                  <Button
                    component={Link}
                    to={`/user-management/view/activate?userId=${user.id}`}
                    color="green"
                    leftSection={<FaCheck size={14} />}
                  >
                    Activate
                  </Button>
                  <Button
                    component={Link}
                    to={`/user-management/view/delete?userId=${user.id}`}
                    color="red"
                    leftSection={<FaTrash size={14} />}
                  >
                    Delete
                  </Button>
                </>
              )}
            </Group>
          </Group>
        </Paper>

        {/* Detailed Information */}
        <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
          {/* Account Information */}
          <Paper shadow="sm" p="md" withBorder>
            <Title order={4} mb="md">
              Account Information
            </Title>
            <Stack gap="sm">
              <Box>
                <Text size="sm" c="dimmed" fw={500}>
                  User ID
                </Text>
                <Text size="sm" ff="monospace">
                  {user.id}
                </Text>
              </Box>
              <Box>
                <Text size="sm" c="dimmed" fw={500}>
                  Email
                </Text>
                <Text size="sm">{user.email}</Text>
              </Box>
              <Box>
                <Text size="sm" c="dimmed" fw={500}>
                  Role
                </Text>
                <Badge color={getRoleBadgeColor(user.role)} variant="light">
                  {user.role}
                </Badge>
              </Box>
              <Box>
                <Text size="sm" c="dimmed" fw={500}>
                  Email Verified
                </Text>
                <Text size="sm" c={user.email_verified ? "green" : "yellow"}>
                  {user.email_verified ? "✓ Verified" : "⚠ Pending"}
                </Text>
              </Box>
              <Box>
                <Text size="sm" c="dimmed" fw={500}>
                  Status
                </Text>
                <Badge
                  color={user.status === "active" ? "green" : "red"}
                  variant="light"
                >
                  {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                </Badge>
              </Box>
            </Stack>
          </Paper>

          {/* Account Dates */}
          <Paper shadow="sm" p="md" withBorder>
            <Title order={4} mb="md">
              Account Timeline
            </Title>
            <Stack gap="sm">
              <Box>
                <Text size="sm" c="dimmed" fw={500}>
                  Created
                </Text>
                <Text size="sm">{formatDate(user.created_at)}</Text>
              </Box>
              <Box>
                <Text size="sm" c="dimmed" fw={500}>
                  Last Updated
                </Text>
                <Text size="sm">{formatDate(user.updated_at)}</Text>
              </Box>
            </Stack>
          </Paper>
        </SimpleGrid>

        {/* Customer Information */}
        {user.customerId && (
          <Paper shadow="sm" p="md" withBorder>
            <Title order={4} mb="md">
              Customer Association
            </Title>
            <Box>
              <Text size="sm" c="dimmed" fw={500}>
                Customer ID
              </Text>
              <Text size="sm" ff="monospace">
                {user.customerId}
              </Text>
            </Box>
          </Paper>
        )}

        {/* Quick Actions */}
        <Paper shadow="sm" p="md" withBorder>
          <Title order={4} mb="md">
            Quick Actions
          </Title>
          <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="sm">
            <Button
              component={Link}
              to={`/user-management/edit?userId=${user.id}`}
              leftSection={<FaPencil size={16} />}
              fullWidth
            >
              Edit User
            </Button>
            <Button
              color="green"
              leftSection={<FaKey size={16} />}
              fullWidth
              onClick={() => {
                // TODO: Implement password reset functionality
                console.log("Send password reset for user", user.id);
              }}
            >
              Reset Password
            </Button>
            {user.status === "active" ? (
              <Button
                component={Link}
                to={`/user-management/view/deactivate?userId=${user.id}`}
                color="orange"
                leftSection={<FaPowerOff size={16} />}
                fullWidth
              >
                Deactivate User
              </Button>
            ) : (
              <>
                <Button
                  component={Link}
                  to={`/user-management/view/activate?userId=${user.id}`}
                  color="green"
                  leftSection={<FaCheck size={16} />}
                  fullWidth
                >
                  Activate User
                </Button>
                <Button
                  component={Link}
                  to={`/user-management/view/delete?userId=${user.id}`}
                  color="red"
                  leftSection={<FaTrash size={16} />}
                  fullWidth
                >
                  Delete User
                </Button>
              </>
            )}
          </SimpleGrid>
        </Paper>

        {/* Recent Activity Placeholder */}
        <Paper shadow="sm" p="md" withBorder>
          <Title order={4} mb="md">
            Recent Activity
          </Title>
          <Box style={{ textAlign: "center" }} py="xl">
            <Text c="dimmed">
              Activity logging will be implemented in a future update.
            </Text>
            <Text size="sm" c="dimmed" mt="xs">
              This section will show login history, role changes, and other user
              activities.
            </Text>
          </Box>
        </Paper>

        {/* Outlet for nested routes */}
        <Outlet />
      </Stack>
    </Container>
  );
}
