import type { Route } from "./+types/edit";
import { redirect, useNavigate, Link } from "react-router";
import { getOrderById, updateOrder } from "../../../auth/orderService";
import { getAllCustomers } from "../../../auth/customerService";
import { getAllProducts } from "../../../auth/productService";
import React, { useEffect, useState } from "react";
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
  SimpleGrid,
  Box,
  Select,
  Table,
  NumberInput,
  ActionIcon,
} from "@mantine/core";
import { DateInput } from "@mantine/dates";
import { parseDateString } from "~/utils/date-formatting";
import { round2 } from "~/utils/helpers";

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const orderId = url.searchParams.get("orderId");

  if (!orderId) {
    throw new Response("Order ID is required", { status: 400 });
  }

  const order = await getOrderById(orderId);

  if (!order) {
    throw new Response("Order not found", { status: 404 });
  }

  // Get all customers for the dropdown
  const { customers } = await getAllCustomers({ limit: 1000 });
  // load products so we can show product details for associated items
  const { products } = await getAllProducts({ limit: 1000 });

  return { order, customers, products };
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const orderId = formData.get("orderId") as string;
  const customer_id = formData.get("customer_id") as string;
  const order_number = formData.get("order_number") as string;
  const description = formData.get("description") as string;
  let total_amount = formData.get("total_amount") as string;
  const status = formData.get("status") as string;
  const ship_date = formData.get("ship_date") as string;

  // New financial fields from form
  const subtotalRaw = formData.get("subtotal") as string | null;
  const taxRateRaw = formData.get("tax_rate") as string | null;
  const taxAmountRaw = formData.get("tax_amount") as string | null;
  const discountTypeRaw = formData.get("discount_type") as string | null;
  const discountValueRaw = formData.get("discount_value") as string | null;
  const discountAmountRaw = formData.get("discount_amount") as string | null;
  const discountCodeRaw = formData.get("discount_code") as string | null;

  const tax_rate = taxRateRaw ? Number(taxRateRaw) : undefined;
  const subtotal = subtotalRaw ?? undefined;
  const tax_amount = taxAmountRaw ?? undefined;
  const discount_type = discountTypeRaw ?? undefined;
  const discount_value = discountValueRaw ? Number(discountValueRaw) : undefined;
  const discount_amount = discountAmountRaw ?? undefined;

  // Parse line items (JSON serialized from client)
  let line_items: Array<{
    product_id?: string;
    description?: string;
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
          orderId,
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

  if (!orderId || !customer_id || !order_number) {
    return {
      error: "Order ID, customer, and order number are required",
      values: {
        orderId,
        customer_id,
        order_number,
        description,
        total_amount,
        status,
        ship_date,
      },
    };
  }

  // If line_items present, validate and compute total
  if (line_items.length > 0) {
    let computedTotal = 0;
    for (const item of line_items) {
      const qty = Number(item.quantity) || 0;
      const up = Number(item.unit_price) || 0;
      if (qty <= 0 || up < 0 || isNaN(qty) || isNaN(up)) {
        return {
          error: "Invalid quantity or unit price in line items",
          values: {
            orderId,
            customer_id,
            order_number,
            description,
            total_amount,
            status,
            ship_date,
          },
        };
      }
      item.quantity = qty;
      item.unit_price = round2(up);
      item.line_total = round2(qty * up);
      computedTotal += item.line_total;
    }
    total_amount = computedTotal.toFixed(2);
  } else {
    if (total_amount && isNaN(parseFloat(total_amount))) {
      return {
        error: "Please enter a valid total amount",
        values: {
          orderId,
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

  // Prepare payload for updateOrder
  const updatePayload: any = {
    customer_id,
    order_number,
    description: description || undefined,
    total_amount: total_amount || undefined,
    status: status || "pending",
    ship_date: ship_date || undefined,
  };

  // Include financial breakdown if present
  if (subtotal !== undefined) updatePayload.subtotal = subtotal;
  if (tax_rate !== undefined) updatePayload.tax_rate = tax_rate;
  if (tax_amount !== undefined) updatePayload.tax_amount = tax_amount;
  if (discount_type !== undefined) updatePayload.discount_type = discount_type;
  if (discount_value !== undefined) updatePayload.discount_value = discount_value;
  if (discount_amount !== undefined) updatePayload.discount_amount = discount_amount;

  // Include discount code if provided (allow null to clear)
  if (discountCodeRaw !== null) {
    updatePayload.discount_code = discountCodeRaw || null;
  }

  if (line_items.length > 0) {
    // Only include the necessary fields expected by the service (product_id, quantity)
    updatePayload.line_items = line_items.map((li) => ({
      product_id: li.product_id,
      quantity: li.quantity,
    }));
  }

  // Update order
  const success = await updateOrder(orderId, updatePayload);

  if (!success) {
    return {
      error: "Failed to update order",
      values: {
        orderId,
        customer_id,
        order_number,
        description,
        total_amount,
        status,
        ship_date,
      },
    };
  }

  // Redirect back to order management with notice flag so UI can show toast
  return redirect("/order-management?notice=order_updated");
}

type LineItem = {
  id: string;
  product_id?: string;
  description: string;
  quantity: number;
  unit_price: number;
  line_total: number;
};

export default function EditOrder({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const { order, customers, products } = loaderData;
  const navigate = useNavigate();

  // Transform customers for Select component
  const customerOptions = customers.map((customer: any) => ({
    value: customer.id,
    label: `${customer.name} (${customer.email})`,
  }));

  // product options for selects
  const productOptions = (products || []).map((prod: any) => ({
    value: prod.id,
    label: prod.name,
  }));

  // initial line items derived from order.order_products
  const initialLineItems: LineItem[] = (order.order_products || []).map(
    (op: any, idx: number) => {
      const p = (products || []).find((x: any) => x.id === op.product_id);
      const unitPrice = p?.price ?? p?.unit_price ?? 0;
      return {
        id: op.id ? String(op.id) : String(idx + 1),
        product_id: op.product_id || undefined,
        description: p?.name ?? "",
        quantity: Number(op.quantity) || 1,
        unit_price: Number(Number(unitPrice).toFixed(2)) || 0,
        line_total: parseFloat(
          ((Number(op.quantity) || 0) * Number(unitPrice || 0)).toFixed(2)
        ),
      };
    }
  );

  const [lineItems, setLineItems] = useState<LineItem[]>(
    initialLineItems.length > 0 ? initialLineItems : []
  );
  const [subtotal, setSubtotal] = useState<number>(
    initialLineItems.reduce((acc, it) => acc + (it.line_total || 0), 0)
  );

  // Financial UI state
  const [taxRate, setTaxRate] = useState<number>(
    order.tax_rate !== undefined && order.tax_rate !== null ? Number(order.tax_rate) : 5
  );
  const [discountType, setDiscountType] = useState<string>(
    order.discount_type || "none"
  );
  const [discountValue, setDiscountValue] = useState<number>(
    order.discount_value !== undefined && order.discount_value !== null ? Number(order.discount_value) : 0
  );
  const [discountAmount, setDiscountAmount] = useState<number>(
    order.discount_amount !== undefined && order.discount_amount !== null ? Number(order.discount_amount) : 0
  );
  const [taxAmount, setTaxAmount] = useState<number>(
    order.tax_amount !== undefined && order.tax_amount !== null ? Number(order.tax_amount) : 0
  );
  const [discountedSubtotal, setDiscountedSubtotal] = useState<number>(
    Number(order.subtotal ?? subtotal)
  );
  const [grandTotal, setGrandTotal] = useState<number>(
    order.total_amount ? Number(order.total_amount) : subtotal
  );

  // Discount code state
  const [discountCode, setDiscountCode] = useState<string>(
    (order.discount_code as string) || ""
  );
  const useDiscountCode = discountCode.trim().length > 0;

  useEffect(() => {
    const s = lineItems.reduce((acc, it) => acc + (it.line_total || 0), 0);
    setSubtotal(round2(s));
  }, [lineItems]);

  useEffect(() => {
    const s = subtotal || 0;
    let dAmt = 0;

    // If a discount code is present, only *override* when it contains a numeric percentage.
    // Otherwise fall back to the explicit discount controls so a non-numeric code
    // (e.g. "NYMBL") doesn't silently disable the configured discount.
    if (discountCode.trim().length > 0) {
      const m = discountCode.match(/(\d+(\.\d+)?)/);
      if (m) {
        const parsed = Number(m[0]);
        if (!Number.isNaN(parsed) && parsed > 0) {
          if (discountType !== "percentage") setDiscountType("percentage");
          if (discountValue !== parsed) setDiscountValue(parsed);
          dAmt = round2(s * (parsed / 100));
        }
      } else {
        // Invalid/unknown code -> use explicit discount controls
        if (discountType === "percentage") {
          dAmt = round2(s * (Number(discountValue || 0) / 100));
        } else if (discountType === "fixed") {
          dAmt = round2(Number(discountValue || 0));
        }
      }
    } else {
      // No code -> normal behavior
      if (discountType === "percentage") {
        dAmt = round2(s * (Number(discountValue || 0) / 100));
      } else if (discountType === "fixed") {
        dAmt = round2(Number(discountValue || 0));
      }
    }

    if (dAmt > s) dAmt = round2(s);

    const discounted = round2(s - dAmt);
    const tAmt = round2(discounted * (Number(taxRate || 0) / 100));
    const grand = round2(Math.max(0, discounted + tAmt));

    setTaxAmount(tAmt);
    setDiscountAmount(dAmt);
    setGrandTotal(grand);
    setDiscountedSubtotal(discounted);
  }, [subtotal, taxRate, discountType, discountValue, discountCode]);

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
            <Title order={2}>Edit Order</Title>
            <Text c="dimmed">Update order information and details</Text>
          </div>
          <Anchor onClick={() => navigate("/order-management")} size="sm">
            ← Back to Orders
          </Anchor>
        </Group>

        {/* Order Info Card */}
        <Paper shadow="sm" p="md" withBorder>
          <Title order={4} mb="md">
            Current Order Information
          </Title>
          <SimpleGrid cols={2} spacing="md">
            <Box>
              <Text size="sm" fw={500} c="dimmed">
                Order ID:
              </Text>
              <Text size="sm" ff="monospace">
                {order.id}
              </Text>
            </Box>
            <Box>
              <Text size="sm" fw={500} c="dimmed">
                Created:
              </Text>
              <Text size="sm">
                {order.created_at
                  ? new Date(order.created_at).toLocaleDateString()
                  : "N/A"}
              </Text>
            </Box>
            <Box>
              <Text size="sm" fw={500} c="dimmed">
                Last Updated:
              </Text>
              <Text size="sm">
                {order.updated_at
                  ? new Date(order.updated_at).toLocaleDateString()
                  : "N/A"}
              </Text>
            </Box>
            <Box>
              <Text size="sm" fw={500} c="dimmed">
                Status:
              </Text>
              <Text size="sm">{order.status || "pending"}</Text>
            </Box>
          </SimpleGrid>
        </Paper>

        {/* Edit Form with editable line items */}
        <Paper shadow="sm" p="xl" withBorder>
          <Title order={4} mb="md">
            Edit Order Details
          </Title>

          <form method="post">
            <Stack gap="md">
              {/* Hidden Order ID */}
              <input type="hidden" name="orderId" value={order.id} />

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
                defaultValue={
                  actionData?.values?.customer_id || order.customer_id
                }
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
                defaultValue={
                  actionData?.values?.order_number || order.order_number || ""
                }
                required
                placeholder="Enter order number"
              />

              {/* Description */}
              <Textarea
                label="Description"
                name="description"
                defaultValue={
                  actionData?.values?.description || order.description || ""
                }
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
                      <th style={{ width: "40%" }}>Description / Product</th>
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
                    lineItems.map(({ id, description, ...rest }) => rest)
                  )}
                />
              </div>

              {/* Financial controls */}
              <Group grow align="flex-end">
                <NumberInput
                  label="Tax Rate (%)"
                  name="tax_rate"
                  value={taxRate}
                  onChange={(v) => setTaxRate(Number(v || 0))}
                  precision={2}
                  min={0}
                />
                <Select
                  label="Discount Type"
                  name="discount_type"
                  value={discountType}
                  onChange={(val) => setDiscountType(val || "none")}
                  data={[
                    { value: "none", label: "None" },
                    { value: "percentage", label: "Percentage (%)" },
                    { value: "fixed", label: "Fixed ($)" },
                  ]}
                />
                <NumberInput
                  label="Discount Value"
                  name="discount_value"
                  value={discountValue}
                  onChange={(v) => setDiscountValue(Number(v || 0))}
                  precision={2}
                  min={0}
                />
              </Group>

              <TextInput
                label="Discount Code (optional)"
                name="discount_code"
                value={discountCode}
                onChange={(e) => setDiscountCode(e.currentTarget.value)}
                placeholder="Enter promo/discount code (e.g. NYMBL20)"
              />

              {/* Totals display (read-only) */}
              <Group grow>
                <TextInput
                  label="Pre-discount Subtotal"
                  value={`$${subtotal.toFixed(2)}`}
                  readOnly
                />
                <TextInput
                  label="Subtotal (after discount)"
                  value={`$${discountedSubtotal.toFixed(2)}`}
                  readOnly
                />
              </Group>

              <Group grow>
                <TextInput
                  label="Tax Amount"
                  value={`$${taxAmount.toFixed(2)}`}
                  readOnly
                />
                <TextInput
                  label="Discount Amount"
                  value={`-$${discountAmount.toFixed(2)}`}
                  readOnly
                />
              </Group>

              <Group>
                <TextInput
                  label="Grand Total"
                  name="total_amount"
                  value={`$${grandTotal.toFixed(2)}`}
                  readOnly
                />
              </Group>

              {/* Hidden fields submitted to server for authoritative computation */}
              <input type="hidden" name="subtotal" value={subtotal.toFixed(2)} />
              <input type="hidden" name="tax_amount" value={taxAmount.toFixed(2)} />
              <input type="hidden" name="discount_amount" value={discountAmount.toFixed(2)} />
              <input type="hidden" name="discount_type" value={discountType} />
              <input type="hidden" name="discount_value" value={discountValue.toString()} />
              <input type="hidden" name="total_amount" value={grandTotal.toFixed(2)} />
              <input type="hidden" name="tax_rate" value={taxRate.toString()} />
              <input type="hidden" name="discount_code" value={discountCode} />

              {/* Status */}
              <Select
                label="Status"
                name="status"
                defaultValue={
                  actionData?.values?.status || order.status || "pending"
                }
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
                    : parseDateString(order.ship_date)
                }
                placeholder="Select ship date"
                description="Optional: Select the expected ship date"
                clearable
              />

              {/* Actions */}
              <Group gap="sm" mt="md">
                <Button type="submit">Update Order</Button>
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

        {/* Additional Actions */}
        <Paper shadow="sm" p="md" withBorder>
          <Title order={4} mb="md">
            Additional Actions
          </Title>
          <Button
            component={Link}
            to={`/order-management/view?orderId=${order.id}`}
            variant="default"
            fullWidth
          >
            View Order Details
          </Button>
        </Paper>
      </Stack>
    </Container>
  );
}
