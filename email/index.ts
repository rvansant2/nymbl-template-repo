import nodemailer from "nodemailer";
import {
  createWelcomeEmail,
  createPasswordResetEmail,
  createSetPasswordEmail,
  createOrderConfirmationEmail,
  createCtaEmail,
} from "./templates";

export interface EmailOptions {
  to: string | string[];
  subject: string;
  text?: string;
  html?: string;
  from?: string;
}

export interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

export interface EmailConfig {
  host: string;
  port: number;
  secure: boolean;
  auth: {
    user: string;
    pass: string;
  };
  from: string;
}

// Default configuration - should be overridden with environment variables
const defaultConfig: EmailConfig = {
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
  },
  from: process.env.SMTP_FROM || process.env.SMTP_USER || "",
};

class EmailService {
  private transporter: nodemailer.Transporter;
  private config: EmailConfig;

  constructor(config?: Partial<EmailConfig>) {
    this.config = { ...defaultConfig, ...config };

    if (!this.config.auth.user || !this.config.auth.pass) {
      /*
      throw new Error(
        "SMTP credentials not configured. Please set SMTP_USER and SMTP_PASS environment variables."
      );
      */
      console.warn(
        "SMTP credentials not configured. Please set SMTP_USER and SMTP_PASS environment variables."
      );
    }

    this.transporter = nodemailer.createTransport({
      host: this.config.host,
      port: this.config.port,
      secure: this.config.secure,
      auth: this.config.auth,
    });
  }

  async sendEmail(options: EmailOptions): Promise<boolean> {
    try {
      const mailOptions = {
        from: options.from || this.config.from,
        to: options.to,
        subject: options.subject,
        text: options.text,
        html: options.html,
      };

      const result = await this.transporter.sendMail(mailOptions);
      console.log("Email sent successfully:", result.messageId);
      return true;
    } catch (error) {
      console.error("Failed to send email:", error);
      throw new Error(
        `Email sending failed: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  async verifyConnection(): Promise<boolean> {
    try {
      await this.transporter.verify();
      console.log("SMTP connection verified successfully");
      return true;
    } catch (error) {
      console.error("SMTP connection verification failed:", error);
      return false;
    }
  }

  // Utility methods for common email types
  async sendWelcomeEmail(
    to: string,
    name: string,
    loginUrl?: string
  ): Promise<boolean> {
    const template = createWelcomeEmail({ name, loginUrl });
    return this.sendEmail({
      to,
      subject: template.subject,
      html: template.html,
      text: template.text,
    });
  }

  async sendPasswordResetEmail(
    to: string,
    resetToken: string,
    name?: string
  ): Promise<boolean> {
    const resetUrl = `${process.env.FRONTEND_URL || "http://localhost:3000"}/reset-password?token=${resetToken}`;
    const template = createPasswordResetEmail({ name, resetUrl });
    return this.sendEmail({
      to,
      subject: template.subject,
      html: template.html,
      text: template.text,
    });
  }

  async sendSetPasswordEmail(
    to: string,
    setupToken: string,
    name?: string
  ): Promise<boolean> {
    const setupUrl = `${process.env.FRONTEND_URL || "http://localhost:3000"}/auth/changepassword?token=${setupToken}`;
    const template = createSetPasswordEmail({ name, setupUrl });
    return this.sendEmail({
      to,
      subject: template.subject,
      html: template.html,
      text: template.text,
    });
  }

  async sendOrderConfirmationEmail(
    to: string,
    orderDetails: {
      orderNumber: string;
      total: string;
      customerName?: string;
      items?: Array<{ name: string; quantity: number; price: string }>;
      orderUrl?: string;
      shipDate?: string | null;
    }
  ): Promise<boolean> {
    const template = createOrderConfirmationEmail({
      orderNumber: orderDetails.orderNumber,
      customerName: orderDetails.customerName || "Valued Customer",
      total: orderDetails.total,
      items: orderDetails.items,
      orderUrl: orderDetails.orderUrl,
      shipDate: orderDetails.shipDate,
    });
    return this.sendEmail({
      to,
      subject: template.subject,
      html: template.html,
      text: template.text,
    });
  }
}

// Export a default instance that can be used throughout the app
export const emailService = new EmailService();

// Export the class for custom configurations
export { EmailService };

// Export individual functions for convenience
export const sendEmail = (options: EmailOptions) =>
  emailService.sendEmail(options);
export const sendWelcomeEmail = (to: string, name: string, loginUrl?: string) =>
  emailService.sendWelcomeEmail(to, name, loginUrl);
export const sendPasswordResetEmail = (
  to: string,
  resetToken: string,
  name?: string
) => emailService.sendPasswordResetEmail(to, resetToken, name);
export const sendSetPasswordEmail = (
  to: string,
  setupToken: string,
  name?: string
) => emailService.sendSetPasswordEmail(to, setupToken, name);
export const sendOrderConfirmationEmail = (
  to: string,
  orderDetails: {
    orderNumber: string;
    total: string;
    customerName?: string;
    items?: Array<{ name: string; quantity: number; price: string }>;
    orderUrl?: string;
    shipDate?: string | null;
  }
) => emailService.sendOrderConfirmationEmail(to, orderDetails);

// Export template functions for custom emails
export {
  createWelcomeEmail,
  createPasswordResetEmail,
  createSetPasswordEmail,
  createOrderConfirmationEmail,
  createCtaEmail,
} from "./templates";
