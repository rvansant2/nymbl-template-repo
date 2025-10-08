import type { Route } from "./+types/edit";
import { redirect, useNavigate, Link } from "react-router";
import { getProductById, updateProduct } from "../../../auth/productService";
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
} from "@mantine/core";

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const productId = url.searchParams.get("productId");

  if (!productId) {
    throw new Response("Product ID is required", { status: 400 });
  }

  const product = await getProductById(productId);

  if (!product) {
    throw new Response("Product not found", { status: 404 });
  }

  return { product };
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const productId = formData.get("productId") as string;
  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const price = formData.get("price") as string;
  const category = formData.get("category") as string;
  const status = formData.get("status") as "active" | "inactive";

  if (!productId || !name) {
    return {
      error: "Product ID and name are required",
      values: { productId, name, description, price, category, status },
    };
  }

  // Price validation
  if (price && isNaN(parseFloat(price))) {
    return {
      error: "Please enter a valid price",
      values: { productId, name, description, price, category, status },
    };
  }

  // Update product
  const success = await updateProduct(productId, {
    name,
    description: description || undefined,
    price: price || undefined,
    category: category || undefined,
    status,
  });

  if (!success) {
    return {
      error: "Failed to update product",
      values: { productId, name, description, price, category, status },
    };
  }

  // Redirect back to product management
  return redirect("/product-management");
}

export default function EditProduct({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const { product } = loaderData;
  const navigate = useNavigate();

  return (
    <Container size="md">
      <Stack gap="lg">
        {/* Header */}
        <Group justify="space-between" align="flex-start">
          <div>
            <Title order={2}>Edit Product</Title>
            <Text c="dimmed">Update product information and details</Text>
          </div>
          <Anchor onClick={() => navigate("/product-management")} size="sm">
            ← Back to Products
          </Anchor>
        </Group>

        {/* Product Info Card */}
        <Paper shadow="sm" p="md" withBorder>
          <Title order={4} mb="md">
            Current Product Information
          </Title>
          <SimpleGrid cols={2} spacing="md">
            <Box>
              <Text size="sm" fw={500} c="dimmed">
                Product ID:
              </Text>
              <Text size="sm" ff="monospace">
                {product.id}
              </Text>
            </Box>
            <Box>
              <Text size="sm" fw={500} c="dimmed">
                Created:
              </Text>
              <Text size="sm">
                {product.created_at
                  ? new Date(product.created_at).toLocaleDateString()
                  : "N/A"}
              </Text>
            </Box>
            <Box>
              <Text size="sm" fw={500} c="dimmed">
                Last Updated:
              </Text>
              <Text size="sm">
                {product.updated_at
                  ? new Date(product.updated_at).toLocaleDateString()
                  : "N/A"}
              </Text>
            </Box>
            <Box>
              <Text size="sm" fw={500} c="dimmed">
                Status:
              </Text>
              <Text size="sm">{product.status}</Text>
            </Box>
          </SimpleGrid>
        </Paper>

        {/* Edit Form */}
        <Paper shadow="sm" p="xl" withBorder>
          <Title order={4} mb="md">
            Edit Product Details
          </Title>

          <form method="post">
            <Stack gap="md">
              {/* Hidden Product ID */}
              <input type="hidden" name="productId" value={product.id} />

              {/* Error Message */}
              {actionData?.error && (
                <Alert color="red" title="Error">
                  {actionData.error}
                </Alert>
              )}

              {/* Product Name */}
              <TextInput
                label="Product Name"
                name="name"
                defaultValue={actionData?.values?.name || product.name || ""}
                required
                placeholder="Enter product name"
              />

              {/* Description */}
              <Textarea
                label="Description"
                name="description"
                defaultValue={
                  actionData?.values?.description || product.description || ""
                }
                placeholder="Enter product description"
                minRows={4}
              />

              {/* Price */}
              <TextInput
                label="Price"
                name="price"
                type="number"
                step="0.01"
                defaultValue={actionData?.values?.price || product.price || ""}
                placeholder="0.00"
                leftSection={<Text size="sm">$</Text>}
                description="Enter the product price"
              />

              {/* Category */}
              <TextInput
                label="Category"
                name="category"
                defaultValue={
                  actionData?.values?.category || product.category || ""
                }
                placeholder="Enter product category"
              />

              {/* Status */}
              <Select
                label="Status"
                name="status"
                defaultValue={actionData?.values?.status || product.status}
                data={[
                  { value: "active", label: "Active" },
                  { value: "inactive", label: "Inactive" },
                ]}
                required
              />

              {/* Actions */}
              <Group gap="sm" mt="md">
                <Button type="submit">Update Product</Button>
                <Button
                  type="button"
                  variant="default"
                  onClick={() => navigate("/product-management")}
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
            to={`/product-management/view?productId=${product.id}`}
            variant="default"
            fullWidth
          >
            View Product Details
          </Button>
        </Paper>
      </Stack>
    </Container>
  );
}
