import type { Route } from "./+types/delete";
import { redirect, useNavigate } from "react-router";
import { getProductById, deleteProduct } from "../../../auth/productService";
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
  Badge,
} from "@mantine/core";
import { FaTriangleExclamation } from "react-icons/fa6";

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
  const confirmDelete = formData.get("confirmDelete") as string;

  if (!productId) {
    return {
      error: "Product ID is required",
    };
  }

  // Only proceed if user confirmed deletion
  if (confirmDelete !== "yes") {
    return {
      error: "Deletion must be confirmed",
    };
  }

  // Delete the product
  const success = await deleteProduct(productId);

  if (!success) {
    return {
      error: "Failed to delete product",
    };
  }

  // Redirect back to product management
  return redirect("/product-management");
}

export default function DeleteProductModal({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const { product } = loaderData;
  const navigate = useNavigate();

  const handleCancel = () => {
    navigate(-1); // Go back to previous page
  };

  const formatPrice = (price: string | null) => {
    if (!price) return "N/A";
    return `$${parseFloat(price).toFixed(2)}`;
  };

  return (
    <Modal
      opened={true}
      onClose={handleCancel}
      title="Delete Product"
      centered
      size="md"
    >
      <Stack gap="md">
        {/* Warning Icon */}
        <Center>
          <ThemeIcon color="red" size={64} radius="xl" variant="light">
            <FaTriangleExclamation size={32} />
          </ThemeIcon>
        </Center>

        {/* Warning Message */}
        <Box style={{ textAlign: "center" }}>
          <Title order={4} mb="xs">
            Are you sure you want to delete this product?
          </Title>
          <Text size="sm" c="dimmed">
            This action cannot be undone. This will permanently delete the
            product and remove all associated data.
          </Text>
        </Box>

        {/* Product Details */}
        <Alert color="gray" title="Product Details">
          <Stack gap="xs">
            <Group justify="space-between">
              <Text size="sm" fw={500}>
                Name:
              </Text>
              <Text size="sm">{product.name || "N/A"}</Text>
            </Group>
            <Group justify="space-between">
              <Text size="sm" fw={500}>
                Price:
              </Text>
              <Text size="sm">{formatPrice(product.price)}</Text>
            </Group>
            <Group justify="space-between">
              <Text size="sm" fw={500}>
                Category:
              </Text>
              <Text size="sm">{product.category || "N/A"}</Text>
            </Group>
            <Group justify="space-between">
              <Text size="sm" fw={500}>
                Status:
              </Text>
              <Badge color={product.status === "active" ? "green" : "gray"}>
                {product.status}
              </Badge>
            </Group>
            <Group justify="space-between">
              <Text size="sm" fw={500}>
                Product ID:
              </Text>
              <Text size="xs" ff="monospace">
                {product.id}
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
            <input type="hidden" name="productId" value={product.id} />

            {/* Confirmation Checkbox */}
            <Checkbox
              id="confirmDelete"
              name="confirmDelete"
              value="yes"
              label="I understand this action cannot be undone"
            />

            {/* Actions */}
            <Group gap="sm" grow>
              <Button type="submit" color="red">
                Delete Product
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
