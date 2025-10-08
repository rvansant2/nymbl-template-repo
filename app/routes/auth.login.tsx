import { redirect, useNavigate } from "react-router";
import { Form, useNavigation, Link, useActionData } from "react-router";
import { useEffect } from "react";
import { authenticate } from "../../auth";
import { AuthClient } from "../utils/auth-client";
import {
  Container,
  Stack,
  Title,
  Text,
  TextInput,
  PasswordInput,
  Button,
  Alert,
  Anchor,
  Center,
  Paper,
} from "@mantine/core";

import type { Route } from "./+types/auth.login";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Login" },
    { name: "description", content: "Login to your account" },
  ];
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const email = formData.get("email");
  const password = formData.get("password");

  if (typeof email !== "string" || typeof password !== "string") {
    return { error: "Email and password are required" };
  }

  const result = await authenticate(email.trim(), password);

  if (!result.success) {
    return { error: result.error || "Login failed" };
  }

  return {
    success: true,
    accessToken: result.token,
    refreshToken: result.refreshToken,
    user: result.user,
  };
}

export async function loader({ request }: Route.LoaderArgs) {
  // Check if user is already logged in
  // This would check for existing session/token
  return {};
}

export default function Login({ actionData }: Route.ComponentProps) {
  const navigation = useNavigation();
  const navigate = useNavigate();
  const actionResult = useActionData() as any;

  // Handle successful login
  useEffect(() => {
    const handleLogin = async () => {
      if (
        actionResult?.success &&
        actionResult?.accessToken &&
        actionResult?.refreshToken
      ) {
        try {
          // First, set the refresh token cookie via API call
          const apiResponse = await fetch("/api/auth/login", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              accessToken: actionResult.accessToken,
              refreshToken: actionResult.refreshToken,
            }),
            credentials: "include",
          });

          if (!apiResponse.ok) {
            console.error("Failed to set refresh token cookie");
            return;
          }

          // Store access token in localStorage
          AuthClient.setAccessToken(actionResult.accessToken);

          // Redirect to home after successful login
          navigate("/");
        } catch (error) {
          console.error("Error during login process:", error);
        }
      }
    };

    handleLogin();
  }, [actionResult, navigate]);

  return (
    <Center style={{ minHeight: "100vh" }}>
      <Container size="xs">
        <Paper shadow="md" p="xl" withBorder>
          <Stack gap="lg">
            <Stack gap="xs" align="center">
              <Title order={2}>Sign in to your account</Title>
              <Text size="sm" c="dimmed">
                Or{" "}
                <Anchor component={Link} to="/auth/register">
                  create a new account
                </Anchor>
              </Text>
            </Stack>

            <Form method="post">
              <Stack gap="md">
                <TextInput
                  id="email"
                  name="email"
                  type="email"
                  label="Email address"
                  autoComplete="email"
                  required
                  placeholder="Enter your email"
                />

                <PasswordInput
                  id="password"
                  name="password"
                  label="Password"
                  autoComplete="current-password"
                  required
                  placeholder="Enter your password"
                />

                {actionResult?.success && (
                  <Alert color="green" title="Success">
                    Login successful! Redirecting...
                  </Alert>
                )}

                {actionData?.error && (
                  <Alert color="red" title="Error">
                    {actionData.error}
                  </Alert>
                )}

                <Button
                  type="submit"
                  disabled={navigation.state === "submitting"}
                  fullWidth
                  loading={navigation.state === "submitting"}
                >
                  {navigation.state === "submitting"
                    ? "Signing in..."
                    : "Sign in"}
                </Button>

                <Center>
                  <Anchor component={Link} to="/" size="sm" c="dimmed">
                    Back to home
                  </Anchor>
                </Center>
              </Stack>
            </Form>
          </Stack>
        </Paper>
      </Container>
    </Center>
  );
}
