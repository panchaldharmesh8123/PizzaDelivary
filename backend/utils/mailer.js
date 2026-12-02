import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

let transporter = null;

// Initialize or get transporter
async function getTransporter() {
  if (transporter) return transporter;

  if (process.env.SMTP_HOST && process.env.SMTP_USER) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
    console.log('📧 Custom SMTP Transporter initialized.');
  } else {
    // Generate Ethereal test account or fallback test transporter
    try {
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass
        }
      });
      console.log(`📧 Ethereal Test Mailer initialized: ${testAccount.user}`);
    } catch (e) {
      console.warn('⚠️ Could not connect to Ethereal, using mock logger transporter.');
      transporter = {
        sendMail: async (mailOptions) => {
          console.log('✉️ [Mock Email Sent]:', {
            to: mailOptions.to,
            subject: mailOptions.subject
          });
          return { messageId: 'mock_' + Date.now(), previewUrl: null };
        }
      };
    }
  }

  return transporter;
}

function getClientUrl() {
  return process.env.CLIENT_URL || process.env.URL || 'http://localhost:5173';
}

/**
 * Send User Email Verification
 */
export async function sendVerificationEmail(email, name, token) {
  const clientUrl = getClientUrl();
  const verifyUrl = `${clientUrl}/verify-email?token=${token}`;

  const html = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #fee2e2;">
      <div style="background: linear-gradient(135deg, #e11d48, #ea580c); padding: 32px 24px; text-align: center; color: #ffffff;">
        <h1 style="margin: 0; font-size: 28px; font-weight: 800; letter-spacing: -0.5px;">🍕 SliceHaven Pizzeria</h1>
        <p style="margin: 8px 0 0; opacity: 0.9; font-size: 16px;">Confirm your email address</p>
      </div>
      <div style="padding: 32px 24px; color: #334155;">
        <h2 style="margin-top: 0; color: #0f172a;">Welcome to SliceHaven, ${name}! 🎉</h2>
        <p style="line-height: 1.6; font-size: 15px;">Thank you for registering. To start ordering freshly baked gourmet pizzas and crafting custom pies, please verify your email address by clicking the button below:</p>
        <div style="text-align: center; margin: 32px 0;">
          <a href="${verifyUrl}" style="background: #e11d48; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 700; font-size: 15px; display: inline-block; box-shadow: 0 4px 12px rgba(225, 29, 72, 0.3);">
            Verify My Email
          </a>
        </div>
        <p style="font-size: 13px; color: #64748b; line-height: 1.5;">If the button doesn't work, copy and paste this link into your browser:<br/><a href="${verifyUrl}" style="color: #e11d48; word-break: break-all;">${verifyUrl}</a></p>
        <p style="font-size: 12px; color: #94a3b8; margin-top: 24px; border-top: 1px solid #f1f5f9; padding-top: 16px;">This link will expire in 24 hours. If you did not create this account, you can safely ignore this email.</p>
      </div>
    </div>
  `;

  try {
    const mail = await getTransporter();
    const info = await mail.sendMail({
      from: '"SliceHaven Pizzeria" <no-reply@slicehaven.com>',
      to: email,
      subject: '🍕 Verify your SliceHaven Account',
      html
    });

    const previewUrl = nodemailer.getTestMessageUrl(info) || null;
    console.log(`📧 Verification email sent to ${email}. Token: ${token}`);
    if (previewUrl) console.log(`🔗 Email Preview: ${previewUrl}`);

    return { success: true, verifyUrl, previewUrl };
  } catch (error) {
    console.error('Failed to send verification email:', error);
    return { success: false, verifyUrl, error: error.message };
  }
}

/**
 * Send Password Reset Link
 */
export async function sendPasswordResetEmail(email, name, token) {
  const clientUrl = getClientUrl();
  const resetUrl = `${clientUrl}/reset-password?token=${token}`;

  const html = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #fee2e2;">
      <div style="background: linear-gradient(135deg, #0f172a, #334155); padding: 32px 24px; text-align: center; color: #ffffff;">
        <h1 style="margin: 0; font-size: 26px; font-weight: 800;">🍕 SliceHaven Security</h1>
        <p style="margin: 8px 0 0; opacity: 0.9; font-size: 15px;">Password Reset Request</p>
      </div>
      <div style="padding: 32px 24px; color: #334155;">
        <p style="font-size: 15px;">Hello ${name || 'Valued Customer'},</p>
        <p style="line-height: 1.6; font-size: 15px;">We received a request to reset your SliceHaven account password. Click the button below to set a new password:</p>
        <div style="text-align: center; margin: 32px 0;">
          <a href="${resetUrl}" style="background: #0f172a; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 700; font-size: 15px; display: inline-block;">
            Reset Password
          </a>
        </div>
        <p style="font-size: 13px; color: #64748b;">Or paste this link into your browser:<br/><a href="${resetUrl}" style="color: #e11d48; word-break: break-all;">${resetUrl}</a></p>
        <p style="font-size: 12px; color: #94a3b8; margin-top: 24px; border-top: 1px solid #f1f5f9; padding-top: 16px;">This link is valid for 1 hour. If you didn't request a password reset, no further action is required.</p>
      </div>
    </div>
  `;

  try {
    const mail = await getTransporter();
    const info = await mail.sendMail({
      from: '"SliceHaven Security" <security@slicehaven.com>',
      to: email,
      subject: '🔑 Reset your SliceHaven Password',
      html
    });

    const previewUrl = nodemailer.getTestMessageUrl(info) || null;
    console.log(`📧 Reset password email sent to ${email}. Token: ${token}`);
    if (previewUrl) console.log(`🔗 Reset Email Preview: ${previewUrl}`);

    return { success: true, resetUrl, previewUrl };
  } catch (error) {
    console.error('Failed to send reset email:', error);
    return { success: false, resetUrl, error: error.message };
  }
}

