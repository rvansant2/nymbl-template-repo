/**
 * Password Setup Page - Complete Registration Flow
 *
 * This page handles the second step of the email-only registration process.
 * Users arrive here via a secure link sent to their email after initial registration.
 *
 * Flow:
 * 1. User registers with email only → gets secure token via email
 * 2. User clicks email link → arrives at this page with token in URL
 * 3. Token is validated server-side in loader
 * 4. User sets password → completes registration → redirects to login
 *
 * Security Features:
 * - Token validation on page load (server-side)
 * - 24-hour token expiry enforcement
 * - Password strength requirements with real-time feedback
 * - One-time token usage (cleared after successful password set)
 */

import { redirect, useNavigate, useSearchParams } from "react-router";
import { Form, useNavigation, Link, useActionData } from "react-router";
import { useEffect, useState } from "react";
import { completePasswordSetup } from "../../auth";
import { validatePasswordResetToken } from "../../auth/userService";
import {
  Container,
  Stack,
  Title,
  Text,
  PasswordInput,
  Button,
  Alert,
  Anchor,
  Center,
  Paper,
  List,
  ThemeIcon,
} from "@mantine/core";
import { FaCheck, FaCircle } from "react-icons/fa6";

import type { Route } from "./+types/auth.changepassword";

/**
 * Page metadata for SEO and browser tab
 */
export function meta({}: Route.MetaArgs) {
  return [
    { title: "Set Your Password" },
    {
      name: "description",
      content: "Complete your registration by setting your password",
    },
  ];
}

/**
 * Form submission handler - processes password setup
 *
 * This action runs when the user submits the password form.
 * It validates the password requirements and completes the registration.
 *
 * Security validations:
 * - Ensures all form fields are present
 * - Confirms password and confirmation match
 * - Enforces password strength requirements (length, uppercase, number, special char)
 *
 * On success: Redirects to login page with success message
 * On failure: Returns error for display in UI
 */
export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const token = formData.get("token");
  const password = formData.get("password");
  const confirmPassword = formData.get("confirmPassword");

  // Validate form data types
  if (
    typeof token !== "string" ||
    typeof password !== "string" ||
    typeof confirmPassword !== "string"
  ) {
    return { error: "All fields are required" };
  }

  // Ensure passwords match
  if (password !== confirmPassword) {
    return { error: "Passwords do not match" };
  }

  // Enforce password strength requirements (same as userService.validatePassword)
  if (password.length < 8) {
    return { error: "Password must be at least 8 characters long" };
  }

  if (!/[A-Z]/.test(password)) {
    return { error: "Password must contain at least one uppercase letter" };
  }

  if (!/[0-9]/.test(password)) {
    return { error: "Password must contain at least one number" };
  }

  if (!/[!@#$%^&*]/.test(password)) {
    return {
      error: "Password must contain at least one special character (!@#$%^&*)",
    };
  }

  // Complete the password setup process
  // This will:
  // 1. Validate the token is still valid and not expired
  // 2. Hash and store the password
  // 3. Mark email as verified
  // 4. Clear the reset token (one-time use)
  const result = await completePasswordSetup(token, password);

  if (!result.success) {
    return { error: result.error || "Failed to set password" };
  }

  // Success! Redirect to login with success message
  return redirect(
    "/auth/login?message=Password set successfully! You can now log in."
  );
}

/**
 * Page loader - validates token before showing the form
 *
 * This runs on the server before the page renders. It's a critical security check
 * that ensures only users with valid, non-expired tokens can access this page.
 *
 * Security checks:
 * 1. Ensures token exists in URL query params
 * 2. Validates token against database (checks if exists and not expired)
 * 3. Redirects to registration with error if token is invalid/expired
 *
 * This prevents:
 * - Users accessing the page without a token
 * - Users using expired tokens (24+ hours old)
 * - Users reusing tokens that have already been consumed
 */
export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const token = url.searchParams.get("token");

  // Ensure token exists in URL
  if (!token) {
    throw redirect("/auth/register?error=Invalid password setup link");
  }

  // Validate token on server side - this checks:
  // - Token exists in database
  // - Token hasn't expired (24 hours)
  // - Token hash matches what's stored
  try {
    const user = await validatePasswordResetToken(token);
    if (!user) {
      throw redirect(
        "/auth/register?error=This password setup link has expired or is invalid. Please register again."
      );
    }
  } catch (error) {
    throw redirect("/auth/register?error=Invalid password setup link");
  }

  // Token is valid - pass it to the component for form submission
  return { token };
}

/**
 * Password Setup Component
 *
 * This is the main React component that renders the password setup form.
 * It provides real-time password strength feedback and handles form submission.
 */
