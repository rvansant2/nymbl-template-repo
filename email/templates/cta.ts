import { EmailTemplate } from "../index";
import { createBaseTemplate } from "./base";

// Generic CTA Email Template
export const createCtaEmail = (variables: {
  title: string;
  subtitle?: string;
  content: string;
  ctaText: string;
  ctaUrl: string;
  secondaryCtaText?: string;
  secondaryCtaUrl?: string;
}): EmailTemplate => {
  const {
    title,
    subtitle,
    content,
    ctaText,
    ctaUrl,
    secondaryCtaText,
    secondaryCtaUrl,
  } = variables;

  const secondaryButton =
    secondaryCtaText && secondaryCtaUrl
      ? `<div style="text-align: center; margin-top: 15px;">
         <a href="${secondaryCtaUrl}" class="secondary-button">${secondaryCtaText}</a>
       </div>`
      : "";

  const contentHtml = `
    <div class="content-section">
        <h2>${title}</h2>
        ${subtitle ? `<p style="font-size: 18px; color: #6c757d;">${subtitle}</p>` : ""}
        <div style="margin: 20px 0;">
            ${content}
        </div>

        <div style="text-align: center;">
            <a href="${ctaUrl}" class="cta-button">${ctaText}</a>
        </div>

        ${secondaryButton}
    </div>
  `;

  return {
    subject: title,
    html: createBaseTemplate(contentHtml, { title }),
    text: `${title}

${subtitle || ""}

${content.replace(/<[^>]*>/g, "")}

${ctaText}: ${ctaUrl}

${secondaryCtaText ? `${secondaryCtaText}: ${secondaryCtaUrl}` : ""}`,
  };
};
