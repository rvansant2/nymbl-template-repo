import { EmailTemplate } from "../index";
import { createBaseTemplate } from "./base";

// Password Reset Email Template
export const createPasswordResetEmail = (variables: {
  name?: string;
  resetUrl: string;
}): EmailTemplate => {
  const { name = "there", resetUrl } = variables;

  const content = `
    <div class="content-section">
        <h2>Password Reset Request</h2>
        <p>Hi ${name},</p>
        <p>We received a request to reset your password. Don't worry, it happens to the best of us!</p>

        <div class="highlight-box">
            <p><strong>Security Notice:</strong> This password reset link will expire in 1 hour for your security.</p>
        </div>

        <div style="text-align: center;">
            <a href="${resetUrl}" class="cta-button">Reset Your Password</a>
        </div>

        <p style="margin-top: 20px;">
            If you didn't request this password reset, please ignore this email.
            Your password will remain unchanged.
        </p>

        <div style="text-align: center; margin-top: 30px;">
            <a href="mailto:support@newarsenal.com" class="secondary-button">Contact Support</a>
        </div>
    </div>
  `;

  return {
    subject: "Reset Your Password - New Arsenal",
    html: createBaseTemplate(content, { title: "Password Reset" }),
    text: `Password Reset Request

Hi ${name},

We received a request to reset your password.

Click here to reset your password: ${resetUrl}

This link will expire in 1 hour.

If you didn't request this password reset, please ignore this email.
Your password will remain unchanged.

If you need help, contact us at support@newarsenal.com

Best regards,
The New Arsenal Team`,
  };
};
