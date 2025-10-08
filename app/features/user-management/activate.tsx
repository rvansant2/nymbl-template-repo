import type { Route } from "./+types/activate";
import { redirect, useNavigate } from "react-router";
import { getUserByIdForAdmin, activateUser } from "../../../auth/userService";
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
import { FaCircleCheck } from "react-icons/fa6";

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

  // If user is already active, redirect back to view
  if (user.status === "active") {
    return redirect(`/user-management/view?userId=${userId}`);
  }

  return { user };
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const userId = formData.get("userId") as string;
  const confirmActivate = formData.get("confirmActivate") as string;

  if (!userId) {
    return {
      error: "User ID is required",
    };
  }

  // Only proceed if user confirmed activation
  if (confirmActivate !== "yes") {
    return {
      error: "Activation must be confirmed",
    };
  }

  // Activate the user
  const success = await activateUser(userId);

  if (!success) {
    return {
      error: "Failed to activate user",
    };
  }

  // Redirect back to user management list
  return redirect("/user-management/");
}

export default function ActivateUserModal({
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
      title="Activate User"
      centered
      size="md"
    >
      <Stack gap="md">
        {/* Success Icon */}
        <Center>
          <ThemeIcon color="green" size={64} radius="xl" variant="light">
            <FaCircleCheck size={32} />
          </ThemeIcon>
        </Center>

        {/* Confirmation Message */}
        <Box style={{ textAlign: "center" }}>
          <Title order={4} mb="xs">
            Are you sure you want to activate this user?
          </Title>
          <Text size="sm" c="dimmed">
            The user will regain access to the system and all their previous
            permissions.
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
              id="confirmActivate"
              name="confirmActivate"
              value="yes"
              label="I understand this will restore user access"
            />

            {/* Actions */}
            <Group gap="sm" grow>
              <Button type="submit" color="green">
                Activate User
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
