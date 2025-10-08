import { createBaseTemplate } from "./base";
import type { EmailTemplate } from "../index";

// Set Password Email Template
export const createSetPasswordEmail = (variables: {
  name?: string;
  setupUrl: string;
}): EmailTemplate => {
  const { name = "there", setupUrl } = variables;

  const content = `
    <div class="content-section">
        <h2>Welcome to New Arsenal!</h2>
        <p>Hi ${name},</p>
        <p>Thank you for registering with New Arsenal! We're excited to have you join our community.</p>
        
        <p>To complete your registration and secure your account, please set up your password by clicking the button below:</p>

        <div class="highlight-box">
            <p><strong>Security Notice:</strong> This password setup link will expire in 24 hours for your security.</p>
        </div>

        <div style="text-align: center;">
            <a href="${setupUrl}" class="cta-button">Set Your Password</a>
        </div>

        <p style="margin-top: 20px;">
            If you didn't create an account with us, please ignore this email.
            No account has been created and no further action is required.
        </p>

        <div style="text-align: center; margin-top: 30px;">
            <a href="mailto:support@newarsenal.com" class="secondary-button">Contact Support</a>
        </div>
        
        <p style="margin-top: 30px; font-size: 14px; color: #666;">
            Welcome aboard! We look forward to helping you achieve your goals.
        </p>
    </div>
  `;

  return {
    subject: "Welcome to New Arsenal - Set Your Password",
    html: createBaseTemplate(content, { title: "Set Your Password" }),
    text: `Welcome to New Arsenal!

Hi ${name},

Thank you for registering with New Arsenal! We're excited to have you join our community.

To complete your registration and secure your account, please set up your password by clicking the link below:

${setupUrl}

This link will expire in 24 hours for your security.

If you didn't create an account with us, please ignore this email.
No account has been created and no further action is required.

If you need help, contact us at support@newarsenal.com

Welcome aboard! We look forward to helping you achieve your goals.

Best regards,
The New Arsenal Team`,
  };
};
