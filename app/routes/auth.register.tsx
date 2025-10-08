import { redirect, useNavigate } from "react-router";
import { Form, useNavigation, Link, useActionData } from "react-router";
import { useEffect } from "react";
import { register as registerUser, initiatePasswordSetup } from "../../auth";
import { sendSetPasswordEmail } from "../../email";
import {
  Container,
  Stack,
  Title,
  Text,
  TextInput,
  Button,
  Alert,
  Anchor,
  Center,
  Paper,
  ThemeIcon,
} from "@mantine/core";
import { FaCircleCheck } from "react-icons/fa6";

import type { Route } from "./+types/auth.register";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Register" },
    { name: "description", content: "Create a new account" },
  ];
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const email = formData.get("email");

  if (typeof email !== "string" || !email.trim()) {
    return { error: "Email address is required" };
  }

  // Basic email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) {
    return { error: "Please enter a valid email address" };
  }

  // Register user (email only)
  const result = await registerUser(email.trim());

  if (!result.success) {
    return { error: result.error || "Registration failed" };
  }

  // Initiate password setup process
  try {
    const passwordSetup = await initiatePasswordSetup(email.trim());

    if (!passwordSetup.success || !passwordSetup.token) {
      return { error: "Failed to send password setup email" };
    }

    // Send password setup email
    const userName = email.split("@")[0]; // Use email prefix as name
    await sendSetPasswordEmail(email.trim(), passwordSetup.token, userName);
    console.log("Password setup email sent successfully to:", email);
  } catch (emailError) {
    console.error("Failed to send password setup email:", emailError);
    return {
      error:
        "Registration successful, but failed to send setup email. Please contact support.",
    };
  }

  // Return success
  return {
    success: true,
    message:
      "Thank you for registering! We've sent you an email with instructions to set up your password. Please check your inbox and follow the link to complete your registration.",
    user: result.user,
  };
}

export async function loader({ request }: Route.LoaderArgs) {
  return {};
}

export default function Register({ actionData }: Route.ComponentProps) {
  const navigation = useNavigation();
  const navigate = useNavigate();
  const actionResult = useActionData() as any;

  // Handle successful registration
  useEffect(() => {
    if (actionResult?.success) {
      // Show success message and don't auto-redirect
      // User needs to check their email first
    }
  }, [actionResult, navigate]);

  return (
    <Center style={{ minHeight: "100vh" }}>
      <Container size="xs">
        <Paper shadow="md" p="xl" withBorder>
          <Stack gap="lg">
            <Stack gap="xs" align="center">
              <Title order={2}>Create your account</Title>
              <Text size="sm" c="dimmed">
                Or{" "}
                <Anchor component={Link} to="/auth/login">
                  sign in to existing account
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
                  disabled={navigation.state === "submitting"}
                  placeholder="Enter your email address"
                />

                {actionResult?.success && (
                  <Alert
                    color="green"
                    title={
                      <Stack gap="xs" align="flex-start">
                        <Center inline>
                          <ThemeIcon
                            color="green"
                            variant="light"
                            size="lg"
                            mr="xs"
                          >
                            <FaCircleCheck />
                          </ThemeIcon>
                          <Text fw={500}>Registration Successful!</Text>
                        </Center>
                      </Stack>
                    }
                  >
                    <Stack gap="sm">
                      <Text size="sm">{actionResult.message}</Text>
                      <Anchor component={Link} to="/auth/login" size="sm">
                        Return to login page
                      </Anchor>
                    </Stack>
                  </Alert>
                )}

                {actionData?.error && (
                  <Alert color="red" title="Error">
                    {actionData.error}
                  </Alert>
                )}

                <Button
                  type="submit"
                  disabled={
                    navigation.state === "submitting" || actionResult?.success
                  }
                  fullWidth
                  loading={navigation.state === "submitting"}
                >
                  {navigation.state === "submitting"
                    ? "Sending email..."
                    : actionResult?.success
                      ? "Email sent!"
                      : "Get started"}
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
