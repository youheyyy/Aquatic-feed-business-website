// config/emailService.js
const nodemailer = require('nodemailer');

class EmailService {
    constructor() {
        // Create transporter with Gmail SMTP configuration
        this.transporter = nodemailer.createTransport({
            host: process.env.EMAIL_HOST,
            port: parseInt(process.env.EMAIL_PORT),
            secure: false, // true for 465, false for other ports
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASSWORD
            }
        });
    }

    // Verify email configuration
    async verifyConnection() {
        try {
            await this.transporter.verify();
            console.log('✅ Email service is ready to send messages');
            return true;
        } catch (error) {
            console.error('❌ Email service configuration error:', error.message);
            return false;
        }
    }

    // Send OTP email
    async sendOTPEmail(email, otp, userName = 'User') {
        try {
            const mailOptions = {
                from: `"Aquatic Feed Management" <${process.env.EMAIL_FROM}>`,
                to: email,
                subject: 'Mã OTP Đặt Lại Mật Khẩu',
                html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="UTF-8">
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #ef4444 0%, #ec4899 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
              .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
              .otp-box { background: white; border: 2px dashed #ef4444; border-radius: 8px; padding: 20px; text-align: center; margin: 20px 0; }
              .otp-code { font-size: 36px; font-weight: bold; color: #ef4444; letter-spacing: 8px; }
              .warning { background: #fef2f2; border-left: 4px solid #ef4444; padding: 15px; margin: 20px 0; }
              .footer { text-align: center; color: #6b7280; font-size: 12px; margin-top: 20px; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>🔐 Đặt Lại Mật Khẩu</h1>
              </div>
              <div class="content">
                <p>Xin chào <strong>${userName}</strong>,</p>
                <p>Bạn đã yêu cầu đặt lại mật khẩu cho tài khoản của mình. Vui lòng sử dụng mã OTP bên dưới để xác thực:</p>
                
                <div class="otp-box">
                  <p style="margin: 0; color: #6b7280; font-size: 14px;">MÃ OTP CỦA BẠN</p>
                  <div class="otp-code">${otp}</div>
                  <p style="margin: 10px 0 0 0; color: #6b7280; font-size: 14px;">Có hiệu lực trong 10 phút</p>
                </div>

                <div class="warning">
                  <strong>⚠️ Lưu ý bảo mật:</strong>
                  <ul style="margin: 10px 0 0 0; padding-left: 20px;">
                    <li>Không chia sẻ mã OTP này với bất kỳ ai</li>
                    <li>Mã OTP sẽ hết hiệu lực sau 10 phút</li>
                    <li>Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này</li>
                  </ul>
                </div>

                <p>Nếu bạn cần hỗ trợ, vui lòng liên hệ với chúng tôi.</p>
                <p>Trân trọng,<br><strong>Aquatic Feed Management Team</strong></p>
              </div>
              <div class="footer">
                <p>Email này được gửi tự động, vui lòng không trả lời.</p>
                <p>&copy; 2024 Aquatic Feed Management. All rights reserved.</p>
              </div>
            </div>
          </body>
          </html>
        `
            };

            const info = await this.transporter.sendMail(mailOptions);
            console.log('✅ OTP email sent successfully:', info.messageId);
            return { success: true, messageId: info.messageId };
        } catch (error) {
            console.error('❌ Error sending OTP email:', error);
            return { success: false, error: error.message };
        }
    }

    // Send password reset success notification
    async sendPasswordResetSuccessEmail(email, userName = 'User') {
        try {
            const mailOptions = {
                from: `"Aquatic Feed Management" <${process.env.EMAIL_FROM}>`,
                to: email,
                subject: 'Mật Khẩu Đã Được Đặt Lại Thành Công',
                html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="UTF-8">
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
              .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
              .success-icon { font-size: 48px; text-align: center; margin: 20px 0; }
              .footer { text-align: center; color: #6b7280; font-size: 12px; margin-top: 20px; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>✅ Đặt Lại Mật Khẩu Thành Công</h1>
              </div>
              <div class="content">
                <div class="success-icon">🎉</div>
                <p>Xin chào <strong>${userName}</strong>,</p>
                <p>Mật khẩu của bạn đã được đặt lại thành công vào lúc <strong>${new Date().toLocaleString('vi-VN')}</strong>.</p>
                <p>Bạn có thể đăng nhập ngay bây giờ với mật khẩu mới của mình.</p>
                <p style="background: #fef2f2; border-left: 4px solid #ef4444; padding: 15px; margin: 20px 0;">
                  <strong>⚠️ Lưu ý:</strong> Nếu bạn không thực hiện thay đổi này, vui lòng liên hệ với chúng tôi ngay lập tức để bảo vệ tài khoản của bạn.
                </p>
                <p>Trân trọng,<br><strong>Aquatic Feed Management Team</strong></p>
              </div>
              <div class="footer">
                <p>Email này được gửi tự động, vui lòng không trả lời.</p>
                <p>&copy; 2024 Aquatic Feed Management. All rights reserved.</p>
              </div>
            </div>
          </body>
          </html>
        `
            };

            const info = await this.transporter.sendMail(mailOptions);
            console.log('✅ Password reset success email sent:', info.messageId);
            return { success: true, messageId: info.messageId };
        } catch (error) {
            console.error('❌ Error sending success email:', error);
            return { success: false, error: error.message };
        }
    }
}

module.exports = new EmailService();
