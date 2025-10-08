export interface TemplateVariables {
  [key: string]: string | number;
}

// Base HTML template wrapper
export const createBaseTemplate = (
  content: string,
  variables: TemplateVariables = {}
): string => {
  const {
    title = "New Arsenal",
    companyName = "New Arsenal",
    supportEmail = "support@newarsenal.com",
    year = new Date().getFullYear(),
  } = variables;

  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f8f9fa;
        }
        .email-container {
            background: white;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        }
        .email-header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 40px 30px;
            text-align: center;
        }
        .email-header h1 {
            margin: 0;
            font-size: 28px;
            font-weight: 600;
        }
        .email-header p {
            margin: 10px 0 0 0;
            opacity: 0.9;
            font-size: 16px;
        }
        .email-body {
            padding: 40px 30px;
        }
        .email-footer {
            background: #f8f9fa;
            padding: 30px;
            text-align: center;
            border-top: 1px solid #e9ecef;
        }
        .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            text-decoration: none;
            padding: 16px 32px;
            border-radius: 6px;
            font-weight: 600;
            font-size: 16px;
            margin: 20px 0;
            transition: transform 0.2s ease;
        }
        .cta-button:hover {
            transform: translateY(-2px);
        }
        .secondary-button {
            display: inline-block;
            background: #6c757d;
            color: white;
            text-decoration: none;
            padding: 12px 24px;
            border-radius: 6px;
            font-weight: 500;
            font-size: 14px;
            margin: 10px 5px;
        }
        .content-section {
            margin: 30px 0;
        }
        .content-section h2 {
            color: #495057;
            font-size: 20px;
            margin-bottom: 15px;
        }
        .content-section p {
            margin: 10px 0;
        }
        .highlight-box {
            background: #e3f2fd;
            border-left: 4px solid #2196f3;
            padding: 20px;
            margin: 20px 0;
            border-radius: 0 4px 4px 0;
        }
        .order-details {
            background: #f8f9fa;
            border: 1px solid #e9ecef;
            border-radius: 6px;
            padding: 20px;
            margin: 20px 0;
        }
        .order-details ul {
            list-style: none;
            padding: 0;
            margin: 0;
        }
        .order-details li {
            padding: 8px 0;
            border-bottom: 1px solid #e9ecef;
        }
        .order-details li:last-child {
            border-bottom: none;
            font-weight: bold;
            font-size: 18px;
            color: #28a745;
        }
        .footer-links {
            margin: 20px 0;
        }
        .footer-links a {
            color: #6c757d;
            text-decoration: none;
            margin: 0 10px;
            font-size: 14px;
        }
        .footer-links a:hover {
            text-decoration: underline;
        }
        .social-links {
            margin: 20px 0;
        }
        .social-links a {
            display: inline-block;
            margin: 0 8px;
            padding: 8px;
            background: #6c757d;
            color: white;
            text-decoration: none;
            border-radius: 50%;
            width: 32px;
            height: 32px;
            text-align: center;
            line-height: 16px;
        }
        @media (max-width: 600px) {
            body {
                padding: 10px;
            }
            .email-header {
                padding: 30px 20px;
            }
            .email-header h1 {
                font-size: 24px;
            }
            .email-body {
                padding: 30px 20px;
            }
            .email-footer {
                padding: 20px;
            }
        }
    </style>
</head>
<body>
    <div class="email-container">
        <div class="email-header">
            <h1>New Arsenal</h1>
            <p>Your trusted partner</p>
        </div>

        <div class="email-body">
            ${content}
        </div>

        <div class="email-footer">
            <div class="footer-links">
                <a href="#">Privacy Policy</a>
                <a href="#">Terms of Service</a>
                <a href="#">Contact Support</a>
                <a href="#">Unsubscribe</a>
            </div>

            <p style="margin: 20px 0 10px 0; color: #6c757d; font-size: 14px;">
                Need help? Contact us at <a href="mailto:${supportEmail}" style="color: #667eea;">${supportEmail}</a>
            </p>

            <p style="margin: 10px 0; color: #6c757d; font-size: 12px;">
                © ${year} ${companyName}. All rights reserved.
            </p>
        </div>
    </div>
</body>
</html>`;
};
