import { EmailTemplate } from "../index";
import { createBaseTemplate } from "./base";

/**
 * Format a date-only string (YYYY-MM-DD) to a readable format
 * This function handles date strings without timezone conversion issues
 */
function formatShipDate(dateString: string | null | undefined): string {
  if (!dateString) return "TBD";

  try {
    // Parse the date string manually to avoid timezone conversion
    const parts = dateString.split("-");
    if (parts.length !== 3) return "TBD";

    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1; // Month is 0-indexed in Date
    const day = parseInt(parts[2], 10);

    // Create date using local timezone (not UTC)
    const date = new Date(year, month, day);

    // Verify the date is valid
    if (isNaN(date.getTime())) return "TBD";

    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch (e) {
    return "TBD";
  }
}

// Order Confirmation Email Template
export const createOrderConfirmationEmail = (variables: {
  orderNumber: string;
  customerName: string;
  total: string;
  items?: Array<{ name: string; quantity: number; price: string }>;
  orderUrl?: string;
  shipDate?: string | null;
}): EmailTemplate => {
  const {
    orderNumber,
    customerName,
    total,
    items = [],
    orderUrl = "https://newarsenal.com/orders",
    shipDate,
  } = variables;

  const itemsHtml =
    items.length > 0
      ? `<div class="order-details">
        <h3>Order Details:</h3>
        <ul>
          ${items.map((item) => `<li>${item.name} (x${item.quantity}) - ${item.price}</li>`).join("")}
          <li><strong>Total: ${total}</strong></li>
        </ul>
       </div>`
      : "";

  const content = `
    <div class="content-section">
        <h2>Order Confirmed! 🎯</h2>
        <p>Hi ${customerName},</p>
        <p>Thank you for your order! We've received your payment and are processing your order.</p>

        <div class="highlight-box">
            <h3>Order #${orderNumber}</h3>
            <p>Your order has been successfully placed and will be shipped within 2-3 business days.</p>
            ${shipDate ? `<p><strong>Expected Ship Date:</strong> ${formatShipDate(shipDate)}</p>` : ""}
        </div>

        ${itemsHtml}

        <div style="text-align: center;">
            <a href="${orderUrl}" class="cta-button">Track Your Order</a>
        </div>

        <p>You'll receive another email when your order ships with tracking information.</p>

        <div style="text-align: center; margin-top: 30px;">
            <a href="mailto:support@newarsenal.com" class="secondary-button">Questions? Contact Us</a>
        </div>
    </div>
  `;

  return {
    subject: `Order Confirmed - ${orderNumber}`,
    html: createBaseTemplate(content, { title: "Order Confirmation" }),
    text: `Order Confirmed!

Hi ${customerName},

Thank you for your order! We've received your payment and are processing your order.

Order #${orderNumber}
Total: ${total}
${shipDate ? `Expected Ship Date: ${formatShipDate(shipDate)}` : ""}

${
  items.length > 0
    ? `Order Details:
${items.map((item) => `- ${item.name} (x${item.quantity}) - ${item.price}`).join("\n")}`
    : ""
}

Track your order: ${orderUrl}

You'll receive another email when your order ships with tracking information.

Questions? Contact us at support@newarsenal.com

Best regards,
The New Arsenal Team`,
  };
};
