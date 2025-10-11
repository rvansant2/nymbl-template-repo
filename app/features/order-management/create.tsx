import type { Route } from "./+types/create";
import { redirect, useNavigate } from "react-router";
import { createOrder } from "../../../auth/orderService";
import { getAllCustomers } from "../../../auth/customerService";
import { getAllProducts } from "../../../auth/productService";
import {
  Stack,
  Title,
  Text,
  Button,
  TextInput,
  Textarea,
  Paper,
  Group,
  Alert,
  Container,
  Anchor,
  Select,
  Table,
  ActionIcon,
  NumberInput,
} from "@mantine/core";
import { DateInput } from "@mantine/dates";
import { parseDateString } from "~/utils/date-formatting";
import React, { useEffect, useState } from "react";

export async function loader({ request }: Route.LoaderArgs) {
  // Get all customers for the dropdown
  const { customers } = await getAllCustomers({ limit: 1000 });
  // Get products for product select in line items
  const { products } = await getAllProducts({ limit: 1000 });

  return { customers, products };
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const customer_id = formData.get("customer_id") as string;
  const order_number = formData.get("order_number") as string;
  const description = formData.get("description") as string;
  let total_amount = formData.get("total_amount") as string;
  const status = formData.get("status") as string;
  const ship_date_raw = formData.get("ship_date");

  // Parse line items (JSON serialized from client)
  let line_items: Array<{
    product_id?: string;
    description: string;
    quantity: number;
    unit_price: number;
    line_total: number;
  }> = [];

  const lineItemsRaw = formData.get("line_items") as string | null;
  if (lineItemsRaw) {
    try {
      line_items = JSON.parse(lineItemsRaw);
    } catch (e) {
      return {
        error: "Invalid line items payload",
        values: {
          customer_id,
          order_number,
          description,
          total_amount,
          status,
          ship_date: ship_date_raw,
        },
      };
    }
  }

  // Convert ship_date to ISO string format if it exists
  let ship_date: string | undefined;
  if (ship_date_raw && ship_date_raw !== "") {
    try {
      const dateObj = new Date(ship_date_raw.toString());
      ship_date = dateObj.toISOString().split("T")[0]; // Format as YYYY-MM-DD
    } catch (e) {
      ship_date = undefined;
    }
  }

  if (!customer_id || !order_number) {
    return {
      error: "Customer and order number are required",
      values: {
        customer_id,
        order_number,
        description,
        total_amount,
        status,
        ship_date,
      },
    };
  }

  // Validate and compute totals from line_items if present
  if (line_items.length > 0) {
    let computedTotal = 0;
    for (const item of line_items) {
      const qty = Number(item.quantity) || 0;
      const up = Number(item.unit_price) || 0;
      if (qty <= 0 || up < 0 || isNaN(qty) || isNaN(up)) {
        return {
          error: "Invalid quantity or unit price in line items",
          values: {
            customer_id,
            order_number,
            description,
            total_amount,
            status,
            ship_date,
          },
        };
      }
      // normalize
      item.quantity = qty;
      item.unit_price = parseFloat(up.toFixed(2));
      item.line_total = parseFloat((qty * up).toFixed(2));
      computedTotal += item.line_total;
    }
    total_amount = computedTotal.toFixed(2);
  } else {
    // Total amount validation for simple orders
    if (total_amount && isNaN(parseFloat(total_amount))) {
      return {
        error: "Please enter a valid total amount",
        values: {
          customer_id,
          order_number,
          description,
          total_amount,
          status,
          ship_date,
        },
      };
    }
  }

  // Create order
  const newOrder = await createOrder({
    customer_id,
    order_number,
    description: description || undefined,
    total_amount: total_amount || undefined,
    status: status || "pending",
    ship_date: ship_date || undefined,
    // pass line_items if present
    ...(line_items.length > 0 ? { line_items } : {}),
  });

  if (!newOrder) {
    return {
      error: "Failed to create order. Order number may already exist.",
      values: {
        customer_id,
        order_number,
        description,
        total_amount,
        status,
        ship_date,
      },
    };
  }

  // Redirect back to order management
  return redirect("/order-management");
}

