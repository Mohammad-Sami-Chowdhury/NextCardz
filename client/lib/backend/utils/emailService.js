// utils/emailService.js
import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

const SMTP_HOST = process.env.SMTP_HOST;
const SMTP_PORT = process.env.SMTP_PORT || 587;
const SMTP_USER = process.env.SMTP_USER;
const SMTP_PASS = process.env.SMTP_PASS;
const EMAIL_FROM = process.env.EMAIL_FROM;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL;

// Configure Nodemailer Transporter
const transporter = nodemailer.createTransport({
  host: SMTP_HOST,
  port: SMTP_PORT,
  secure: SMTP_PORT == 465, // true for port 465, false for other ports like 587
  auth: {
    user: SMTP_USER,
    pass: SMTP_PASS,
  },
});

// Common function to send email via Nodemailer
const sendEmail = async (mailOptions) => {
  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Email sent successfully: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error("❌ Nodemailer email sending failed:", error);
    throw error;
  }
};

// OTP Email Template
const getOtpEmailTemplate = (otp) => {
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>OTP Email Template</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }
        
        body {
            background-color: #ffffff;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            padding: 20px;
        }
        
        .email-container {
            max-width: 600px;
            width: 100%;
            background-color: white;
            border-radius: 0;
            overflow: hidden;
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
            border: 1px solid #e0e0e0;
        }
        
        .header {
            background-color: white;
            color: black;
            padding: 30px 20px 20px;
            text-align: center;
            border-bottom: 2px solid black;
        }
        
        .header h1 {
            font-size: 28px;
            font-weight: 700;
            margin-bottom: 10px;
            letter-spacing: 1px;
        }
        
        .header p {
            font-size: 16px;
            opacity: 0.8;
        }
        
        .content {
            padding: 40px 30px;
        }
        
        .welcome-text {
            font-size: 18px;
            color: #333;
            margin-bottom: 25px;
            line-height: 1.6;
        }
        
        .otp-container {
            background-color: white;
            border-radius: 0;
            padding: 25px;
            text-align: center;
            margin: 30px 0;
            border: 2px solid black;
        }
        
        .otp-label {
            font-size: 16px;
            color: #555;
            margin-bottom: 15px;
        }
        
        .otp-code {
            font-size: 42px;
            font-weight: 700;
            letter-spacing: 8px;
            color: black;
            background-color: white;
            padding: 15px 25px;
            border-radius: 0;
            display: inline-block;
            border: 2px solid black;
            margin: 10px 0;
        }
        
        .expiry-notice {
            background-color: white;
            border-left: 4px solid black;
            padding: 15px 20px;
            border-radius: 0;
            margin: 25px 0;
            font-size: 15px;
            color: #333;
        }
        
        .instructions {
            margin-top: 30px;
            font-size: 14px;
            color: #666;
            line-height: 1.6;
        }
        
        .footer {
            background-color: white;
            padding: 20px;
            text-align: center;
            font-size: 13px;
            color: #777;
            border-top: 1px solid #e0e0e0;
        }
        
        .footer a {
            color: black;
            text-decoration: none;
            font-weight: 600;
        }
        
        .company-info {
            margin-top: 10px;
        }
        
        .logo {
            max-width: 200px;
            height: auto;
            margin-bottom: 15px;
        }
        
        @media (max-width: 480px) {
            .content {
                padding: 25px 20px;
            }
            
            .otp-code {
                font-size: 32px;
                letter-spacing: 5px;
                padding: 12px 20px;
            }
        }
    </style>
