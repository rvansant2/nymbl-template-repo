import ProductGrid from "./product-grid";
import { Stack, Title } from "@mantine/core";

export default function ProductManagement() {
  const grid = <ProductGrid />;
  return (
    <Stack gap="lg">
      <Title order={2}>Product Management</Title>
      {grid}
    </Stack>
  );
}
