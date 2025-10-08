import { EmailTemplate } from "../index";
import { createBaseTemplate } from "./base";

// Welcome Email Template
export const createWelcomeEmail = (variables: {
  name: string;
  loginUrl?: string;
}): EmailTemplate => {
  const { name, loginUrl = "https://newarsenal.com/login" } = variables;

  const content = `
    <div class="content-section">
        <h2>Welcome aboard, ${name}! 🎉</h2>
        <p>Thank you for joining New Arsenal! We're thrilled to have you as part of our community.</p>

        <div class="highlight-box">
            <h3>What's next?</h3>
            <p>Get started by exploring our platform and discovering all the amazing features we have to offer.</p>
        </div>

        <div style="text-align: center;">
            <a href="${loginUrl}" class="cta-button">Get Started Now</a>
        </div>

        <p>If you have any questions, don't hesitate to reach out to our support team. We're here to help!</p>
    </div>
  `;

  return {
    subject: "Welcome to New Arsenal! 🎉",
    html: createBaseTemplate(content, { title: "Welcome to New Arsenal" }),
    text: `Welcome aboard, ${name}!

Thank you for joining New Arsenal! We're thrilled to have you as part of our community.

Get started by visiting: ${loginUrl}

If you have any questions, don't hesitate to reach out to our support team. We're here to help!

Best regards,
The New Arsenal Team`,
  };
};
