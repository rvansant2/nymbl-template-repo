// Export all template functions
export { createWelcomeEmail } from "./welcome";
export { createPasswordResetEmail } from "./password-reset";
export { createSetPasswordEmail } from "./set-password";
export { createOrderConfirmationEmail } from "./order-confirmation";
export { createCtaEmail } from "./cta";

// Export base template utilities
export { createBaseTemplate } from "./base";
export type { TemplateVariables } from "./base";
