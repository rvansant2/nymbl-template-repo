import OrderGrid from "./order-grid";
import { Stack, Title, Group, Text, Button } from "@mantine/core";
import { Link, useLocation, useNavigate } from "react-router";
import { useEffect } from "react";
// Toas notifications
import { showNotification } from "@mantine/notifications";

export default function OrderManagement() {
  /** Handle notices from URL params (e.g. after creating or updating an order)
   * e.g. /order-management?notice=order_created
   * e.g. /order-management?notice=order_updated
   * then remove the notice param from the URL without adding a history entry
  */
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const notice = params.get("notice");
    if (!notice) return;

    if (notice === "order_created") {
      showNotification({
        title: "Order created",
        message: "Your order was successfully recorded.",
        color: "green",
        position: "top-right",
      });
    } else if (notice === "order_updated") {
      showNotification({
        title: "Order updated",
        message: "Your changes were saved.",
        color: "green",
        position: "top-right",
      });
    }

    // remove notice param without adding a history entry
    params.delete("notice");
    const newSearch = params.toString();
    const dest = newSearch ? `${location.pathname}?${newSearch}` : location.pathname;
    navigate(dest, { replace: true });
  }, [location.search, location.pathname, navigate]);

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