</head>
<body>
    <div class="email-container">
        <div class="header">
            <h1>NextCardz LTD</h1>
            <p>Secure access to your account</p>
        </div>
        
        <div class="content">
            <p class="welcome-text">
                Thank you for choosing our platform. To complete your authentication process, please use the One-Time Password (OTP) below.
            </p>
            
            <div class="otp-container">
                <div class="otp-label">Your One-Time Password</div>
                <div class="otp-code">${otp}</div>
                <div class="otp-label">Enter this code to verify your identity</div>
            </div>
            
            <div class="expiry-notice">
                <strong>Important:</strong> This code will expire in 5 minutes. Please do not share this code with anyone.
            </div>
            
            <div class="instructions">
                <p>If you didn't request this code, please ignore this email or contact our support team immediately.</p>
                <p>For security reasons, we recommend that you do not share your OTP with anyone.</p>
            </div>
        </div>
        
        <div class="footer">
            <p>Need help? <a href="mailto:contact@nextcardz.com">Contact our support team</a></p>
            <div class="company-info">
                <p>© 2026 NextCardz LTD. All rights reserved.</p>
            </div>
        </div>
    </div>
</body>
</html>`;
};

// 1. Verification OTP Email
export const sendVerificationEmail = async (email, otp) => {
  try {
    const mailOptions = {
      from: `"NEXTCARDZ LTD" <${EMAIL_FROM}>`,
      to: email,
      subject: "Verify your account - NEXTCARDZ LTD",
      html: getOtpEmailTemplate(otp),
    };

    await sendEmail(mailOptions);
    console.log("✅ Verification email sent to:", email);
  } catch (error) {
    console.error("❌ Error sending verification email:", error);
    throw error;
  }
};

// 2. Password Reset OTP Email
export const sendPasswordResetEmail = async (email, otp) => {
  try {
    const mailOptions = {
      from: `"NEXTCARDZ LTD" <${EMAIL_FROM}>`,
      to: email,
      subject: "Password Reset OTP - NextCardz LTD",
      html: getOtpEmailTemplate(otp),
    };

    await sendEmail(mailOptions);
    console.log("✅ Password reset email sent to:", email);
  } catch (error) {
    console.error("❌ Error sending password reset email:", error);
    throw error;
  }
};

// 3. Order Confirmation Email
export const sendOrderConfirmationEmail = async (userEmail, orderDetails) => {
  try {
    const mailOptions = {
      from: `"NEXTCARDZ LTD" <${EMAIL_FROM}>`,
      to: userEmail,
      subject: `Order Confirmation - #${orderDetails.orderNumber}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Order Confirmation</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; background-color: #f8f9fa; }
            .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 30px; text-align: center; color: white; }
            .header h1 { font-size: 28px; font-weight: 700; margin-bottom: 10px; }
            .header p { font-size: 16px; opacity: 0.9; }
            .content { padding: 40px 30px; }
            .section { margin-bottom: 30px; }
            .section-title { font-size: 18px; font-weight: 600; color: #2d3748; margin-bottom: 15px; padding-bottom: 10px; border-bottom: 2px solid #e2e8f0; }
            .order-info { background: #f7fafc; padding: 20px; border-radius: 8px; border-left: 4px solid #667eea; }
            .info-row { display: flex; justify-content: space-between; margin-bottom: 8px; }
            .info-label { font-weight: 500; color: #4a5568; }
            .info-value { font-weight: 600; color: #2d3748; }
            .product-table { width: 100%; border-collapse: collapse; margin-top: 10px; }
            .product-table th { background: #f7fafc; padding: 12px; text-align: left; font-weight: 600; color: #4a5568; border-bottom: 1px solid #e2e8f0; }
            .product-table td { padding: 12px; border-bottom: 1px solid #e2e8f0; }
            .total-row { background: #f7fafc; font-weight: 700; }
            .address-box { background: #f0fff4; padding: 20px; border-radius: 8px; border-left: 4px solid #48bb78; }
            .footer { background: #2d3748; color: white; padding: 30px; text-align: center; }
            .footer p { margin-bottom: 10px; opacity: 0.8; }
            .contact-info { margin-top: 20px; padding-top: 20px; border-top: 1px solid #4a5568; }
            .badge { display: inline-block; padding: 4px 12px; background: #48bb78; color: white; border-radius: 20px; font-size: 12px; font-weight: 600; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎉 Order Confirmed!</h1>
              <p>Thank you for shopping with us</p>
            </div>

            <div class="content">
              <div class="section">
                <h2>Hello ${orderDetails.customerName},</h2>
                <p style="color: #718096; margin-top: 10px;">
                  Your order has been successfully placed and is being processed. We'll notify you once your order ships.
                </p>
              </div>

              <div class="section">
                <h3 class="section-title">Order Summary</h3>
                <div class="order-info">
                  <div class="info-row">
                    <span class="info-label">Order Number:</span>
                    <span class="info-value">${orderDetails.orderNumber}</span>
                  </div>
                  <div class="info-row">
                    <span class="info-label">Order Date:</span>
                    <span class="info-value">${new Date().toLocaleDateString(
                      "en-US",
                      { weekday: "long", year: "numeric", month: "long", day: "numeric" }
                    )}</span>
                  </div>
                  <div class="info-row">
                    <span class="info-label">Total Amount:</span>
                    <span class="info-value">$${orderDetails.totalAmount}</span>
                  </div>
                  <div class="info-row">
                    <span class="info-label">Payment Method:</span>
                    <span class="info-value">${orderDetails.paymentMethod}</span>
                  </div>
                  <div class="info-row">
                    <span class="info-label">Status:</span>
                    <span class="badge">Confirmed</span>
                  </div>
                </div>
              </div>

              <div class="section">
                <h3 class="section-title">Order Details</h3>
                <table class="product-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Price</th>
                      <th>Qty</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${orderDetails.items
                      .map(
                        (item) => `
                      <tr>
                        <td>${item.name}</td>
                        <td>$${item.price}</td>
                        <td>${item.quantity || 1}</td>
                        <td>$${(item.price * (item.quantity || 1)).toFixed(2)}</td>
                      </tr>
                    `
                      )
                      .join("")}
                  </tbody>
                </table>
              </div>

              <div class="section">
                <h3 class="section-title">Shipping Address</h3>
                <div class="address-box">
                  <p>${orderDetails.shippingAddress.road}</p>
                  <p>${orderDetails.shippingAddress.city}, ${orderDetails.shippingAddress.state} ${orderDetails.shippingAddress.postalCode}</p>
                  <p>${orderDetails.shippingAddress.country}</p>
                </div>
              </div>

              <div class="section">
                <h3 class="section-title">Delivery Information</h3>
                <div style="background: #fffaf0; padding: 15px; border-radius: 8px; border-left: 4px solid #ed8936;">
                  <p style="margin: 0; color: #744210;">
                    <strong>Estimated Delivery:</strong> 3-5 business days<br>
                    <strong>Shipping Method:</strong> Standard Shipping
                  </p>
                </div>
              </div>
            </div>

            <div class="footer">
              <p>If you have any questions about your order, please contact our support team.</p>
              <p>Email: contact@nextcardz.com | Phone: +880 18862 45755</p>
              <div class="contact-info">
                <p>&copy; 2026 NextCardz LTD. All rights reserved.</p>
              </div>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    await sendEmail(mailOptions);
    console.log("✅ Order confirmation email sent to:", userEmail);
  } catch (error) {
    console.error("❌ Error sending order email:", error);
    throw error;
  }
};

// 4. Admin Order Notification Email
export const sendAdminOrderNotification = async (orderDetails) => { 
  try {
    const mailOptions = {
      from: `"NEXTCARDZ LTD System" <${EMAIL_FROM}>`,
      to: ADMIN_EMAIL,
      subject: `🛍️ NEW ORDER - #${orderDetails.orderNumber} - $${orderDetails.totalAmount}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>New Order Notification</title>
          <style>
            .design-alert { background: #fff7e6; padding: 20px; border-radius: 8px; border-left: 4px solid #fa8c16; margin-bottom: 20px; }
            .design-box { background: #f0f8ff; padding: 20px; border-radius: 8px; border-left: 4px solid #1890ff; margin-top: 15px; }
            .download-btn { display: inline-block; background: #1890ff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 6px; font-weight: 600; margin-top: 10px; margin-right: 10px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🛍️ NEW ORDER RECEIVED</h1>
              <p>You have received a new order from your website</p>
            </div>

            <div class="content">
              ${
                orderDetails.design && orderDetails.design.url
                  ? `
              <div class="design-alert">
                <h3 style="color: #d46b08; margin-bottom: 10px;">🎨 DESIGN FILE UPLOADED</h3>
                <p style="margin: 0; font-weight: 600;">Customer has uploaded a custom design file that requires your attention.</p>
              </div>
              `
                  : ""
              }

              <div class="section">
                <h3 class="section-title">Order Information</h3>
                <div class="order-info">
                  <div class="info-grid">
                    <div class="info-item">
                      <span class="info-label">Order Number</span>
                      <span class="info-value">${orderDetails.orderNumber}</span>
                    </div>
                    <div class="info-item">
                      <span class="info-label">Customer Name</span>
                      <span class="info-value">${orderDetails.customerName}</span>
                    </div>
                    <div class="info-item">
                      <span class="info-label">Customer Email</span>
                      <span class="info-value">${orderDetails.customerEmail}</span>
                    </div>
                    <div class="info-item">
                      <span class="info-label">Customer Phone</span>
                      <span class="info-value">${orderDetails.customerPhone}</span>
                    </div>
                    <div class="info-item">
                      <span class="info-label">Total Amount</span>
                      <span class="info-value" style="color: #48bb78; font-size: 18px;">$${orderDetails.totalAmount}</span>
                    </div>
                    <div class="info-item">
                      <span class="info-label">Design Uploaded</span>
                      <span class="info-value" style="color: ${
                        orderDetails.design && orderDetails.design.url ? "#52c41a" : "#f56565"
                      };">
                        ${orderDetails.design && orderDetails.design.url ? "YES ✓" : "NO"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              ${
                orderDetails.design && orderDetails.design.url
                  ? `
              <div class="section">
                <h3 class="section-title">🎨 Customer Design File</h3>
                <div class="design-box">
                  <div class="info-grid">
                    <div class="info-item">
                      <span class="info-label">File Name</span>
                      <span class="info-value">${orderDetails.design.originalName}</span>
                    </div>
                    <div class="info-item">
                      <span class="info-label">Cloudinary ID</span>
                      <span class="info-value">${orderDetails.design.public_id}</span>
                    </div>
                  </div>
                  
                  <div style="margin-top: 15px;">
                    <a href="${orderDetails.design.url}" class="download-btn" target="_blank">
                      📥 Download Design File
                    </a>
                  </div>
                </div>
              </div>
              `
                  : ""
              }

              <div class="section">
                <h3 class="section-title">Order Items</h3>
                <table class="product-table">
                  <thead>
                    <tr>
                      <th>Product Name</th>
                      <th>Unit Price</th>
                      <th>Quantity</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${orderDetails.items
                      .map(
                        (item) => `
                      <tr>
                        <td>${item.name}</td>
                        <td>$${item.price}</td>
                        <td>${item.quantity || 1}</td>
                        <td>$${(item.price * (item.quantity || 1)).toFixed(2)}</td>
                      </tr>
                    `
                      )
                      .join("")}
                    <tr class="total-row">
                      <td colspan="3" style="text-align: right; font-weight: 600;">Grand Total:</td>
                      <td style="font-weight: 700; color: #48bb78;">$${orderDetails.totalAmount}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div class="footer">
              <p>This is an automated notification from your e-commerce system</p>
              ${
                orderDetails.design && orderDetails.design.url
                  ? '<p style="color: #ffa940; font-weight: 600;">⚠️ IMPORTANT: Design file requires review!</p>'
                  : ""
              }
            </div>
          </div>
        </body>
        </html>
      `,
    };

    await sendEmail(mailOptions);
    console.log("✅ Admin notification sent to:", ADMIN_EMAIL);
  } catch (error) {
    console.error("❌ Error sending admin email:", error);
    throw error;
  }
};

const getContactEmailTemplate = (formData) => {
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>New Contact Form Submission</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
        body { background-color: #f8f9fa; display: flex; justify-content: center; align-items: center; min-height: 100vh; padding: 20px; }
        .email-container { max-width: 600px; width: 100%; background-color: white; border-radius: 12px; overflow: hidden; box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1); border: 1px solid #e0e0e0; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px 20px; text-align: center; color: white; }
        .header h1 { font-size: 28px; font-weight: 700; margin-bottom: 10px; }
        .header p { font-size: 16px; opacity: 0.9; }
        .content { padding: 30px; }
        .message-box { background-color: #f8f9fa; border-radius: 8px; padding: 20px; margin: 20px 0; border-left: 4px solid #667eea; }
        .message-text { font-size: 16px; line-height: 1.6; color: #333; white-space: pre-wrap; }
        .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 20px; }
        .info-item { background-color: #f8f9fa; padding: 15px; border-radius: 8px; border: 1px solid #e0e0e0; }
        .info-label { font-size: 12px; color: #666; text-transform: uppercase; font-weight: 600; margin-bottom: 5px; }
        .info-value { font-size: 16px; color: #333; font-weight: 600; }
        .footer { background-color: #2d3748; color: white; padding: 20px; text-align: center; }
        .footer p { margin-bottom: 10px; opacity: 0.8; }
        .timestamp { background-color: #fff3cd; border: 1px solid #ffeaa7; border-radius: 6px; padding: 10px; margin: 15px 0; text-align: center; font-size: 14px; color: #856404; }
        @media (max-width: 480px) { .info-grid { grid-template-columns: 1fr; } .content { padding: 20px; } }
    </style>
</head>
<body>
    <div class="email-container">
        <div class="header">
            <h1>📧 New Contact Message</h1>
            <p>You have received a new message from your website contact form</p>
        </div>
        
        <div class="content">
            <div class="timestamp">
                📅 Received: ${new Date().toLocaleString("en-US", {
                  weekday: "long", year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit",
                })}
            </div>
            
            <div class="info-grid">
                <div class="info-item">
                    <div class="info-label">From</div>
                    <div class="info-value">${formData.name}</div>
                </div>
                <div class="info-item">
                    <div class="info-label">Email</div>
                    <div class="info-value">${formData.email}</div>
                </div>
            </div>
            
            <div class="info-item">
                <div class="info-label">Subject</div>
                <div class="info-value">${formData.subject}</div>
            </div>
            
            <div class="message-box">
                <div class="info-label">Message</div>
                <div class="message-text">${formData.message}</div>
            </div>
            
            <div style="margin-top: 25px; padding: 15px; background-color: #e8f5e8; border-radius: 8px; border-left: 4px solid #4caf50;">
                <p style="margin: 0; color: #2e7d32; font-weight: 600;">
                    💡 Action Required: Please respond to this inquiry within 24 hours.
                </p>
            </div>
        </div>
        
        <div class="footer">
            <p>This is an automated message from your website contact form</p>
            <p>NEXTCARDZ LTD &copy; ${new Date().getFullYear()}</p>
        </div>
    </div>
</body>
</html>`;
};

export const contactFormSubmission = async (formData) => {
  try {
    const mailOptions = {
      from: `"NEXTCARDZ LTD Contact Form" <${EMAIL_FROM}>`,
      to: ADMIN_EMAIL,
      replyTo: formData.email, // This makes it so hitting "Reply" targets the user, not your automated system.
      subject: `📧 New Contact: ${formData.subject}`,
      html: getContactEmailTemplate(formData),
    };

    await sendEmail(mailOptions);

    console.log("✅ Contact form email sent to admin:", ADMIN_EMAIL);
    console.log("👤 User message from:", formData.email);
  } catch (error) {
    console.error("❌ Error sending contact email:", error);
    throw error;
  }
};

export default {
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendOrderConfirmationEmail,
  sendAdminOrderNotification,
  contactFormSubmission
};