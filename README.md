# 🐟 Aquatic Feed Business Management System

Hệ thống quản lý kinh doanh thức ăn thủy sản - Ứng dụng web toàn diện cho quản lý sản phẩm, đơn hàng, khách hàng, nhân viên và nhà cung cấp.

## 📋 Mục Lục

- [Giới Thiệu](#giới-thiệu)
- [Tính Năng](#tính-năng)
- [Công Nghệ Sử Dụng](#công-nghệ-sử-dụng)
- [Yêu Cầu Hệ Thống](#yêu-cầu-hệ-thống)
- [Hướng Dẫn Cài Đặt](#hướng-dẫn-cài-đặt)
- [Cấu Hình](#cấu-hình)
- [Chạy Ứng Dụng](#chạy-ứng-dụng)
- [Cấu Trúc Thư Mục](#cấu-trúc-thư-mục)
- [API Documentation](#api-documentation)
- [Đóng Góp](#đóng-góp)
- [Liên Hệ](#liên-hệ)

## 🎯 Giới Thiệu

Hệ thống quản lý kinh doanh thức ăn thủy sản là một ứng dụng web full-stack được xây dựng để hỗ trợ quản lý toàn diện các hoạt động kinh doanh trong lĩnh vực thức ăn thủy sản.

### Đặc Điểm Nổi Bật

- ✅ Giao diện người dùng hiện đại, thân thiện
- ✅ Quản lý đa vai trò (Admin, Employee, Customer)
- ✅ Xác thực và phân quyền an toàn với JWT
- ✅ Tích hợp email OTP cho quên mật khẩu
- ✅ Xuất báo cáo Excel
- ✅ In hóa đơn với QR code
- ✅ Upload và quản lý hình ảnh
- ✅ Responsive design cho mọi thiết bị

## 🚀 Tính Năng

### Quản Lý Sản Phẩm
- Thêm, sửa, xóa sản phẩm
- Quản lý hình ảnh sản phẩm
- Phân loại theo danh mục
- Quản lý tồn kho

### Quản Lý Đơn Hàng
- Tạo đơn hàng mới
- Theo dõi trạng thái đơn hàng
- In hóa đơn với QR code
- Xuất báo cáo Excel
- Quản lý phương thức thanh toán

### Quản Lý Khách Hàng
- Đăng ký và xác thực tài khoản
- Quản lý thông tin cá nhân
- Lịch sử đơn hàng
- Quản lý địa chỉ giao hàng

### Quản Lý Nhân Viên
- Thêm, sửa, xóa nhân viên
- Quản lý vị trí công việc
- Quản lý lương
- Phân quyền truy cập

### Quản Lý Nhà Cung Cấp
- Quản lý thông tin nhà cung cấp
- Theo dõi lịch sử giao dịch
- Quản lý hợp đồng

### Tính Năng Bảo Mật
- Đăng nhập/Đăng ký an toàn
- Quên mật khẩu với OTP qua email
- Mã hóa mật khẩu với bcrypt
- JWT token authentication
- Phân quyền theo vai trò

## 🛠️ Công Nghệ Sử Dụng

### Frontend
- **React** 19.2.0 - UI Framework
- **TypeScript** 4.9.5 - Type Safety
- **React Router** 7.9.6 - Routing
- **Redux Toolkit** 2.11.0 - State Management
- **Axios** 1.13.2 - HTTP Client
- **SweetAlert2** 11.26.3 - Beautiful Alerts
- **Lucide React** 0.555.0 - Icons
- **XLSX** 0.18.5 - Excel Export
- **QRCode.react** 4.2.0 - QR Code Generation

### Backend
- **Node.js** - Runtime Environment
- **Express** 5.1.0 - Web Framework
- **PostgreSQL** - Database
- **Sequelize** 6.37.7 - ORM
- **JWT** 9.0.2 - Authentication
- **Bcrypt** 6.0.0 - Password Hashing
- **Nodemailer** 7.0.11 - Email Service
- **Multer** 2.0.2 - File Upload
- **Dotenv** 17.2.3 - Environment Variables

## 💻 Yêu Cầu Hệ Thống

Trước khi cài đặt, đảm bảo máy tính của bạn đã cài đặt:

- **Node.js** >= 16.x ([Tải tại đây](https://nodejs.org/))
- **PostgreSQL** >= 12.x ([Tải tại đây](https://www.postgresql.org/download/))
- **npm** hoặc **yarn** (đi kèm với Node.js)
- **Git** ([Tải tại đây](https://git-scm.com/downloads))

### Kiểm Tra Phiên Bản

```bash
node --version    # Nên >= v16.0.0
npm --version     # Nên >= 8.0.0
psql --version    # Nên >= 12.0
```

## 📦 Hướng Dẫn Cài Đặt

### Bước 1: Clone Repository

```bash
# Clone từ GitHub
git clone [YOUR_GITHUB_LINK_HERE]

# Di chuyển vào thư mục dự án
cd Full
```

> **Lưu ý:** Thay `[YOUR_GITHUB_LINK_HERE]` bằng link GitHub repository của bạn.

### Bước 2: Cài Đặt Database

#### 2.1. Tạo Database PostgreSQL

Mở **pgAdmin** hoặc **psql** và chạy các lệnh sau:

```sql
-- Tạo database
CREATE DATABASE aquafeed_management;

-- Kết nối đến database
\c aquafeed_management
```

#### 2.2. Tạo Bảng OTP (Cho Chức Năng Quên Mật Khẩu)

```sql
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
```

Hoặc sử dụng file migration có sẵn:

```bash
# Trong thư mục BACK-END
psql -U postgres -d aquafeed_management -f migrations/createOtpTable.sql
```

> **Lưu ý:** Các bảng khác sẽ được tự động tạo bởi Sequelize khi chạy backend lần đầu.

### Bước 3: Cài Đặt Backend

```bash
# Di chuyển vào thư mục backend
cd BACK-END

# Cài đặt dependencies
npm install
```

### Bước 4: Cài Đặt Frontend

```bash
# Di chuyển vào thư mục frontend (từ thư mục gốc)
cd ../FRONT-END

# Cài đặt dependencies
npm install
```

## ⚙️ Cấu Hình

### Cấu Hình Backend

#### 1. Tạo File `.env`

File `.env` đã có sẵn trong thư mục `BACK-END`. Mở file và cập nhật các thông tin sau:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=aquafeed_management
DB_USER=postgres
DB_PASSWORD=your_postgres_password    # ← Thay bằng mật khẩu PostgreSQL của bạn

# Server Configuration
PORT=5000
NODE_ENV=development

# JWT Secret (Đã được tạo sẵn, không cần thay đổi)
JWT_SECRET=17f5809085277101d2bcd8d6633b62d24eb6e4f97f2c3e556c5b0b6d4c8a72dc357fd76c5a5a7f9d11bafd72c1c5034325cc571c43385e5c5305217df9cbf846
JWT_REFRESH_SECRET=08c6c2c1542b5318a40e389f8a0ed8487837a51c6eb6735ace15825e479926ccc4ef1733d94eb068c724878858b40ef8811d0f3002658df6e95a685ea62f32cb

# Other configurations
BCRYPT_SALT_ROUNDS=10

# Email Configuration (Gmail SMTP)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com          # ← Thay bằng email Gmail của bạn
EMAIL_PASSWORD=your-app-password-here    # ← Thay bằng App Password (xem hướng dẫn bên dưới)
EMAIL_FROM=your-email@gmail.com          # ← Thay bằng email Gmail của bạn
```

#### 2. Cấu Hình Gmail SMTP (Cho Chức Năng Quên Mật Khẩu)

##### Bước 2.1: Tạo App Password cho Gmail

1. Đăng nhập vào Gmail của bạn
2. Truy cập [Google Account Settings](https://myaccount.google.com/)
3. Bật **2-Step Verification**:
   - Vào **Security** → **2-Step Verification** → Bật
4. Tạo **App Password**:
   - Vào **Security** → **2-Step Verification** → **App passwords**
   - Chọn **Mail** và **Other (Custom name)**
   - Đặt tên: "Aquatic Feed Management"
   - Click **Generate**
   - Copy mã 16 ký tự (dạng: `xxxx xxxx xxxx xxxx`)

##### Bước 2.2: Cập Nhật File `.env`

Thay thế các giá trị email trong file `.env`:

```env
EMAIL_USER=aquafeed.business@gmail.com        # Email của bạn
EMAIL_PASSWORD=abcd efgh ijkl mnop            # App Password (xóa khoảng trắng khi paste)
EMAIL_FROM=aquafeed.business@gmail.com        # Email của bạn
```

> **⚠️ Lưu Ý Quan Trọng:**
> - **KHÔNG** sử dụng mật khẩu Gmail thông thường
> - **PHẢI** sử dụng App Password (16 ký tự)
> - Xóa khoảng trắng trong app password khi paste vào file `.env`

### Cấu Hình Frontend

Frontend không cần cấu hình đặc biệt. API URL đã được cấu hình sẵn trong file `src/environment.ts` để kết nối với backend tại `http://localhost:5000`.

## 🚀 Chạy Ứng Dụng

### Chạy Backend

```bash
# Từ thư mục BACK-END
cd BACK-END

# Chạy server
npm start

# Hoặc chạy với nodemon (auto-reload khi có thay đổi)
npm run dev
```

Backend sẽ chạy tại: **http://localhost:5000**

Kiểm tra console, bạn sẽ thấy:
```
✅ Server is running on port 5000
✅ Database connected successfully
✅ Email service is ready to send messages
```

### Chạy Frontend

Mở terminal mới:

```bash
# Từ thư mục FRONT-END
cd FRONT-END

# Chạy ứng dụng
npm start
```

Frontend sẽ tự động mở tại: **http://localhost:3000**

### Truy Cập Ứng Dụng

1. Mở trình duyệt và truy cập: **http://localhost:3000**
2. Đăng ký tài khoản mới hoặc đăng nhập với tài khoản có sẵn

#### Tài Khoản Demo (Nếu Có)

```
Admin:
- Email: admin@example.com
- Password: admin123

Employee:
- Email: employee@example.com
- Password: employee123

Customer:
- Email: customer@example.com
- Password: customer123
```

> **Lưu ý:** Thay đổi mật khẩu mặc định sau khi đăng nhập lần đầu.

## 📁 Cấu Trúc Thư Mục

```
Full/
├── BACK-END/                   # Backend Node.js/Express
│   ├── config/                 # Cấu hình database, email
│   ├── controllers/            # Controllers xử lý logic
│   ├── middlewares/            # Middleware (auth, upload, etc.)
│   ├── migrations/             # Database migrations
│   ├── models/                 # Sequelize models
│   ├── routes/                 # API routes
│   ├── uploads/                # Thư mục lưu file upload
│   ├── .env                    # Biến môi trường
│   ├── server.js               # Entry point
│   └── package.json            # Dependencies
│
├── FRONT-END/                  # Frontend React/TypeScript
│   ├── public/                 # Static files
│   ├── src/
│   │   ├── components/         # React components
│   │   ├── pages/              # Page components
│   │   ├── redux/              # Redux store, slices
│   │   ├── types/              # TypeScript types
│   │   ├── environment.ts      # API configuration
│   │   ├── App.tsx             # Main App component
│   │   └── index.tsx           # Entry point
│   └── package.json            # Dependencies
│
├── setupemail.md               # Hướng dẫn cấu hình email chi tiết
└── README.md                   # File này
```

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Các Endpoint Chính

#### Authentication
- `POST /api/auth/register` - Đăng ký tài khoản mới
- `POST /api/auth/login` - Đăng nhập
- `POST /api/auth/forgot-password/request-otp` - Yêu cầu OTP quên mật khẩu
- `POST /api/auth/forgot-password/verify-otp` - Xác thực OTP
- `POST /api/auth/forgot-password/reset-password` - Đặt lại mật khẩu

#### Products
- `GET /api/products` - Lấy danh sách sản phẩm
- `GET /api/products/:id` - Lấy chi tiết sản phẩm
- `POST /api/products` - Tạo sản phẩm mới (Admin)
- `PUT /api/products/:id` - Cập nhật sản phẩm (Admin)
- `DELETE /api/products/:id` - Xóa sản phẩm (Admin)

#### Orders
- `GET /api/orders` - Lấy danh sách đơn hàng
- `GET /api/orders/:id` - Lấy chi tiết đơn hàng
- `POST /api/orders` - Tạo đơn hàng mới
- `PUT /api/orders/:id` - Cập nhật đơn hàng
- `DELETE /api/orders/:id` - Xóa đơn hàng

#### Users
- `GET /api/users` - Lấy danh sách người dùng (Admin)
- `GET /api/users/:id` - Lấy thông tin người dùng
- `PUT /api/users/:id` - Cập nhật thông tin người dùng
- `DELETE /api/users/:id` - Xóa người dùng (Admin)

#### Employees
- `GET /api/employees` - Lấy danh sách nhân viên
- `POST /api/employees` - Thêm nhân viên mới (Admin)
- `PUT /api/employees/:id` - Cập nhật nhân viên (Admin)
- `DELETE /api/employees/:id` - Xóa nhân viên (Admin)

#### Suppliers
- `GET /api/suppliers` - Lấy danh sách nhà cung cấp
- `POST /api/suppliers` - Thêm nhà cung cấp mới (Admin)
- `PUT /api/suppliers/:id` - Cập nhật nhà cung cấp (Admin)
- `DELETE /api/suppliers/:id` - Xóa nhà cung cấp (Admin)

> **Lưu ý:** Các endpoint có đánh dấu (Admin) yêu cầu quyền admin để truy cập.

## 🐛 Xử Lý Lỗi Thường Gặp

### Lỗi 1: "Cannot connect to database"

**Nguyên nhân:** Sai thông tin database hoặc PostgreSQL chưa chạy

**Giải pháp:**
- Kiểm tra PostgreSQL đã chạy chưa
- Kiểm tra lại thông tin trong file `.env` (DB_USER, DB_PASSWORD, DB_NAME)
- Đảm bảo database `aquafeed_management` đã được tạo

### Lỗi 2: "Email service configuration error"

**Nguyên nhân:** Sai email hoặc app password

**Giải pháp:**
- Kiểm tra lại `EMAIL_USER` và `EMAIL_PASSWORD` trong `.env`
- Đảm bảo đã tạo App Password (không phải mật khẩu Gmail thường)
- Xóa khoảng trắng trong app password

### Lỗi 3: "Port 5000 is already in use"

**Nguyên nhân:** Cổng 5000 đã được sử dụng bởi ứng dụng khác

**Giải pháp:**
- Thay đổi `PORT` trong file `.env` (ví dụ: 5001)
- Hoặc tắt ứng dụng đang sử dụng cổng 5000

### Lỗi 4: "Module not found"

**Nguyên nhân:** Chưa cài đặt dependencies

**Giải pháp:**
```bash
# Trong thư mục BACK-END
npm install

# Trong thư mục FRONT-END
npm install
```

### Lỗi 5: "CORS Error"

**Nguyên nhân:** Frontend và Backend chạy trên domain khác nhau

**Giải pháp:**
- Đảm bảo backend đã cấu hình CORS (đã có sẵn trong code)
- Kiểm tra API URL trong `FRONT-END/src/environment.ts`

## 🧪 Testing

### Test Backend API

Sử dụng **Postman** hoặc **Thunder Client** để test các API endpoint:

1. Import collection (nếu có)
2. Test từng endpoint theo documentation
3. Kiểm tra response và status code

### Test Frontend

```bash
# Trong thư mục FRONT-END
npm test
```

## 📦 Build Production

### Build Backend

Backend không cần build, chỉ cần chạy:

```bash
cd BACK-END
npm start
```

### Build Frontend

```bash
cd FRONT-END
npm run build
```

Thư mục `build/` sẽ chứa các file production-ready.

## 🔒 Bảo Mật

- ✅ Mật khẩu được mã hóa với bcrypt
- ✅ JWT token cho authentication
- ✅ OTP có thời gian hết hạn (10 phút)
- ✅ Mỗi OTP chỉ sử dụng được 1 lần
- ✅ Phân quyền theo vai trò (Role-based access control)
- ✅ Validation dữ liệu đầu vào
- ✅ CORS configuration

### Khuyến Nghị Bảo Mật

1. **Không commit file `.env`** lên Git
2. Thay đổi `JWT_SECRET` trong production
3. Sử dụng HTTPS trong production
4. Cập nhật dependencies thường xuyên
5. Backup database định kỳ

## 🤝 Đóng Góp

Chúng tôi hoan nghênh mọi đóng góp! Để đóng góp:

1. Fork repository
2. Tạo branch mới (`git checkout -b feature/AmazingFeature`)
3. Commit thay đổi (`git commit -m 'Add some AmazingFeature'`)
4. Push lên branch (`git push origin feature/AmazingFeature`)
5. Tạo Pull Request

## 📄 License

[Thêm license của bạn ở đây]

## 📞 Liên Hệ

- **GitHub:** [YOUR_GITHUB_LINK_HERE]
- **Email:** [YOUR_EMAIL_HERE]

## 🙏 Lời Cảm Ơn

Cảm ơn bạn đã sử dụng hệ thống quản lý kinh doanh thức ăn thủy sản!

---

**Phát triển bởi:** [YOUR_NAME_HERE]  
**Năm:** 2025  
**Phiên bản:** 1.0.0
