// models/Customer.js
const db = require('../config/database');

const Customer = {
  // Lấy tất cả khách hàng
  getAll: async () => {
    const query = `
      SELECT c.*, u.username, u.email, u.phone, u.avata 
      FROM customers c
      LEFT JOIN users u ON c.userid = u.userid
      WHERE c.is_deleted = FALSE
      ORDER BY c.customerid DESC
    `;
    const result = await db.query(query);
    return result.rows;
  },

  // Lấy khách hàng theo ID
  getById: async (customerId) => {
    const query = `
      SELECT c.*, u.username, u.email, u.phone, u.avata 
      FROM customers c
      LEFT JOIN users u ON c.userid = u.userid
      WHERE c.customerid = $1 AND c.is_deleted = FALSE
    `;
    const result = await db.query(query, [customerId]);
    return result.rows[0];
  },

  // Lấy khách hàng theo UserID
  getByUserId: async (userId) => {
    const query = `
      SELECT c.*, u.username, u.email, u.phone, u.avata 
      FROM customers c
      LEFT JOIN users u ON c.userid = u.userid
      WHERE c.userid = $1 AND c.is_deleted = FALSE
    `;
    const result = await db.query(query, [userId]);
    return result.rows[0];
  },

  // Tạo khách hàng mới
  create: async (customerData) => {
    const { userId, fullName, address, city } = customerData;
    const query = `
      INSERT INTO customers (userid, fullname, address, city)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    const result = await db.query(query, [userId, fullName, address, city]);
    return result.rows[0];
  },

  // Cập nhật thông tin khách hàng
  update: async (customerId, customerData) => {
    const { fullName, address, city } = customerData;
    const query = `
      UPDATE customers 
      SET fullname = $1, address = $2, city = $3
      WHERE customerid = $4
      RETURNING *
    `;
    const result = await db.query(query, [fullName, address, city, customerId]);
    return result.rows[0];
  },

  // Xóa khách hàng (soft delete)
  delete: async (customerId) => {
    const query = 'UPDATE customers SET is_deleted = TRUE WHERE customerid = $1 RETURNING *';
    const result = await db.query(query, [customerId]);
    return result.rows[0];
  },

  // Tìm kiếm khách hàng
  search: async (searchTerm) => {
    const query = `
      SELECT c.*, u.username, u.email, u.phone, u.avata 
      FROM customers c
      LEFT JOIN users u ON c.userid = u.userid
      WHERE c.fullname ILIKE $1 
         OR c.address ILIKE $1 
         OR c.city ILIKE $1
         OR u.email ILIKE $1
         AND c.is_deleted = FALSE
      ORDER BY c.customerid DESC
    `;
    const result = await db.query(query, [`%${searchTerm}%`]);
    return result.rows;
  },

  // Lấy đơn hàng của khách hàng
  getOrders: async (customerId) => {
    const query = `
      SELECT o.*, 
        COUNT(od.orderdetailid) as total_items,
        SUM(od.quantity * od.unitprice) as total_amount
      FROM orders o
      LEFT JOIN orderdetails od ON o.orderid = od.orderid
      WHERE o.customerid = $1
      GROUP BY o.orderid
      ORDER BY o.orderdate DESC
    `;
    const result = await db.query(query, [customerId]);
    return result.rows;
  },

  // Thống kê khách hàng
  getStatistics: async (customerId) => {
    const query = `
      SELECT 
        COUNT(o.orderid) as total_orders,
        COALESCE(SUM(o.totalamount), 0) as total_spent,
        COALESCE(AVG(o.totalamount), 0) as avg_order_value,
        MAX(o.orderdate) as last_order_date
      FROM orders o
      WHERE o.customerid = $1
    `;
    const result = await db.query(query, [customerId]);
    return result.rows[0];
  }
};

module.exports = Customer;