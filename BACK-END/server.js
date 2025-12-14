// server.js
const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Import routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const customerRoutes = require('./routes/customerRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const supplierRoutes = require('./routes/supplierRoutes');
const orderDetailRoutes = require('./routes/orderDetailRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const imageRoutes = require('./routes/imageRoutes');
const roleRoutes = require('./routes/roleRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');
const cartRoutes = require('./routes/cartRoutes');
const chatbotRoutes = require('./routes/chatbotRoutes');
const warehouseRoutes = require('./routes/warehouseRoutes');
const warehouseInventoryRoutes = require('./routes/warehouseInventoryRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');

// Test route
app.get('/', (req, res) => {
  res.json({
    message: 'Aquafeed Management API',
    version: '1.0.0',
    status: 'active',
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      employees: '/api/employees',
      customers: '/api/customers',
      roles: '/api/roles',
      orderDetails: '/api/orderdetails',
      products: '/api/products',
      order: '/api/order',
      categories: '/api/categories',
      suppliers: '/api/suppliers',
      payments: '/api/payments',
      images: '/api/images',
      feedback: '/api/feedbacks',
      cart: '/api/cart',
      chatbot: '/api/chatbot',
      warehouses: '/api/warehouses',
      warehouseInventory: '/api/warehouse-inventory',
      inventory: '/api/inventory',
      uploads: '/uploads'
    }
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/products', productRoutes);
app.use('/api/order', orderRoutes);
app.use('/api/roles', roleRoutes);
app.use('/api/orderdetails', orderDetailRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/images', imageRoutes);
app.use('/api/feedbacks', feedbackRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/chatbot', chatbotRoutes);
app.use('/api/warehouses', warehouseRoutes);
app.use('/api/warehouse-inventory', warehouseInventoryRoutes);
app.use('/api/inventory', inventoryRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route không tồn tại'
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Có lỗi xảy ra trên server',
    error: err.message
  });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
  console.log(`📚 API Documentation:`);
  console.log(`   - Auth: http://localhost:${PORT}/api/auth`);
  console.log(`   - Users: http://localhost:${PORT}/api/users`);
  console.log(`   - Employees: http://localhost:${PORT}/api/employees`);
  console.log(`   - Customers: http://localhost:${PORT}/api/customers`);
  console.log(`   - Cart: http://localhost:${PORT}/api/cart`);
  console.log(`   - Uploads: http://localhost:${PORT}/uploads`);
});