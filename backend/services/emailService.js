import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Ensure .env is always loaded from backend directory regardless of cwd
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '..', '.env') });

/**
 * Checks if real SMTP / Gmail credentials are configured in the environment.
 */
export const isEmailConfigured = () => {
  const user = (process.env.SMTP_USER || process.env.GMAIL_USER || '').trim();
  const rawPass = (process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || '').trim();
  const pass = rawPass.replace(/\s+/g, '');

  if (!user || !pass) return false;
  if (user.includes('your_email@gmail.com') || pass.includes('your_16_char')) return false;

  return true;
};

/**
 * Creates and returns the Nodemailer transporter.
 */
export const createTransporter = (customOptions = {}) => {
  const user = (process.env.SMTP_USER || process.env.GMAIL_USER || '').trim();
  const rawPass = (process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || '').trim();
  const pass = rawPass.replace(/\s+/g, '');

  const host = customOptions.host || process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = customOptions.port || Number(process.env.SMTP_PORT) || 465;
  const secure = customOptions.secure !== undefined 
    ? customOptions.secure 
    : (process.env.SMTP_SECURE === 'false' ? false : (port === 465));

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
    tls: {
      rejectUnauthorized: false
    },
    connectionTimeout: 12000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    ...customOptions
  });
};

/**
 * Diagnostic helper to verify SMTP credentials on startup.
 */
export const verifyEmailConnection = async () => {
  if (!isEmailConfigured()) {
    console.log('⚠️  [Gmail SMTP] Not configured in backend/.env. Real OTP delivery will be disabled until valid credentials are added.');
    return { success: false, reason: 'Credentials not configured' };
  }

  const user = (process.env.SMTP_USER || process.env.GMAIL_USER || '').trim();
  try {
    const transporter = createTransporter();
    await transporter.verify();
    console.log(`✅ [Gmail SMTP] Authenticated successfully as "${user}". Ready to send real OTPs!`);
    return { success: true };
  } catch (err) {
    console.error(`❌ [Gmail SMTP] Verification check failed for "${user}":`, err.message);
    if (err.message?.includes('535') || err.message?.includes('Username and Password not accepted')) {
      console.error('👉 TIP: Google rejected your App Password. Make sure 2-Step Verification is active and generate a 16-character App Password at: https://myaccount.google.com/apppasswords');
    }
    return { success: false, error: err.message };
  }
};

/**
 * Sends a stylized, brand-aligned MealGenie OTP verification email.
 *
 * @param {string} toEmail - Recipient email address
 * @param {string} otp - 6-digit OTP code
 * @returns {Promise<{ messageId?: string, mocked?: boolean }>}
 */
