import type { Route } from "./+types/view";
import { useNavigate, Outlet, Link } from "react-router";
import { getCustomerById } from "../../../auth/customerService";
import { S3Service } from "../../../storage/S3Service";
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
  ActionIcon,
} from "@mantine/core";
import { FaPencil, FaEnvelope, FaTrash, FaPaperclip } from "react-icons/fa6";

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

  // Check for attached files in S3
  let attachedFiles: string[] = [];
  try {
    const s3 = new S3Service();
    const bucket = process.env.S3_BUCKET_NAME || "nymbl-customer-files";
    const prefix = `customers/${customerId}/`;
    attachedFiles = await s3.list(bucket, prefix);
  } catch (error) {
    console.error("Error fetching attached files:", error);
    // Continue without files if there's an error
  }

  return { customer, attachedFilesCount: attachedFiles.length };
}

export default function ViewCustomer({ loaderData }: Route.ComponentProps) {
  const { customer, attachedFilesCount } = loaderData;
  const navigate = useNavigate();

  const formatDate = (date: Date | undefined) => {
    if (!date) return "N/A";
    return (
      new Date(date).toLocaleDateString() +
      " at " +
      new Date(date).toLocaleTimeString()
    );
  };

  return (
    <Container size="lg">
      <Stack gap="lg">
        {/* Header */}
        <Group justify="space-between" align="flex-start">
          <div>
            <Title order={2}>Customer Details</Title>
            <Text c="dimmed">
              View complete customer information and activity
            </Text>
          </div>
          <Anchor onClick={() => navigate("/customer-management")} size="sm">
            ← Back to Customers
          </Anchor>
        </Group>

        {/* Customer Overview Card */}
        <Paper shadow="sm" p="lg" withBorder>
          <Group justify="space-between" align="flex-start">
            <Group>
              <Avatar color="primary" size="lg" radius="xl">
                {customer.name.charAt(0).toUpperCase()}
              </Avatar>
              <div>
                <Title order={3}>{customer.name}</Title>
                <Text c="dimmed" size="sm">
                  {customer.email}
                </Text>
              </div>
            </Group>
            <Button
              component={Link}
              to={`/customer-management/edit?customerId=${customer.id}`}
              leftSection={<FaPencil size={16} />}
            >
              Edit Customer
            </Button>
          </Group>
        </Paper>

        {/* Detailed Information */}
        <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
          {/* Customer Information */}
          <Paper shadow="sm" p="md" withBorder>
            <Title order={4} mb="md">
              Customer Information
            </Title>
            <Stack gap="sm">
              <Box>
                <Text size="sm" c="dimmed" fw={500}>
                  Customer ID
                </Text>
                <Text size="sm" ff="monospace">
                  {customer.id}
                </Text>
              </Box>
              <Box>
                <Text size="sm" c="dimmed" fw={500}>
                  Name
                </Text>
                <Text size="sm">{customer.name}</Text>
              </Box>
              <Box>
                <Text size="sm" c="dimmed" fw={500}>
                  Email
                </Text>
                <Text size="sm">{customer.email}</Text>
              </Box>
            </Stack>
          </Paper>

          {/* Account Timeline */}
          <Paper shadow="sm" p="md" withBorder>
            <Title order={4} mb="md">
              Account Timeline
            </Title>
            <Stack gap="sm">
              <Box>
                <Text size="sm" c="dimmed" fw={500}>
                  Created
                </Text>
                <Text size="sm">{formatDate(customer.created_at)}</Text>
              </Box>
              <Box>
                <Text size="sm" c="dimmed" fw={500}>
                  Last Updated
                </Text>
                <Text size="sm">{formatDate(customer.updated_at)}</Text>
              </Box>
            </Stack>
          </Paper>
        </SimpleGrid>

        {/* Attached Files */}
        <Paper shadow="sm" p="md" withBorder>
          <Title order={4} mb="md">
            Attached Files
          </Title>
          <Group justify="space-between">
            <Group>
              <Avatar color="blue" size="lg" variant="light" radius="md">
                <FaPaperclip size={24} />
              </Avatar>
              <div>
                <Text fw={500}>
                  {attachedFilesCount}{" "}
                  {attachedFilesCount === 1 ? "file" : "files"} attached
                </Text>
                <Text size="xs" c="dimmed">
                  Files stored in S3 for this customer
                </Text>
              </div>
            </Group>
            <Group gap="xs">
              <Button
                component={Link}
                to={`/customer-management/view/attach-files?customerId=${customer.id}`}
                color="green"
                size="sm"
                leftSection={<FaPaperclip size={16} />}
              >
                Attach
              </Button>
              {attachedFilesCount > 0 && (
                <Button
                  component={Link}
                  to={`/customer-management/view-files?customerId=${customer.id}`}
                  variant="default"
                  size="sm"
                >
                  View Files
                </Button>
              )}
            </Group>
          </Group>
        </Paper>

        {/* Associated Users */}
        <Paper shadow="sm" p="md" withBorder>
          <Title order={4} mb="md">
            Associated Users
          </Title>
          <Box style={{ textAlign: "center" }} py="xl">
            <Text c="dimmed">
              User association feature will be implemented in a future update.
            </Text>
            <Text size="sm" c="dimmed" mt="xs">
              This section will show users associated with this customer.
            </Text>
          </Box>
        </Paper>

        {/* Quick Actions */}
        <Paper shadow="sm" p="md" withBorder>
          <Title order={4} mb="md">
            Quick Actions
          </Title>
          <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="sm">
            <Button
              component={Link}
              to={`/customer-management/edit?customerId=${customer.id}`}
              leftSection={<FaPencil size={16} />}
              fullWidth
            >
              Edit Customer
            </Button>
            <Button
              color="green"
              leftSection={<FaEnvelope size={16} />}
              fullWidth
              onClick={() => {
                // TODO: Implement email functionality
                console.log("Send email to customer", customer.id);
              }}
            >
              Send Email
            </Button>
            <Button
              component={Link}
              to={`/customer-management/view/delete?customerId=${customer.id}`}
              color="red"
              leftSection={<FaTrash size={16} />}
              fullWidth
            >
              Delete Customer
            </Button>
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
              This section will show customer activity, orders, and
              interactions.
            </Text>
          </Box>
        </Paper>

        {/* Outlet for nested routes */}
        <Outlet />
      </Stack>
    </Container>
  );
}
