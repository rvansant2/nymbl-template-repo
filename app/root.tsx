import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";

import type { Route } from "./+types/root";
import "./app.css";
import "@mantine/core/styles.css";
import "@mantine/dates/styles.css";
import "@mantine/dropzone/styles.css";
import "@mantine/notifications/styles.css";
import "./theme/theme.css";
import {
  ColorSchemeScript,
  MantineProvider,
  Container,
  Stack,
  Title,
  Text,
  Code,
} from "@mantine/core";
import { Notifications } from "@mantine/notifications";
import { theme } from "./theme/mantine-theme";
import { ColorSchemeProvider } from "./theme/ColorSchemeProvider";

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
        <ColorSchemeScript defaultColorScheme="auto" />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return (
    <MantineProvider theme={theme}>
      <ColorSchemeProvider defaultColorScheme="auto">
        <Notifications />
        <Outlet />
      </ColorSchemeProvider>
    </MantineProvider>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <MantineProvider theme={theme}>
      <ColorSchemeProvider defaultColorScheme="auto">
        <Notifications />
        <Container size="lg" pt="xl">
          <Stack gap="md">
            <Title order={1}>{message}</Title>
            <Text>{details}</Text>
            {stack && (
              <Code block style={{ overflowX: "auto" }}>
                {stack}
              </Code>
            )}
          </Stack>
        </Container>
      </ColorSchemeProvider>
    </MantineProvider>
  );
}
