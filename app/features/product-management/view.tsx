import type { Route } from "./+types/view";
import { useNavigate, Link } from "react-router";
import { getProductById } from "../../../auth/productService";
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
} from "@mantine/core";
import { FaPencil, FaTrash, FaBox } from "react-icons/fa6";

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

export default function ViewProduct({ loaderData }: Route.ComponentProps) {
  const { product } = loaderData;
  const navigate = useNavigate();

  const formatDate = (date: Date | undefined) => {
    if (!date) return "N/A";
    return (
      new Date(date).toLocaleDateString() +
      " at " +
      new Date(date).toLocaleTimeString()
    );
  };

  const formatPrice = (price: string | null) => {
    if (!price) return "N/A";
    return `$${parseFloat(price).toFixed(2)}`;
  };

  return (
    <Container size="lg">
      <Stack gap="lg">
        {/* Header */}
        <Group justify="space-between" align="flex-start">
          <div>
            <Title order={2}>Product Details</Title>
            <Text c="dimmed">
              View complete product information and details
            </Text>
          </div>
          <Anchor onClick={() => navigate("/product-management")} size="sm">
            ← Back to Products
          </Anchor>
        </Group>

        {/* Product Overview Card */}
        <Paper shadow="sm" p="lg" withBorder>
          <Group justify="space-between" align="flex-start">
            <Group>
              <Avatar color="primary" size="lg" radius="xl">
                <FaBox size={24} />
              </Avatar>
              <div>
                <Group gap="xs">
                  <Title order={3}>{product.name || "Unnamed Product"}</Title>
                  <Badge color={product.status === "active" ? "green" : "gray"}>
                    {product.status}
                  </Badge>
                </Group>
                <Text c="dimmed" size="sm">
                  {product.category || "Uncategorized"}
                </Text>
              </div>
            </Group>
            <Button
              component={Link}
              to={`/product-management/edit?productId=${product.id}`}
              leftSection={<FaPencil size={16} />}
            >
              Edit Product
            </Button>
          </Group>
        </Paper>

        {/* Detailed Information */}
        <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
          {/* Product Information */}
          <Paper shadow="sm" p="md" withBorder>
            <Title order={4} mb="md">
              Product Information
            </Title>
            <Stack gap="sm">
              <Box>
                <Text size="sm" c="dimmed" fw={500}>
                  Product ID
                </Text>
                <Text size="sm" ff="monospace">
                  {product.id}
                </Text>
              </Box>
              <Box>
                <Text size="sm" c="dimmed" fw={500}>
                  Name
                </Text>
                <Text size="sm">{product.name || "N/A"}</Text>
              </Box>
              <Box>
                <Text size="sm" c="dimmed" fw={500}>
                  Category
                </Text>
                <Text size="sm">{product.category || "N/A"}</Text>
              </Box>
              <Box>
                <Text size="sm" c="dimmed" fw={500}>
                  Status
                </Text>
                <Badge color={product.status === "active" ? "green" : "gray"}>
                  {product.status}
                </Badge>
              </Box>
            </Stack>
          </Paper>

          {/* Pricing Information */}
          <Paper shadow="sm" p="md" withBorder>
            <Title order={4} mb="md">
              Pricing & Timeline
            </Title>
            <Stack gap="sm">
              <Box>
                <Text size="sm" c="dimmed" fw={500}>
                  Price
                </Text>
                <Text size="lg" fw={600}>
                  {formatPrice(product.price)}
                </Text>
              </Box>
              <Box>
                <Text size="sm" c="dimmed" fw={500}>
                  Created
                </Text>
                <Text size="sm">{formatDate(product.created_at)}</Text>
              </Box>
              <Box>
                <Text size="sm" c="dimmed" fw={500}>
                  Last Updated
                </Text>
                <Text size="sm">{formatDate(product.updated_at)}</Text>
              </Box>
            </Stack>
          </Paper>
        </SimpleGrid>

        {/* Description */}
        <Paper shadow="sm" p="md" withBorder>
          <Title order={4} mb="md">
            Description
          </Title>
          <Text size="sm">
            {product.description || "No description available."}
          </Text>
        </Paper>

        {/* Quick Actions */}
        <Paper shadow="sm" p="md" withBorder>
          <Title order={4} mb="md">
            Quick Actions
          </Title>
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
            <Button
              component={Link}
              to={`/product-management/edit?productId=${product.id}`}
              leftSection={<FaPencil size={16} />}
              fullWidth
            >
              Edit Product
            </Button>
            <Button
              component={Link}
              to={`/product-management/delete?productId=${product.id}`}
              color="red"
              leftSection={<FaTrash size={16} />}
              fullWidth
            >
              Delete Product
            </Button>
          </SimpleGrid>
        </Paper>
      </Stack>
    </Container>
  );
}
