# 🐟 Aquatic Feed Business Management System

Hệ thống quản lý kinh doanh thức ăn thủy sản - Ứng dụng web quản lý toàn diện cho doanh nghiệp kinh doanh thức ăn thủy sản.

## 📋 Mục lục

- [Tính năng](#-tính-năng)
- [Công nghệ sử dụng](#-công-nghệ-sử-dụng)
- [Yêu cầu hệ thống](#-yêu-cầu-hệ-thống)
- [Cài đặt](#-cài-đặt)
- [Cấu hình](#-cấu-hình)
- [Chạy ứng dụng](#-chạy-ứng-dụng)
- [Cấu trúc dự án](#-cấu-trúc-dự-án)
- [API Documentation](#-api-documentation)
- [Đóng góp](#-đóng-góp)

## ✨ Tính năng

### Quản lý
- 👥 **Quản lý người dùng**: Phân quyền theo vai trò (Admin, Manager, User)
- 📦 **Quản lý sản phẩm**: CRUD sản phẩm, danh mục, nhà cung cấp
- 🛒 **Quản lý đơn hàng**: Theo dõi đơn hàng, trạng thái giao hàng
- 👨‍💼 **Quản lý nhân viên**: Thông tin nhân viên, phân quyền
- 💰 **Quản lý thanh toán**: Theo dõi thanh toán, xuất hóa đơn
- ⭐ **Quản lý feedback**: Đánh giá sản phẩm từ khách hàng
- 📊 **Dashboard**: Thống kê doanh thu, đơn hàng, sản phẩm

### Bảo mật
- 🔐 **Xác thực JWT**: Access token và refresh token
- 🔑 **Mã hóa mật khẩu**: Bcrypt hashing
- 📧 **Quên mật khẩu**: Xác thực OTP qua email
- 🛡️ **Phân quyền RBAC**: Role-Based Access Control

### Tính năng khác
- 🖼️ **Upload hình ảnh**: Multer file upload
- 📧 **Gửi email**: Nodemailer (OTP, thông báo)
- 🔍 **Tìm kiếm & lọc**: Tìm kiếm nâng cao
- 📄 **Phân trang**: Pagination cho danh sách
- 🗑️ **Soft delete**: Xóa mềm, có thể khôi phục

## 🛠️ Công nghệ sử dụng

### Backend
- **Runtime**: Node.js v16+
- **Framework**: Express.js v5
- **Database**: PostgreSQL v14+
- **ORM**: Sequelize (optional)
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: Bcrypt
- **Email Service**: Nodemailer
- **File Upload**: Multer
- **Environment**: dotenv

### Frontend
- **Framework**: React v19
- **Language**: TypeScript
- **State Management**: Redux Toolkit
- **Routing**: React Router DOM v7
- **HTTP Client**: Axios
- **UI Components**: Lucide React
- **Notifications**: SweetAlert2
- **Styling**: Tailwind CSS
- **Excel Export**: XLSX

## 💻 Yêu cầu hệ thống

- **Node.js**: >= 16.0.0
- **npm**: >= 8.0.0
- **PostgreSQL**: >= 14.0
- **Git**: >= 2.0

## 📥 Cài đặt

### 1. Clone repository

```bash
git clone https://github.com/yourusername/aquatic-feed-management.git
cd aquatic-feed-management
```

### 2. Cài đặt Backend

```bash
cd BACK-END
npm install
```

### 3. Cài đặt Frontend

```bash
cd ../FRONT-END
npm install
```

## ⚙️ Cấu hình

### 1. Cấu hình Database

**Bước 1: Tạo database PostgreSQL**

```sql
CREATE DATABASE aquafeed_management;
```

**Bước 2: Import dữ liệu từ file SQL**

Dự án đã có sẵn file `data_aquafeed.sql` chứa đầy đủ schema và dữ liệu mẫu. Import file này vào database:

```bash
# Cách 1: Sử dụng psql command line
psql -U postgres -d aquafeed_management -f data_aquafeed.sql

# Cách 2: Nếu bạn đang ở trong psql shell
\c aquafeed_management
\i data_aquafeed.sql

# Cách 3: Sử dụng pgAdmin
# 1. Mở pgAdmin
# 2. Kết nối đến PostgreSQL server
# 3. Click chuột phải vào database "aquafeed_management"
# 4. Chọn "Query Tool"
# 5. Mở file data_aquafeed.sql và Execute
```

**Lưu ý:**
- File `data_aquafeed.sql` chứa cả schema (bảng, constraints) và dữ liệu mẫu
- Đảm bảo database `aquafeed_management` đã được tạo trước khi import
- Nếu gặp lỗi permission, thêm `sudo` trước lệnh psql (Linux/Mac)
- Trên Windows, mở Command Prompt/PowerShell với quyền Administrator

### 2. Cấu hình Backend

Tạo file `.env` trong thư mục `BACK-END`:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=aquafeed_management
DB_USER=postgres
DB_PASSWORD=your_password

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=your_super_secret_refresh_key_here
JWT_REFRESH_EXPIRE=30d

# Email Configuration (Gmail SMTP)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=your-email@gmail.com

# Upload Configuration
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=5242880
```

**⚠️ Lưu ý quan trọng:**
- Thay `your_password` bằng mật khẩu PostgreSQL của bạn
- Thay `your_super_secret_jwt_key_here_change_in_production` bằng chuỗi bí mật mạnh
- Để sử dụng Gmail SMTP, bạn cần tạo [App Password](https://support.google.com/accounts/answer/185833)
- **KHÔNG BAO GIỜ** commit file `.env` lên Git!

### 3. Cấu hình Frontend

Tạo file `.env` trong thư mục `FRONT-END`:

```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_BASE_URL=http://localhost:5000
```

### 4. Mã hóa mật khẩu (Lần đầu chạy)

Nếu database có sẵn dữ liệu với mật khẩu chưa mã hóa:

```bash
cd BACK-END
node encryptPasswords.js
```

## 🚀 Chạy ứng dụng

### Development Mode

**Terminal 1 - Backend:**
```bash
cd BACK-END
npm run dev
```
Backend chạy tại: http://localhost:5000

**Terminal 2 - Frontend:**
```bash
cd FRONT-END
npm start
```
Frontend chạy tại: http://localhost:3000

### Production Mode

**Backend:**
```bash
cd BACK-END
npm start
```

**Frontend:**
```bash
cd FRONT-END
npm run build
# Sau đó serve thư mục build bằng nginx hoặc serve
```

## 📁 Cấu trúc dự án

```
aquatic-feed-management/
├── BACK-END/
│   ├── config/
│   │   ├── database.js          # Cấu hình kết nối database
│   │   └── emailService.js      # Cấu hình email service
│   ├── controllers/             # Controllers xử lý logic
│   │   ├── authController.js    # Xác thực, đăng nhập, OTP
│   │   ├── userController.js    # Quản lý user
│   │   ├── productController.js # Quản lý sản phẩm
│   │   └── ...
│   ├── models/                  # Models tương tác database
│   │   ├── User.js
│   │   ├── Product.js
│   │   ├── Order.js
│   │   └── ...
│   ├── routes/                  # API routes
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   └── ...
│   ├── middleware/              # Middleware
│   ├── uploads/                 # Thư mục lưu file upload
│   ├── .env                     # Biến môi trường (KHÔNG commit)
│   ├── .gitignore
│   ├── package.json
│   ├── server.js                # Entry point
│   └── encryptPasswords.js      # Script mã hóa password
│
├── FRONT-END/
│   ├── public/                  # Static files
│   ├── src/
│   │   ├── api/                 # API services
│   │   ├── components/          # React components
│   │   ├── contexts/            # React contexts
│   │   ├── hooks/               # Custom hooks
│   │   ├── pages/               # Pages
│   │   │   ├── admin/           # Admin pages
│   │   │   └── user/            # User pages
│   │   ├── store/               # Redux store
│   │   ├── types/               # TypeScript types
│   │   ├── utils/               # Utilities
│   │   ├── App.tsx
│   │   └── index.tsx
│   ├── .env                     # Biến môi trường (KHÔNG commit)
│   ├── .gitignore
│   ├── package.json
│   └── tailwind.config.js
│
├── .gitignore                   # Git ignore cho root
└── README.md                    # File này
```

## 📚 API Documentation

### Authentication Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Đăng ký tài khoản mới |
| POST | `/api/auth/login` | Đăng nhập |
| POST | `/api/auth/refresh-token` | Làm mới access token |
| POST | `/api/auth/request-password-reset` | Yêu cầu OTP đặt lại mật khẩu |
| POST | `/api/auth/verify-otp` | Xác thực OTP |
| POST | `/api/auth/reset-password` | Đặt lại mật khẩu |
| GET | `/api/auth/me` | Lấy thông tin user hiện tại |

### Resource Endpoints

- `/api/users` - Quản lý người dùng
- `/api/products` - Quản lý sản phẩm
- `/api/categories` - Quản lý danh mục
- `/api/suppliers` - Quản lý nhà cung cấp
- `/api/orders` - Quản lý đơn hàng
- `/api/customers` - Quản lý khách hàng
- `/api/employees` - Quản lý nhân viên
- `/api/payments` - Quản lý thanh toán
- `/api/feedbacks` - Quản lý feedback

## 🚫 Files KHÔNG nên push lên GitHub

### Backend
```
BACK-END/.env                    # Chứa thông tin nhạy cảm
BACK-END/node_modules/           # Dependencies
BACK-END/uploads/                # File upload của user
BACK-END/.DS_Store              # macOS
```

### Frontend
```
FRONT-END/.env                   # Cấu hình môi trường
FRONT-END/node_modules/          # Dependencies
FRONT-END/build/                 # Build output
FRONT-END/.DS_Store             # macOS
```

### Root
```
.DS_Store                        # macOS
*.log                            # Log files
.vscode/                         # VS Code settings (tùy chọn)
.idea/                           # IntelliJ settings (tùy chọn)
```

**✅ File .gitignore đã được tạo tự động để bảo vệ các file này!**

## 🔐 Bảo mật

- ✅ Mật khẩu được mã hóa bằng Bcrypt (salt rounds = 10)
- ✅ JWT tokens với thời gian hết hạn
- ✅ OTP có thời hạn 10 phút, chỉ dùng 1 lần
- ✅ Parameterized queries để tránh SQL Injection
- ✅ CORS được cấu hình đúng
- ✅ Validate input ở cả frontend và backend
- ✅ Soft delete để bảo toàn dữ liệu

## 🐛 Troubleshooting

### Lỗi kết nối Database
```bash
# Kiểm tra PostgreSQL đang chạy
sudo service postgresql status

# Kiểm tra thông tin kết nối trong .env
# Đảm bảo DB_HOST, DB_PORT, DB_USER, DB_PASSWORD đúng
```

### Lỗi không gửi được email
```bash
# Kiểm tra Gmail App Password
# Đảm bảo đã bật 2-Step Verification
# Tạo App Password tại: https://myaccount.google.com/apppasswords
```

### Lỗi CORS
```bash
# Kiểm tra REACT_APP_API_URL trong frontend/.env
# Đảm bảo backend cho phép origin của frontend
```

### Port đã được sử dụng
```bash
# Backend (port 5000)
lsof -ti:5000 | xargs kill -9

# Frontend (port 3000)
lsof -ti:3000 | xargs kill -9
```

## 👥 Đóng góp

Contributions, issues và feature requests đều được chào đón!

1. Fork dự án
2. Tạo branch mới (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Tạo Pull Request

## 📝 License

Dự án này được phân phối dưới giấy phép MIT. Xem file `LICENSE` để biết thêm chi tiết.

## 📧 Liên hệ

- **Email**: your-email@example.com
- **GitHub**: [@yourusername](https://github.com/yourusername)

## 🙏 Acknowledgments

- [Express.js](https://expressjs.com/)
- [React](https://reactjs.org/)
- [PostgreSQL](https://www.postgresql.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Redux Toolkit](https://redux-toolkit.js.org/)

---

**Made with ❤️ by Your Team**
