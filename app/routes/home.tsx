import type { Route } from "./+types/home";
import { Title, Text, Paper, Container, Stack, Center } from "@mantine/core";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Home" },
    { name: "description", content: "Welcome home page" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  // Authentication is now handled by the layout
  return {};
}

export default function Home({ loaderData }: Route.ComponentProps) {
  return (
    <Container size="lg">
      <Stack gap="xl">
        <Center>
          <Title order={1}>Welcome Home</Title>
        </Center>

        <Paper shadow="md" p="xl" radius="md" withBorder>
          <Stack gap="md">
            <Title order={2}>Welcome to your dashboard!</Title>
            <Text c="dimmed" size="lg">
              You're successfully logged in.
            </Text>
          </Stack>
        </Paper>
      </Stack>
    </Container>
  );
}
