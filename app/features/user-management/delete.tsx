import type { Route } from "./+types/delete";
import { redirect, useNavigate } from "react-router";
import { getUserByIdForAdmin, deleteUser } from "../../../auth/userService";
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
import { FaTrash } from "react-icons/fa6";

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

  // Only allow deletion of inactive users
  if (user.status !== "inactive") {
    throw new Response(
      "Cannot delete active users. Please deactivate the user first.",
      { status: 400 }
    );
  }

  return { user };
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const userId = formData.get("userId") as string;
  const confirmDelete = formData.get("confirmDelete") as string;

  if (!userId) {
    return {
      error: "User ID is required",
    };
  }

  // Only proceed if user confirmed deletion
  if (confirmDelete !== "yes") {
    return {
      error: "Deletion must be confirmed",
    };
  }

  // Delete the user
  const success = await deleteUser(userId);

  if (!success) {
    return {
      error: "Failed to delete user",
    };
  }

  // Redirect back to user management list
  return redirect("/user-management/");
}

export default function DeleteUserModal({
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
      title="Delete User"
      centered
      size="md"
    >
      <Stack gap="md">
        {/* Danger Icon */}
        <Center>
          <ThemeIcon color="red" size={64} radius="xl" variant="light">
            <FaTrash size={32} />
          </ThemeIcon>
        </Center>

        {/* Warning Message */}
        <Box style={{ textAlign: "center" }}>
          <Title order={4} mb="xs">
            Are you sure you want to permanently delete this user?
          </Title>
          <Text size="sm" c="dimmed">
            This action cannot be undone. The user account and all associated
            data will be permanently removed from the system.
          </Text>
        </Box>

        {/* User Details */}
        <Alert color="red" title="User Details">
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
              id="confirmDelete"
              name="confirmDelete"
              value="yes"
              label="I understand this action is permanent and cannot be undone"
            />

            {/* Actions */}
            <Group gap="sm" grow>
              <Button type="submit" color="red">
                Delete User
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
