import type { Route } from "./+types/deactivate";
import { redirect, useNavigate } from "react-router";
import { getUserByIdForAdmin, deactivateUser } from "../../../auth/userService";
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
  const userId = url.searchParams.get("userId");

  if (!userId) {
    throw new Response("User ID is required", { status: 400 });
  }

  const user = await getUserByIdForAdmin(userId);

  if (!user) {
    throw new Response("User not found", { status: 404 });
  }

  // If user is already inactive, redirect back to view
  if (user.status === "inactive") {
    return redirect(`/user-management/view?userId=${userId}`);
  }

  return { user };
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const userId = formData.get("userId") as string;
  const confirmDeactivate = formData.get("confirmDeactivate") as string;

  if (!userId) {
    return {
      error: "User ID is required",
    };
  }

  // Only proceed if user confirmed deactivation
  if (confirmDeactivate !== "yes") {
    return {
      error: "Deactivation must be confirmed",
    };
  }

  // Deactivate the user
  const success = await deactivateUser(userId);

  if (!success) {
    return {
      error: "Failed to deactivate user",
    };
  }

  // Redirect back to user management list
  return redirect("/user-management/");
}

export default function DeactivateUserModal({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const { user } = loaderData;
  const navigate = useNavigate();

  const handleCancel = () => {
    navigate(-1); // Go back to previous page
  };

  return (
    <Modal
      opened={true}
      onClose={handleCancel}
      title="Deactivate User"
      centered
      size="md"
    >
      <Stack gap="md">
        {/* Warning Icon */}
        <Center>
          <ThemeIcon color="yellow" size={64} radius="xl" variant="light">
            <FaTriangleExclamation size={32} />
          </ThemeIcon>
        </Center>

        {/* Warning Message */}
        <Box style={{ textAlign: "center" }}>
          <Title order={4} mb="xs">
            Are you sure you want to deactivate this user?
          </Title>
          <Text size="sm" c="dimmed">
            The user will no longer be able to access the system. This action
            can be reversed by reactivating the user.
          </Text>
        </Box>

        {/* User Details */}
        <Alert color="gray" title="User Details">
          <Stack gap="xs">
            <Group justify="space-between">
              <Text size="sm" fw={500}>
                Email:
              </Text>
              <Text size="sm">{user.email}</Text>
            </Group>
            <Group justify="space-between">
              <Text size="sm" fw={500}>
                Role:
              </Text>
              <Text size="sm">{user.role}</Text>
            </Group>
            <Group justify="space-between">
              <Text size="sm" fw={500}>
                Status:
              </Text>
              <Text size="sm">{user.status}</Text>
            </Group>
            <Group justify="space-between">
              <Text size="sm" fw={500}>
                User ID:
              </Text>
              <Text size="xs" ff="monospace">
                {user.id}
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
            <input type="hidden" name="userId" value={user.id} />

            {/* Confirmation Checkbox */}
            <Checkbox
              id="confirmDeactivate"
              name="confirmDeactivate"
              value="yes"
              label="I understand this action will deactivate the user"
            />

            {/* Actions */}
            <Group gap="sm" grow>
              <Button type="submit" color="orange">
                Deactivate User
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
