# Email Service

A comprehensive email service built with Nodemailer for sending various types of emails with beautiful HTML templates.

## Features

- ✅ **SMTP Configuration** - Flexible SMTP settings via environment variables
- ✅ **HTML Templates** - Professional, responsive email templates
- ✅ **Pre-built Templates** - Welcome, password reset, order confirmation emails
- ✅ **Custom Templates** - Create your own email templates
- ✅ **Call-to-Action Buttons** - Prominent CTA buttons in all templates
- ✅ **Responsive Design** - Mobile-friendly email layouts
- ✅ **Error Handling** - Comprehensive error handling and logging
- ✅ **TypeScript Support** - Full TypeScript types and IntelliSense

## Setup

### 1. Environment Variables

Add these to your `.env` file:

```bash
# SMTP Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=your-email@gmail.com

# Frontend URL for links
FRONTEND_URL=http://localhost:3000
```

### 2. Gmail App Password Setup

If using Gmail, you'll need an App Password:

1. Go to Google Account settings
2. Enable 2-Factor Authentication
3. Generate an App Password
4. Use the App Password as `SMTP_PASS`

## Usage

### Basic Email Sending

```typescript
import { sendEmail } from "~/email";

await sendEmail({
  to: "user@example.com",
  subject: "Hello!",
  html: "<h1>Welcome!</h1>",
  text: "Welcome to our platform!",
});
```

### Pre-built Email Templates

#### Welcome Email

```typescript
import { sendWelcomeEmail } from "~/email";

await sendWelcomeEmail(
  "user@example.com",
  "John Doe",
  "https://myapp.com/login" // optional
);
```

#### Password Reset Email

```typescript
import { sendPasswordResetEmail } from "~/email";

await sendPasswordResetEmail(
  "user@example.com",
  "reset-token-123",
  "John Doe" // optional
);
```

#### Order Confirmation Email

```typescript
import { sendOrderConfirmationEmail } from "~/email";

await sendOrderConfirmationEmail("customer@example.com", {
  orderNumber: "ORD-2024-001",
  customerName: "John Doe",
  total: "$149.99",
  items: [
    { name: "Premium Widget", quantity: 2, price: "$49.99" },
    { name: "Shipping", quantity: 1, price: "$50.01" },
  ],
  orderUrl: "https://myapp.com/orders/ORD-2024-001", // optional
});
```

### Custom CTA Email

```typescript
import { createCtaEmail, sendEmail } from "~/email";

const template = createCtaEmail({
  title: "Special Offer!",
  subtitle: "Limited time only",
  content: "<p>Get 50% off your next purchase with code SAVE50</p>",
  ctaText: "Claim Offer",
  ctaUrl: "https://myapp.com/offer",
  secondaryCtaText: "Learn More", // optional
  secondaryCtaUrl: "https://myapp.com/learn-more", // optional
});

await sendEmail({
  to: "user@example.com",
  subject: template.subject,
  html: template.html,
  text: template.text,
});
```

### Custom Configuration

```typescript
import { EmailService } from "~/email";

const customEmailService = new EmailService({
  host: "smtp.custom.com",
  port: 465,
  secure: true,
  auth: {
    user: "custom-user",
    pass: "custom-password",
  },
  from: "noreply@custom.com",
});

await customEmailService.sendWelcomeEmail("user@example.com", "John");
```

## Template Features

### Header

- **Brand Identity** - Company logo and name
- **Professional Styling** - Gradient background with clean typography

### Body

- **Responsive Layout** - Works on desktop and mobile
- **Rich Content** - HTML with inline CSS for maximum compatibility
- **Highlight Boxes** - Important information stands out
- **Order Details** - Structured tables for order information

### Call-to-Action Buttons

- **Primary CTA** - Prominent, gradient-styled button
- **Secondary CTAs** - Subtle buttons for additional actions
- **Hover Effects** - Interactive button states

### Footer

- **Contact Information** - Support email and company details
- **Footer Links** - Privacy policy, terms, unsubscribe
- **Copyright Notice** - Professional footer with current year

## Email Template Structure

```
┌─────────────────────────────────────┐
│           HEADER                    │
│  ┌─────────────────────────────┐   │
│  │ Company Logo & Name         │   │
│  └─────────────────────────────┘   │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│           BODY                      │
│  ┌─────────────────────────────┐   │
│  │ Content & Information       │   │
│  │                             │   │
│  │ [CALL TO ACTION BUTTON]     │   │
│  └─────────────────────────────┘   │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│           FOOTER                    │
│  Links • Contact • Copyright        │
└─────────────────────────────────────┘
```

## Error Handling

The service includes comprehensive error handling:

```typescript
try {
  const success = await sendWelcomeEmail("user@example.com", "John");
  if (success) {
    console.log("Email sent successfully!");
  }
} catch (error) {
  console.error("Email failed:", error.message);
  // Handle error appropriately
}
```

## Testing

### Verify SMTP Connection

```typescript
import { emailService } from "~/email";

const isConnected = await emailService.verifyConnection();
console.log("SMTP connection:", isConnected ? "OK" : "FAILED");
```

## Best Practices

1. **Environment Variables** - Never hardcode credentials
2. **Error Handling** - Always wrap email calls in try-catch
3. **Rate Limiting** - Consider implementing rate limiting for bulk emails
4. **HTML Fallback** - Always provide text versions of HTML emails
5. **Testing** - Test emails in different email clients
6. **SPF/DKIM** - Set up proper email authentication

## File Structure

```
email/
├── index.ts          # Main email service
├── examples.ts       # Usage examples
├── README.md         # This documentation
└── templates/        # Email templates folder
    ├── index.ts      # Template exports
    ├── base.ts       # Base HTML template wrapper
    ├── welcome.ts    # Welcome email template
    ├── password-reset.ts # Password reset template
    ├── order-confirmation.ts # Order confirmation template
    └── cta.ts        # Custom CTA email template
```

## Dependencies

- `nodemailer` - Email sending library
- `@types/nodemailer` - TypeScript types

## Support

For issues or questions, please contact the development team.