export default function CreateOrder({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const { customers, products } = loaderData;
  const navigate = useNavigate();

  // Transform customers for Select component
  const customerOptions = (customers || []).map((customer: any) => ({
    value: customer.id,
    label: `${customer.name} (${customer.email})`,
  }));

  // product options
  const productOptions = (products || []).map((prod: any) => ({
    value: prod.id,
    label: prod.name,
  }));

  // Line item local state
  type LineItem = {
    id: string;
    product_id?: string;
    description: string;
    quantity: number;
    unit_price: number;
    line_total: number;
  };

  const initialLineItems: LineItem[] = actionData?.values?.line_items
    ? (() => {
        try {
          const parsed = JSON.parse(actionData.values.line_items);
          return parsed.map((p: any, idx: number) => ({
            id: String(idx + 1),
            product_id: p.product_id || undefined,
            description: p.description || "",
            quantity: Number(p.quantity) || 1,
            unit_price: Number(p.unit_price) || 0,
            line_total: Number(p.line_total) || 0,
          }));
        } catch {
          return [];
        }
      })()
    : [];

  const [lineItems, setLineItems] = useState<LineItem[]>(initialLineItems);
  const [subtotal, setSubtotal] = useState<number>(
    actionData?.values?.total_amount ? Number(actionData.values.total_amount) : 0
  );

  useEffect(() => {
    const s = lineItems.reduce((acc, it) => acc + (it.line_total || 0), 0);
    setSubtotal(Number(s.toFixed(2)));
  }, [lineItems]);

  function addLineItem() {
    setLineItems((curr) => [
      ...curr,
      {
        id: String(Date.now()),
        product_id: undefined,
        description: "",
        quantity: 1,
        unit_price: 0,
        line_total: 0,
      },
    ]);
  }

  function updateLineItem(id: string, patch: Partial<LineItem>) {
    setLineItems((curr) =>
      curr.map((it) => {
        if (it.id !== id) return it;
        const updated = { ...it, ...patch };
        // If product_id was updated and we have a product list, populate desc & unit price
        if (patch.product_id && products) {
          const product = products.find((p: any) => p.id === patch.product_id);
          if (product) {
            updated.description = product.name || updated.description;
            const price = product.price ?? product.unit_price ?? 0;
            updated.unit_price = Number(Number(price).toFixed(2));
          }
        }
        const qty = Number(updated.quantity) || 0;
        const up = Number(updated.unit_price) || 0;
        updated.line_total = parseFloat((qty * up).toFixed(2));
        return updated;
      })
    );
  }

  function removeLineItem(id: string) {
    setLineItems((curr) => curr.filter((it) => it.id !== id));
  }

  return (
    <Container size="md">
      <Stack gap="lg">
        {/* Header */}
        <Group justify="space-between" align="flex-start">
          <div>
            <Title order={2}>Create Order</Title>
            <Text c="dimmed">Add a new order to the system</Text>
          </div>
          <Anchor onClick={() => navigate("/order-management")} size="sm">
            ← Back to Orders
          </Anchor>
        </Group>

        {/* Create Form */}
        <Paper shadow="sm" p="xl" withBorder>
          <Title order={4} mb="md">
            Order Details
          </Title>

          <form method="post">
            <Stack gap="md">
              {/* Error Message */}
              {actionData?.error && (
                <Alert color="red" title="Error">
                  {actionData.error}
                </Alert>
              )}

              {/* Customer Selection */}
              <Select
                label="Customer"
                name="customer_id"
                defaultValue={actionData?.values?.customer_id || ""}
                data={customerOptions}
                searchable
                required
                placeholder="Select a customer"
                description="Choose the customer for this order"
              />

              {/* Order Number */}
              <TextInput
                label="Order Number"
                name="order_number"
                defaultValue={actionData?.values?.order_number || ""}
                required
                placeholder="e.g., ORD-001"
                description="Must be unique"
              />

              {/* Description */}
              <Textarea
                label="Description"
                name="description"
                defaultValue={actionData?.values?.description || ""}
                placeholder="Enter order description"
                minRows={4}
              />

              {/* Line Items */}
              <div>
                <Group position="apart" align="center" mb="xs">
                  <Text weight={600}>Line Items</Text>
                  <Button size="xs" onClick={addLineItem} type="button">
                    + Add Line Item
                  </Button>
                </Group>

                <Table striped>
                  <thead>
                    <tr>
                      <th style={{ width: "40%" }}>Description</th>
                      <th style={{ width: "15%" }}>Qty</th>
                      <th style={{ width: "20%" }}>Unit Price</th>
                      <th style={{ width: "15%" }}>Line Total</th>
                      <th style={{ width: "10%" }} />
                    </tr>
                  </thead>
                  <tbody>
                    {lineItems.length === 0 && (
                      <tr>
                        <td colSpan={5}>
                          <Text c="dimmed">No line items added</Text>
                        </td>
                      </tr>
                    )}
                    {lineItems.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <Select
                            placeholder="Select product"
                            data={productOptions}
                            value={item.product_id}
                            searchable
                            clearable
                            onChange={(val) =>
                              updateLineItem(item.id, {
                                product_id: val || undefined,
                              })
                            }
                          />
                        </td>
                        <td>
                          <NumberInput
                            min={1}
                            value={item.quantity}
                            onChange={(val) =>
                              updateLineItem(item.id, { quantity: val || 0 })
                            }
                            hideControls
                          />
                        </td>
                        <td>
                          <NumberInput
                            min={0}
                            precision={2}
                            value={item.unit_price}
                            onChange={(val) =>
                              updateLineItem(item.id, {
                                unit_price: Number((val || 0).toFixed(2)),
                              })
                            }
                            hideControls
                          />
                        </td>
                        <td>
                          <Text>${item.line_total.toFixed(2)}</Text>
                        </td>
                        <td>
                          <ActionIcon
                            color="red"
                            onClick={() => removeLineItem(item.id)}
                          >
                            ✕
                          </ActionIcon>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>

                {/* Hidden serialized line items for server */}
                <input
                  type="hidden"
                  name="line_items"
                  value={JSON.stringify(
                    lineItems.map(({ id, ...rest }) => rest)
                  )}
                />
              </div>

              {/* Total Amount (auto-calculated from line items if present) */}
              <TextInput
                label="Total Amount"
                name="total_amount"
                type="number"
                step="0.01"
                value={subtotal.toFixed(2)}
                readOnly
                placeholder="0.00"
                leftSection={<Text size="sm">$</Text>}
                description="Auto-calculated from line items"
              />

              {/* Status */}
              <Select
                label="Status"
                name="status"
                defaultValue={actionData?.values?.status || "pending"}
                data={[
                  { value: "pending", label: "Pending" },
                  { value: "processing", label: "Processing" },
                  { value: "completed", label: "Completed" },
                  { value: "cancelled", label: "Cancelled" },
                ]}
                required
              />

              {/* Ship Date */}
              <DateInput
                label="Ship Date"
                name="ship_date"
                defaultValue={
                  actionData?.values?.ship_date
                    ? parseDateString(actionData.values.ship_date)
                    : undefined
                }
                placeholder="Select ship date"
                description="Optional: Select the expected ship date"
                clearable
              />

              {/* Actions */}
              <Group gap="sm" mt="md">
                <Button type="submit">Create Order</Button>
                <Button
                  type="button"
                  variant="default"
                  onClick={() => navigate("/order-management")}
                >
                  Cancel
                </Button>
              </Group>
            </Stack>
          </form>
        </Paper>
      </Stack>
    </Container>
  );
}
