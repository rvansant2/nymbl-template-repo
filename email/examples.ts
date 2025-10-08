// Email Service Usage Examples
import {
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendOrderConfirmationEmail,
  sendEmail,
  createCtaEmail,
  EmailService,
} from "./index";

// Example 1: Send a welcome email
export const exampleWelcomeEmail = async () => {
  try {
    const success = await sendWelcomeEmail(
      "john@example.com",
      "John Doe",
      "https://myapp.com/login"
    );
    console.log("Welcome email sent:", success);
  } catch (error) {
    console.error("Failed to send welcome email:", error);
  }
};

// Example 2: Send a password reset email
export const examplePasswordResetEmail = async () => {
  try {
    const success = await sendPasswordResetEmail(
      "user@example.com",
      "reset-token-123",
      "Jane Smith"
    );
    console.log("Password reset email sent:", success);
  } catch (error) {
    console.error("Failed to send password reset email:", error);
  }
};

// Example 3: Send an order confirmation email with detailed items
export const exampleOrderConfirmationEmail = async () => {
  try {
    const success = await sendOrderConfirmationEmail("customer@example.com", {
      orderNumber: "ORD-2024-001",
      customerName: "Alice Johnson",
      total: "$149.99",
      items: [
        { name: "Premium Widget", quantity: 2, price: "$49.99" },
        { name: "Shipping", quantity: 1, price: "$50.01" },
      ],
      orderUrl: "https://myapp.com/orders/ORD-2024-001",
    });
    console.log("Order confirmation email sent:", success);
  } catch (error) {
    console.error("Failed to send order confirmation email:", error);
  }
};

// Example 4: Send a custom CTA email using the template
export const exampleCustomCtaEmail = async () => {
  try {
    const template = createCtaEmail({
      title: "Special Offer Inside!",
      subtitle: "Limited time only",
      content:
        "<p>Check out our amazing new features and get 20% off your next purchase!</p>",
      ctaText: "Claim Your Discount",
      ctaUrl: "https://myapp.com/special-offer",
      secondaryCtaText: "Learn More",
      secondaryCtaUrl: "https://myapp.com/features",
    });

    const success = await sendEmail({
      to: "prospect@example.com",
      subject: template.subject,
      html: template.html,
      text: template.text,
    });
    console.log("Custom CTA email sent:", success);
  } catch (error) {
    console.error("Failed to send custom CTA email:", error);
  }
};

// Example 5: Using a custom email service configuration
export const exampleCustomConfiguration = async () => {
  const customEmailService = new EmailService({
    host: "smtp.custom-provider.com",
    port: 587,
    secure: false,
    auth: {
      user: "custom-user",
      pass: "custom-password",
    },
    from: "noreply@custom-domain.com",
  });

  try {
    const success = await customEmailService.sendWelcomeEmail(
      "user@custom-domain.com",
      "Custom User"
    );
    console.log("Custom email sent:", success);
  } catch (error) {
    console.error("Failed to send custom email:", error);
  }
};

// Example 6: Send a simple custom email
export const exampleSimpleCustomEmail = async () => {
  try {
    const success = await sendEmail({
      to: "recipient@example.com",
      subject: "Custom Subject",
      html: "<h1>Hello!</h1><p>This is a custom HTML email.</p>",
      text: "Hello! This is a custom text email.",
    });
    console.log("Custom email sent:", success);
  } catch (error) {
    console.error("Failed to send custom email:", error);
  }
};
