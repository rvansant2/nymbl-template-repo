import OrderGrid from "./order-grid";
import { Stack, Title, Group, Text, Button } from "@mantine/core";
import { Link } from "react-router";

export default function OrderManagement() {
  const grid = <OrderGrid />;
  return (
    <Stack gap="lg">
      {/* Header */}
      <Group justify="space-between" align="flex-start">
        <div>
          <Title order={2}>Order Management</Title>
          <Text c="dimmed">Manage orders and track their status</Text>
        </div>
        <Button component={Link} to="/order-management/create">
          Create New Order
        </Button>
      </Group>
      {grid}
    </Stack>
  );
}