export default function ChangePassword({ loaderData }: Route.ComponentProps) {
  // React Router hooks for navigation and form state
  const navigation = useNavigation();
  const navigate = useNavigate();
  const actionResult = useActionData() as any;
  const [searchParams] = useSearchParams();
  const { token } = loaderData; // Token from loader (already validated)

  // State for real-time password strength indicator
  const [passwordStrength, setPasswordStrength] = useState({
    length: false, // At least 8 characters
    uppercase: false, // Has uppercase letter
    number: false, // Has number
    special: false, // Has special character
  });

  /**
   * Real-time password strength checker
   * Updates the visual indicators as user types
   */
  const checkPasswordStrength = (password: string) => {
    setPasswordStrength({
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[!@#$%^&*]/.test(password),
    });
  };

  return (
    <Center style={{ minHeight: "100vh" }}>
      <Container size="xs">
        <Paper shadow="md" p="xl" withBorder>
          <Stack gap="lg">
            <Stack gap="xs" align="center">
              <Title order={2}>Set Your Password</Title>
              <Text size="sm" c="dimmed">
                Complete your registration by creating a secure password
              </Text>
            </Stack>

            <Form method="post">
              <Stack gap="md">
                {/* Hidden field to pass validated token to action */}
                <input type="hidden" name="token" value={token} />

                <PasswordInput
                  id="password"
                  name="password"
                  label="New Password"
                  autoComplete="new-password"
                  required
                  onChange={(e) => checkPasswordStrength(e.target.value)}
                  disabled={navigation.state === "submitting"}
                  placeholder="Create a secure password"
                />

                <PasswordInput
                  id="confirmPassword"
                  name="confirmPassword"
                  label="Confirm Password"
                  autoComplete="new-password"
                  required
                  disabled={navigation.state === "submitting"}
                  placeholder="Confirm your password"
                />

                {/* Real-time Password Strength Indicator */}
                <Alert color="gray" title="Password requirements">
                  <List spacing="xs" size="sm" center>
                    <List.Item
                      icon={
                        <ThemeIcon
                          color={passwordStrength.length ? "green" : "gray"}
                          size={20}
                          radius="xl"
                        >
                          {passwordStrength.length ? (
                            <FaCheck size={12} />
                          ) : (
                            <FaCircle size={8} />
                          )}
                        </ThemeIcon>
                      }
                    >
                      <Text
                        c={passwordStrength.length ? "green" : "dimmed"}
                        size="sm"
                      >
                        At least 8 characters
                      </Text>
                    </List.Item>
                    <List.Item
                      icon={
                        <ThemeIcon
                          color={passwordStrength.uppercase ? "green" : "gray"}
                          size={20}
                          radius="xl"
                        >
                          {passwordStrength.uppercase ? (
                            <FaCheck size={12} />
                          ) : (
                            <FaCircle size={8} />
                          )}
                        </ThemeIcon>
                      }
                    >
                      <Text
                        c={passwordStrength.uppercase ? "green" : "dimmed"}
                        size="sm"
                      >
                        One uppercase letter
                      </Text>
                    </List.Item>
                    <List.Item
                      icon={
                        <ThemeIcon
                          color={passwordStrength.number ? "green" : "gray"}
                          size={20}
                          radius="xl"
                        >
                          {passwordStrength.number ? (
                            <FaCheck size={12} />
                          ) : (
                            <FaCircle size={8} />
                          )}
                        </ThemeIcon>
                      }
                    >
                      <Text
                        c={passwordStrength.number ? "green" : "dimmed"}
                        size="sm"
                      >
                        One number
                      </Text>
                    </List.Item>
                    <List.Item
                      icon={
                        <ThemeIcon
                          color={passwordStrength.special ? "green" : "gray"}
                          size={20}
                          radius="xl"
                        >
                          {passwordStrength.special ? (
                            <FaCheck size={12} />
                          ) : (
                            <FaCircle size={8} />
                          )}
                        </ThemeIcon>
                      }
                    >
                      <Text
                        c={passwordStrength.special ? "green" : "dimmed"}
                        size="sm"
                      >
                        One special character (!@#$%^&*)
                      </Text>
                    </List.Item>
                  </List>
                </Alert>

                {/* Error Display */}
                {actionResult?.error && (
                  <Alert color="red" title="Error">
                    {actionResult.error}
                  </Alert>
                )}

                <Button
                  type="submit"
                  disabled={navigation.state === "submitting"}
                  fullWidth
                  loading={navigation.state === "submitting"}
                >
                  {navigation.state === "submitting"
                    ? "Setting password..."
                    : "Set Password & Complete Registration"}
                </Button>

                <Center>
                  <Anchor
                    component={Link}
                    to="/auth/register"
                    size="sm"
                    c="dimmed"
                  >
                    Need a new setup link?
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
