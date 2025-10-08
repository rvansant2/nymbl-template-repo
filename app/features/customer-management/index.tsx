import type { Route } from "./+types/index";
import { Link, useLoaderData, useSearchParams, Outlet } from "react-router";
import { getAllCustomers } from "../../../auth/customerService";
import type { Customer } from "../../../auth/customerService";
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
} from "@mantine/core";

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const page = parseInt(url.searchParams.get("page") || "1");
  const limit = parseInt(url.searchParams.get("limit") || "10");
  const search = url.searchParams.get("search") || "";

  const { customers, total } = await getAllCustomers({ page, limit, search });

  return {
    customers,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
    search,
  };
}

export default function CustomerManagement({
  loaderData,
}: Route.ComponentProps) {
  const { customers, pagination, search } = loaderData;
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

  return (
    <Stack gap="lg">
      {/* Header */}
      <Group justify="space-between" align="flex-start">
        <div>
          <Title order={2}>Customer Management</Title>
          <Text c="dimmed">Manage customers and their information</Text>
        </div>
        <Button component={Link} to="/customer-management/create">
          Add New Customer
        </Button>
      </Group>

      {/* Search */}
      <Paper shadow="sm" p="md" withBorder>
        <TextInput
          placeholder="Search customers by name or email..."
          defaultValue={search}
          onChange={(e) => handleSearch(e.target.value)}
          size="sm"
        />
      </Paper>

      {/* Customer List */}
      <Paper shadow="sm" withBorder>
        <Group p="md" style={{ borderBottom: "1px solid var(--mantine-color-gray-3)" }}>
          <Title order={3} size="h4">
            Customers ({pagination.total})
          </Title>
        </Group>

        {customers.length === 0 ? (
          <Center p="xl">
            <Text c="dimmed">No customers found.</Text>
          </Center>
        ) : (
          <Table.ScrollContainer minWidth={500}>
            <Table striped highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Name</Table.Th>
                  <Table.Th>Email</Table.Th>
                  <Table.Th>Created</Table.Th>
                  <Table.Th style={{ textAlign: "right" }}>Actions</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {customers.map((customer: Customer) => (
                  <Table.Tr key={customer.id}>
                    <Table.Td>
                      <Text fw={500}>{customer.name}</Text>
                    </Table.Td>
                    <Table.Td>
                      <Text>{customer.email}</Text>
                    </Table.Td>
                    <Table.Td>
                      <Text c="dimmed" size="sm">
                        {formatDate(customer.created_at)}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Group gap="xs" justify="flex-end">
                        <Anchor
                          component={Link}
                          to={`/customer-management/view?customerId=${customer.id}`}
                          size="sm"
                        >
                          View
                        </Anchor>
                        <Anchor
                          component={Link}
                          to={`/customer-management/edit?customerId=${customer.id}`}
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
              of {pagination.total} customers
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

      {/* Outlet for nested routes (like delete modal) */}
      <Outlet />
    </Stack>
  );
}