/**
 * Send Low Stock Inventory Alert to Admin
 */
export async function sendLowStockAlertEmail(adminEmail, lowStockItems) {
  const itemsHtml = lowStockItems.map(item => `
    <tr style="border-bottom: 1px solid #f1f5f9;">
      <td style="padding: 12px; font-weight: 600; color: #0f172a;">${item.name}</td>
      <td style="padding: 12px; text-transform: capitalize; color: #64748b;">${item.category}</td>
      <td style="padding: 12px; font-weight: 800; color: #e11d48; text-align: center;">${item.stock} units</td>
      <td style="padding: 12px; color: #64748b; text-align: center;">${item.threshold} units</td>
      <td style="padding: 12px; text-align: center;">
        <span style="background: #ffe4e6; color: #be123c; font-size: 11px; font-weight: 700; padding: 4px 8px; border-radius: 9999px;">
          CRITICAL LOW
        </span>
      </td>
    </tr>
  `).join('');

  const html = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 650px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #fecdd3;">
      <div style="background: #b91c1c; padding: 24px; text-align: center; color: #ffffff;">
        <h1 style="margin: 0; font-size: 24px; font-weight: 800;">⚠️ Urgent Inventory Stock Alert</h1>
        <p style="margin: 6px 0 0; opacity: 0.9; font-size: 14px;">Automated node-cron audit detected items below threshold</p>
      </div>
      <div style="padding: 24px; color: #334155;">
        <p style="font-size: 15px; margin-top: 0;">Attention Kitchen Manager & Inventory Admin,</p>
        <p style="font-size: 14px; line-height: 1.5;">The automated inventory monitor detected <strong>${lowStockItems.length} ingredient(s)</strong> that have dipped below their safety threshold level. Please restock immediately to avoid order fulfillment disruptions:</p>
        
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0; font-size: 14px;">
          <thead>
            <tr style="background: #f8fafc; border-bottom: 2px solid #e2e8f0; text-align: left; color: #475569;">
              <th style="padding: 12px;">Ingredient</th>
              <th style="padding: 12px;">Category</th>
              <th style="padding: 12px; text-align: center;">Current Stock</th>
              <th style="padding: 12px; text-align: center;">Threshold</th>
              <th style="padding: 12px; text-align: center;">Status</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>

        <div style="background: #fff7ed; border-left: 4px solid #f97316; padding: 12px 16px; margin: 20px 0; border-radius: 4px;">
          <p style="margin: 0; font-size: 13px; color: #9a3412;">
            <strong>Pro-tip:</strong> You can quickly replenish inventory from the <a href="${getClientUrl()}/admin/dashboard" style="color: #c2410c; font-weight: bold;">SliceHaven Admin Inventory Panel</a>.
          </p>
        </div>
        <p style="font-size: 12px; color: #94a3b8; margin-top: 24px; border-top: 1px solid #f1f5f9; padding-top: 16px;">Report generated automatically by SliceHaven Cron Engine at ${new Date().toLocaleString()}.</p>
      </div>
    </div>
  `;

  try {
    const mail = await getTransporter();
    const info = await mail.sendMail({
      from: '"SliceHaven Inventory Bot" <inventory-alert@slicehaven.com>',
      to: adminEmail,
      subject: `🚨 [ACTION REQUIRED] Low Stock Alert: ${lowStockItems.length} item(s) below threshold`,
      html
    });

    const previewUrl = nodemailer.getTestMessageUrl(info) || null;
    console.log(`🚨 Admin low stock email alert dispatched to ${adminEmail}.`);
    if (previewUrl) console.log(`🔗 Alert Preview: ${previewUrl}`);

    return { success: true, previewUrl };
  } catch (error) {
    console.error('Failed to send low stock alert email:', error);
    return { success: false, error: error.message };
  }
}
