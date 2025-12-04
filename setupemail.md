Hướng Dẫn Cấu Hình Chức Năng Quên Mật Khẩu
📋 Tổng Quan
Chức năng quên mật khẩu đã được triển khai hoàn tất với các bước:

✅ Backend API endpoints (3 endpoints)
✅ Email service với Nodemailer
✅ Frontend modal component (3 bước)
⏳ Cần cấu hình email và database
🗄️ Bước 1: Tạo Bảng Database
Chạy SQL script sau trong PostgreSQL để tạo bảng lưu trữ OTP:

CREATE TABLE IF NOT EXISTS password_reset_otps (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    otp VARCHAR(6) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,
    is_used BOOLEAN DEFAULT FALSE
);
CREATE INDEX idx_email_otp ON password_reset_otps(email, otp);
CREATE INDEX idx_expires_at ON password_reset_otps(expires_at);
Cách chạy:

Mở pgAdmin hoặc psql
Kết nối đến database aquafeed_management
Copy và chạy script trên
Hoặc sử dụng file migration đã tạo sẵn:

# Trong thư mục BACK-END
psql -U postgres -d aquafeed_management -f migrations/createOtpTable.sql
📧 Bước 2: Cấu Hình Gmail SMTP
2.1. Tạo App Password cho Gmail
Đăng nhập Gmail của bạn
Vào Google Account Settings: https://myaccount.google.com/
Bật 2-Step Verification:
Security → 2-Step Verification → Bật
Tạo App Password:
Security → 2-Step Verification → App passwords
Chọn "Mail" và "Other (Custom name)"
Đặt tên: "Aquatic Feed Management"
Click "Generate"
Copy mã 16 ký tự (dạng: xxxx xxxx xxxx xxxx)
2.2. Cập Nhật File .env
Mở file 
BACK-END/.env
 và thay thế các giá trị sau:

# Email Configuration (Gmail SMTP)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com          # ← Thay bằng email của bạn
EMAIL_PASSWORD=your-app-password-here    # ← Thay bằng app password (16 ký tự)
EMAIL_FROM=your-email@gmail.com          # ← Thay bằng email của bạn
Ví dụ:

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=aquafeed.business@gmail.com
EMAIL_PASSWORD=abcd efgh ijkl mnop
EMAIL_FROM=aquafeed.business@gmail.com
⚠️ Lưu ý:

Không sử dụng mật khẩu Gmail thông thường
Phải sử dụng App Password (16 ký tự)
Xóa khoảng trắng trong app password khi paste
🔄 Bước 3: Khởi Động Lại Backend
Sau khi cấu hình xong, khởi động lại backend server:

# Dừng server hiện tại (Ctrl + C)
# Sau đó chạy lại:
cd BACK-END
npm start
Kiểm tra console, bạn sẽ thấy:

✅ Email service is ready to send messages
Nếu thấy lỗi:

❌ Email service configuration error: ...
→ Kiểm tra lại email và app password trong file 
.env

✅ Bước 4: Kiểm Tra Chức Năng
4.1. Test Gửi Email OTP
Mở trang login: http://localhost:3000/login
Click "Forgot your password?"
Nhập email (email phải tồn tại trong database)
Click "Gửi mã OTP"
Kiểm tra inbox email → Bạn sẽ nhận được email với mã OTP 6 số
4.2. Test Xác Thực OTP
Nhập mã OTP 6 số từ email
Click "Xác thực OTP"
Nếu đúng → Chuyển sang bước đặt mật khẩu mới
4.3. Test Đặt Lại Mật Khẩu
Nhập mật khẩu mới (ít nhất 6 ký tự)
Nhập lại mật khẩu để xác nhận
Click "Đặt lại mật khẩu"
Thành công → Đăng nhập với mật khẩu mới
🐛 Xử Lý Lỗi Thường Gặp
Lỗi 1: "Email service configuration error"
Nguyên nhân: Sai email hoặc app password

Giải pháp:

Kiểm tra lại EMAIL_USER và EMAIL_PASSWORD trong 
.env
Đảm bảo đã tạo App Password (không phải mật khẩu Gmail thường)
Xóa khoảng trắng trong app password
Lỗi 2: "Không thể gửi email"
Nguyên nhân: Gmail chặn ứng dụng

Giải pháp:

Bật "Less secure app access" (nếu cần)
Hoặc sử dụng App Password như hướng dẫn
Lỗi 3: "Mã OTP không hợp lệ hoặc đã hết hạn"
Nguyên nhân: OTP hết hạn sau 10 phút

Giải pháp:

Click "Gửi lại mã OTP" để nhận mã mới
Nhập mã trong vòng 10 phút
Lỗi 4: Database error khi gửi OTP
Nguyên nhân: Chưa tạo bảng password_reset_otps

Giải pháp:

Chạy lại SQL script ở Bước 1
📝 Ghi Chú
Thời Gian Hết Hạn OTP
OTP có hiệu lực: 10 phút
Sau 10 phút phải yêu cầu mã mới
Bảo Mật
Mỗi OTP chỉ sử dụng được 1 lần
OTP được hash và lưu trong database
Email không tiết lộ thông tin nếu không tồn tại
Email Template
Email OTP được gửi với:

✅ Thiết kế đẹp, chuyên nghiệp
✅ Hiển thị mã OTP rõ ràng
✅ Hướng dẫn bảo mật
✅ Thông báo thời gian hết hạn
🎯 Checklist Hoàn Thành
 Đã tạo bảng password_reset_otps trong database
 Đã tạo Gmail App Password
 Đã cập nhật file 
.env
 với email credentials
 Đã khởi động lại backend server
 Đã test gửi OTP thành công
 Đã test xác thực OTP thành công
 Đã test đặt lại mật khẩu thành công
 Đã đăng nhập với mật khẩu mới thành công
📞 Hỗ Trợ
Nếu gặp vấn đề, hãy kiểm tra:

Console của backend server (xem log lỗi)
Console của browser (F12 → Console tab)
Email inbox (kiểm tra cả spam folder)
File quan trọng:

Backend: 
BACK-END/config/emailService.js
Backend: 
BACK-END/controllers/authController.js
Frontend: 
FRONT-END/src/components/ForgotPasswordModal.tsx
Config: 
BACK-END/.env