export const sendOtpEmail = async (toEmail, otp) => {
  const configured = isEmailConfigured();

  // If credentials are not set:
  if (!configured) {
    if (process.env.ALLOW_TEST_OTP === 'true') {
      console.log(`[TEST MODE] Email delivery not configured. Generated OTP for ${toEmail}: ${otp}`);
      return { mocked: true, messageId: 'mock-' + Date.now() };
    }

    throw new Error(
      'Email delivery is not configured. Please set SMTP_USER and SMTP_PASS (or GMAIL_USER and GMAIL_APP_PASSWORD) in backend/.env with your Google App Password.'
    );
  }

  const transporter = createTransporter();
  const fromAddress = process.env.EMAIL_FROM || process.env.SMTP_USER || process.env.GMAIL_USER;

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>MealGenie Verification Code</title>
      <style>
        body {
          margin: 0;
          padding: 0;
          background-color: #0b0e14;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
          color: #f1f5f9;
        }
        .container {
          max-width: 560px;
          margin: 30px auto;
          background: #141822;
          border-radius: 16px;
          border: 1px solid #232936;
          overflow: hidden;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.6);
        }
        .header {
          background: linear-gradient(135deg, #ff4d2e 0%, #ff2a00 100%);
          padding: 32px 24px;
          text-align: center;
        }
        .header h1 {
          margin: 0;
          color: #ffffff;
          font-size: 28px;
          font-weight: 800;
          letter-spacing: -0.5px;
        }
        .header p {
          margin: 6px 0 0 0;
          color: rgba(255, 255, 255, 0.9);
          font-size: 14px;
          font-weight: 500;
        }
        .content {
          padding: 36px 32px;
        }
        .greeting {
          font-size: 16px;
          color: #e2e8f0;
          margin-bottom: 20px;
        }
        .otp-box {
          background: #0f121a;
          border: 2px dashed #ff4d2e;
          border-radius: 12px;
          padding: 24px;
          text-align: center;
          margin: 28px 0;
        }
        .otp-code {
          font-size: 40px;
          font-weight: 900;
          letter-spacing: 12px;
          color: #ff5722;
          font-family: 'Courier New', Courier, monospace;
          margin-left: 12px;
        }
        .expiry-badge {
          display: inline-block;
          background: rgba(255, 77, 46, 0.15);
          color: #ff7a59;
          font-size: 12px;
          font-weight: 700;
          padding: 4px 12px;
          border-radius: 20px;
          margin-top: 10px;
        }
        .warning-box {
          background: rgba(16, 185, 129, 0.08);
          border-left: 4px solid #10b981;
          padding: 14px 16px;
          border-radius: 6px;
          margin: 24px 0;
        }
        .warning-box p {
          margin: 0;
          font-size: 13px;
          color: #94a3b8;
          line-height: 1.5;
        }
        .warning-box strong {
          color: #10b981;
        }
        .footer {
          background: #0d1017;
          border-top: 1px solid #1e2430;
          padding: 20px 32px;
          text-align: center;
          font-size: 12px;
          color: #64748b;
        }
        .footer a {
          color: #ff7a59;
          text-decoration: none;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🍲 MealGenie</h1>
          <p>AI-Powered Food Discovery & Instant Ordering</p>
        </div>
        <div class="content">
          <div class="greeting">
            Hello,
          </div>
          <p style="color: #cbd5e1; font-size: 15px; line-height: 1.6; margin: 0;">
            Use the verification code below to verify your email address and continue with your MealGenie account:
          </p>

          <div class="otp-box">
            <div class="otp-code">${otp}</div>
            <div class="expiry-badge">⏱️ Valid for 5 minutes only</div>
          </div>

          <div class="warning-box">
            <p>
              <strong>🔒 Security Warning:</strong> Never share this 6-digit OTP with anyone.
              MealGenie staff will never ask for your verification code. If you did not request this code, you can safely ignore this email.
            </p>
          </div>

          <p style="color: #94a3b8; font-size: 14px; margin-top: 24px;">
            Happy Dining,<br>
            <strong style="color: #ffffff;">The MealGenie Team</strong>
          </p>
        </div>
        <div class="footer">
          &copy; ${new Date().getFullYear()} MealGenie AI. All rights reserved.<br>
          Cloud Kitchen Network &bull; Live 360&deg; Kitchen Cams &bull; Smart Food DNA
        </div>
      </div>
    </body>
    </html>
  `;

  const textContent = `Your MealGenie Verification Code is: ${otp}\n\n` +
    `This verification code will expire in 5 minutes.\n\n` +
    `SECURITY WARNING: Never share this OTP with anyone. MealGenie staff will never ask for your verification code.\n\n` +
    `If you did not request this verification code, please ignore this email.\n\n` +
    `— The MealGenie Team`;

  const mailOptions = {
    from: `"MealGenie" <${fromAddress}>`,
    to: toEmail,
    subject: 'Your MealGenie Verification Code',
    text: textContent,
    html: htmlContent
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`[EMAIL] Successfully delivered OTP email to ${toEmail} (messageId: ${info.messageId})`);
    return info;
  } catch (err) {
    console.warn(`[EMAIL] Primary delivery failed (${err.message}). Attempting port 587 STARTTLS fallback...`);
    
    // Attempt fallback port 587 if it was a connection or timeout error
    const isConnError = err.code === 'ETIMEDOUT' || err.code === 'ECONNREFUSED' || err.code === 'ESOCKETTIMEDOUT' || err.message?.includes('timeout') || err.message?.includes('Greeting never received');
    if (isConnError) {
      try {
        const fallbackTransporter = createTransporter({ port: 587, secure: false });
        const fallbackInfo = await fallbackTransporter.sendMail(mailOptions);
        console.log(`[EMAIL] Successfully sent OTP email via port 587 fallback to ${toEmail} (messageId: ${fallbackInfo.messageId})`);
        return fallbackInfo;
      } catch (fallbackErr) {
        console.error(`[EMAIL] Port 587 fallback also failed: ${fallbackErr.message}`);
      }
    }

    if (err.message?.includes('535') || err.message?.includes('Username and Password not accepted')) {
      const authErr = new Error(`Gmail authentication failed: Google rejected the App Password for "${fromAddress}". Please verify your 16-character Google App Password in backend/.env.`);
      authErr.code = 'EAUTH';
      throw authErr;
    }

    if (process.env.ALLOW_TEST_OTP === 'true') {
      console.warn(`[TEST MODE FALLBACK] SMTP sendMail failed (${err.message}). Falling back to test OTP code.`);
      console.log(`[TEST MODE] Generated OTP for ${toEmail}: ${otp}`);
      return { mocked: true, messageId: 'mock-fallback-' + Date.now(), fallbackReason: err.message };
    }

    throw err;
  }
};

