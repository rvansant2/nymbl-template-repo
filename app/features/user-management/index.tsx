import type { Route } from "./+types/index";
import { Link, useLoaderData, useSearchParams } from "react-router";
import { requireRole } from "../../utils/auth-middleware";
import { getAllUsers } from "../../../auth/userService";
import type { User } from "../../../auth/userService";
import {
  Stack,
  Title,
  Text,
  Button,
  TextInput,
  Paper,
  Table,
  Group,
  Anchor,
  Pagination,
  Center,
  Badge,
} from "@mantine/core";

export async function loader({ request }: Route.LoaderArgs) {
  // Ensure only admin users can access this route
  await requireRole(request, ["Admin"]);

  const url = new URL(request.url);
  const page = parseInt(url.searchParams.get("page") || "1");
  const limit = parseInt(url.searchParams.get("limit") || "10");
  const search = url.searchParams.get("search") || "";

  const { users, total } = await getAllUsers({ page, limit, search });

  return {
    users,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
    search,
  };
}

export default function UserManagement({ loaderData }: Route.ComponentProps) {
  const { users, pagination, search } = loaderData;
  const [searchParams, setSearchParams] = useSearchParams();

  const handleSearch = (searchTerm: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (searchTerm) {
      newParams.set("search", searchTerm);
    } else {
      newParams.delete("search");
    }
    newParams.set("page", "1"); // Reset to first page on search
    setSearchParams(newParams);
  };

  const handlePageChange = (newPage: number) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set("page", newPage.toString());
    setSearchParams(newParams);
  };

  const formatDate = (date: Date | undefined) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString();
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

  const getStatusBadgeColor = (status: string): string => {
    switch (status) {
      case "active":
        return "green";
      case "inactive":
        return "red";
      default:
        return "gray";
    }
  };

  return (
    <Stack gap="lg">
      {/* Header */}
      <Group justify="space-between" align="flex-start">
        <div>
          <Title order={2}>User Management</Title>
          <Text c="dimmed">Manage users, roles, and permissions</Text>
        </div>
        <Button component={Link} to="/user-management/create">
          Add New User
        </Button>
      </Group>

      {/* Search */}
      <Paper shadow="sm" p="md" withBorder>
        <TextInput
          placeholder="Search users by email..."
          defaultValue={search}
          onChange={(e) => handleSearch(e.target.value)}
          size="sm"
        />
      </Paper>

      {/* User List */}
      <Paper shadow="sm" withBorder>
        <Group
          p="md"
          style={{ borderBottom: "1px solid var(--mantine-color-gray-3)" }}
        >
          <Title order={3} size="h4">
            Users ({pagination.total})
          </Title>
        </Group>

        {users.length === 0 ? (
          <Center p="xl">
            <Text c="dimmed">No users found.</Text>
          </Center>
        ) : (
          <Table.ScrollContainer minWidth={700}>
            <Table striped highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Email</Table.Th>
                  <Table.Th>Role</Table.Th>
                  <Table.Th>Status</Table.Th>
                  <Table.Th>Created</Table.Th>
                  <Table.Th style={{ textAlign: "right" }}>Actions</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {users.map((user: User) => (
                  <Table.Tr key={user.id}>
                    <Table.Td>
                      <Text fw={500}>{user.email}</Text>
                    </Table.Td>
                    <Table.Td>
                      <Badge
                        color={getRoleBadgeColor(user.role)}
                        variant="light"
                      >
                        {user.role}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Badge
                        color={getStatusBadgeColor(user.status)}
                        variant="light"
                      >
                        {user.status.charAt(0).toUpperCase() +
                          user.status.slice(1)}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Text c="dimmed" size="sm">
                        {formatDate(user.created_at)}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Group gap="xs" justify="flex-end">
                        <Anchor
                          component={Link}
                          to={`/user-management/view?userId=${user.id}`}
                          size="sm"
                        >
                          View
                        </Anchor>
                        <Anchor
                          component={Link}
                          to={`/user-management/edit?userId=${user.id}`}
                          size="sm"
                        >
                          Edit
                        </Anchor>
                      </Group>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        )}
      </Paper>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <Paper shadow="sm" p="md" withBorder>
          <Group justify="space-between">
            <Text size="sm" c="dimmed">
              Showing {(pagination.page - 1) * pagination.limit + 1} to{" "}
              {Math.min(pagination.page * pagination.limit, pagination.total)}{" "}
              of {pagination.total} users
            </Text>
            <Pagination
              total={pagination.totalPages}
              value={pagination.page}
              onChange={handlePageChange}
              size="sm"
            />
          </Group>
        </Paper>
      )}
    </Stack>
  );
}
