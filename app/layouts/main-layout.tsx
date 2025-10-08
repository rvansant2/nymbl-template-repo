import type { Route } from "./+types/main-layout";
import { Outlet, Link, useLocation } from "react-router";
import { AuthClient } from "../utils/auth-client";
import { requireAuth } from "../utils/auth-middleware";
import {
  AppShell,
  Group,
  Title,
  Text,
  Button,
  NavLink,
  Stack,
  Burger,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireAuth(request);
  return { user };
}

export default function MainLayout({ loaderData }: Route.ComponentProps) {
  const location = useLocation();
  const [mobileOpened, { toggle: toggleMobile }] = useDisclosure();
  const [desktopOpened, { toggle: toggleDesktop }] = useDisclosure(true);

  const handleLogout = async () => {
    await AuthClient.logout();
    window.location.href = "/auth/login";
  };

  const navigation = [
    { name: "Home", href: "/", icon: "🏠" },
    // Admin navigation - only visible to admin users
    ...(loaderData.user?.role === "Admin"
      ? [
          {
            name: "Customer Management",
            href: "/customer-management",
            icon: "💼",
          },
          {
            name: "Order Management",
            href: "/order-management",
            icon: "📦",
          },
          {
            name: "Product Management",
            href: "/product-management",
            icon: "🚀",
          },
          {
            name: "User Management",
            href: "/user-management",
            icon: "👥",
          },
        ]
      : []),
    // Add more navigation items here as needed
  ];

  const isActive = (href: string) => {
    if (href === "/" && location.pathname === "/") return true;
    if (href !== "/" && location.pathname.startsWith(href)) return true;
    // Special handling for admin routes
    if (href.startsWith("/admin") && location.pathname.startsWith("/admin"))
      return true;
    return false;
  };

  return (
    <AppShell
      header={{ height: 64 }}
      navbar={{
        width: 260,
        breakpoint: "sm",
        collapsed: { mobile: !mobileOpened, desktop: !desktopOpened },
      }}
      padding="md"
    >
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Group>
            <Burger
              opened={mobileOpened}
              onClick={toggleMobile}
              hiddenFrom="sm"
              size="sm"
            />
            <Burger
              opened={desktopOpened}
              onClick={toggleDesktop}
              visibleFrom="sm"
              size="sm"
            />
            <Title order={3}>New Arsenal</Title>
          </Group>

          <Group gap="md">
            <Text size="sm" c="dimmed">
              Welcome back, {loaderData.user?.email} ({loaderData.user?.role})!
            </Text>
            <Button color="red" size="sm" onClick={handleLogout}>
              Logout
            </Button>
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="md">
        <Stack gap="xs">
          {navigation.map((item) => (
            <NavLink
              key={item.name}
              component={Link}
              to={item.href}
              label={item.name}
              leftSection={<span>{item.icon}</span>}
              active={isActive(item.href)}
            />
          ))}
        </Stack>
      </AppShell.Navbar>

      <AppShell.Main>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
}
