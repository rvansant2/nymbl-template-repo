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
import { round2, parseDiscountCode } from "~/utils/helpers";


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
  let total_amount_input = formData.get("total_amount") as string;
  const status = formData.get("status") as string;
  const ship_date_raw = formData.get("ship_date");

  // server-side discount code override (if provided)
  const discount_code_raw = formData.get("discount_code") as string | null;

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
          total_amount: total_amount_input,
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
        total_amount: total_amount_input,
        status,
        ship_date,
      },
    };
  }

  // Determine subtotal (either from line_items or provided total_amount)
  let subtotal = 0;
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
            total_amount: total_amount_input,
            status,
            ship_date,
          },
        };
      }
      // normalize
      item.quantity = qty;
      item.unit_price = round2(up);
      item.line_total = round2(qty * up);
      computedTotal += item.line_total;
    }
    subtotal = round2(computedTotal);
  } else {
    // No line items — use provided total as subtotal candidate
    if (total_amount_input && isNaN(parseFloat(total_amount_input))) {
      return {
        error: "Please enter a valid total amount",
        values: {
          customer_id,
          order_number,
          description,
          total_amount: total_amount_input,
          status,
          ship_date,
        },
      };
    }
    subtotal = total_amount_input ? round2(Number(parseFloat(total_amount_input))) : 0;
  }

  // Read tax/discount fields from form and compute final totals server-side (authoritative)
  const tax_rate = Number(formData.get("tax_rate") as string) || 0;
  let discount_type = (formData.get("discount_type") as string) || "none";
  const discount_value_raw = formData.get("discount_value") as string | null;
  let discount_value = discount_value_raw ? Number(discount_value_raw) : 0;

  // If a discount code is provided, parse a numeric value from it and
  // treat it as a percentage discount (overrides manual discount fields).
  if (discount_code_raw && discount_code_raw.trim() !== "") {
    const m = discount_code_raw.match(/(\d+(\.\d+)?)/);
    if (m) {
      const parsed = Number(m[0]);
      if (!Number.isNaN(parsed) && parsed > 0) {
        discount_type = "percentage";
        discount_value = parsed;
      }
    }
  }

  // Compute discount first and cap to subtotal
  let discount_amount = 0;
  if (discount_type === "percentage") {
    discount_amount = round2(subtotal * (discount_value / 100));
  } else if (discount_type === "fixed") {
    discount_amount = round2(discount_value || 0);
  }
  if (discount_amount > subtotal) discount_amount = round2(subtotal);

  // Discounted subtotal then tax on discounted subtotal
  const discounted_subtotal = round2(subtotal - discount_amount);
  const tax_amount = round2(discounted_subtotal * (tax_rate / 100));

  const grand_total = round2(Math.max(0, discounted_subtotal + tax_amount));

  // Create order (include breakdown fields)
  const newOrder = await createOrder({
    customer_id,
    order_number,
    description: description || undefined,
    subtotal: subtotal !== undefined ? subtotal.toString() : undefined,
    tax_rate: tax_rate || undefined,
    tax_amount: tax_amount !== undefined ? tax_amount.toString() : undefined,
    discount_type: discount_type || undefined,
    discount_value: discount_value || undefined,
    discount_code: discount_code_raw || undefined,
    discount_amount: discount_amount !== undefined ? discount_amount.toString() : undefined,
    total_amount: grand_total !== undefined ? grand_total.toString() : undefined,
    status: status || "pending",
    ship_date: ship_date || undefined,
    // pass line_items if present, only with required fields and product_id guaranteed
    ...(line_items.length > 0
      ? {
          line_items: line_items
            .filter((li) => typeof li.product_id === "string" && li.product_id)
            .map((li) => ({
              product_id: li.product_id as string,
              quantity: li.quantity,
            })),
        }
      : {}),
  });

  if (!newOrder) {
    return {
      error: "Failed to create order. Order number may already exist.",
      values: {
        customer_id,
        order_number,
        description,
        total_amount: total_amount_input,
        status,
        ship_date,
      },
    };
  }

  // Redirect back to order management with notice flag so UI can show toast
  return redirect("/order-management?notice=order_created");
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
    actionData?.values?.subtotal
      ? Number(actionData.values.subtotal)
      : actionData?.values?.total_amount
      ? Number(actionData.values.total_amount)
      : 0
  );

  // discounted subtotal (subtotal after discount)
  const [discountedSubtotal, setDiscountedSubtotal] = useState<number>(
    actionData?.values?.subtotal
      ? Number(actionData.values.subtotal)
      : actionData?.values?.total_amount
      ? Number(actionData.values.total_amount)
      : 0
  );

  // Financial fields
  const [taxRate, setTaxRate] = useState<number>(
    actionData?.values?.tax_rate ? Number(actionData.values.tax_rate) : 5
  );
  const [taxAmount, setTaxAmount] = useState<number>(
    actionData?.values?.tax_amount ? Number(actionData.values.tax_amount) : 0
  );

  const [discountType, setDiscountType] = useState<string>(
    actionData?.values?.discount_type || "none"
  );
  const [discountValue, setDiscountValue] = useState<number>(
    actionData?.values?.discount_value
      ? Number(actionData.values.discount_value)
      : 0
  );
  const [discountAmount, setDiscountAmount] = useState<number>(
    actionData?.values?.discount_amount ? Number(actionData.values.discount_amount) : 0
  );

  const [discountCode, setDiscountCode] = useState<string>(
    actionData?.values?.discount_code || ""
  );
  const useDiscountCode = discountCode.trim().length > 0;

  const [grandTotal, setGrandTotal] = useState<number>(
    actionData?.values?.total_amount ? Number(actionData.values.total_amount) : 0
  );

  useEffect(() => {
    const s = lineItems.reduce((acc, it) => acc + (it.line_total || 0), 0);
    setSubtotal(round2(s));
  }, [lineItems]);

  useEffect(() => {
    const s = subtotal || 0;
    // compute discount first, cap to subtotal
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
        // If product_id was updated and we have a product list, populate desc & unit price
        if (patch.product_id && products) {
          const product = products.find((p: any) => p.id === patch.product_id);
          if (product) {
            updated.description = product.name || updated.description;
            const price = product.price ?? product.unit_price ?? 0;
            updated.unit_price = round2(Number(price));
          }
        }
        const qty = Number(updated.quantity) || 0;
        const up = Number(updated.unit_price) || 0;
        updated.line_total = round2(qty * up);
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
                <Group justify="space-between" align="center" mb="xs">
                  <Text fw={600}>Line Items</Text>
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
                              updateLineItem(item.id, { quantity: Number(val) || 0 })
                            }
                            hideControls
                          />
                        </td>
                        <td>
                          <NumberInput
                            min={0}
                            value={item.unit_price}
                            onChange={(val) =>
                              updateLineItem(item.id, {
                                unit_price: round2(Number((val || 0))),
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
                  value={JSON.stringify(lineItems.map(({ id, ...rest }) => rest))}
                />
              </div>

              {/* Financial controls */}
              <Group grow align="flex-end">
                <NumberInput
                  label="Tax Rate (%)"
                  name="tax_rate"
                  value={taxRate}
                  onChange={(v) => setTaxRate(Number(v || 0))}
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
                  min={0}
                />
              </Group>

              <TextInput
                label="Discount Code (optional)"
                name="discount_code"
                value={discountCode}
                onChange={(e) => setDiscountCode(e.currentTarget.value)}
                onBlur={() => parseDiscountCode(discountCode)}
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
              <input type="hidden" name="discount_code" value={discountCode} />
              <input type="hidden" name="total_amount" value={grandTotal.toFixed(2)} />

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
