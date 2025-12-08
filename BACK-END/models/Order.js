// models/Order.js
const db = require('../config/database');

class Order {
  // Tạo đơn hàng mới
  static async create(orderData) {
    const { customerid, orderdate, totalamount, status } = orderData;

    const query = `
      INSERT INTO orders (customerid, orderdate, totalamount, status)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;

    const values = [customerid, orderdate || new Date(), totalamount, status || 'Pending'];
    const result = await db.query(query, values);
    return result.rows[0];
  }

  // Lấy tất cả đơn hàng với thông tin khách hàng
  static async findAll(limit = 100, offset = 0) {
    const query = `
      SELECT 
        o.orderid,
        o.customerid,
        o.orderdate,
        o.totalamount,
        o.status,
        c.fullname as customer_name,
        c.address as customer_address,
        c.city as customer_city,
        u.phone as customer_phone,
        u.email as customer_email,
        u.username as customer_username,
        COUNT(od.orderdetailid) as total_items,
        json_agg(
          json_build_object(
            'orderdetailid', od.orderdetailid,
            'productid', od.productid,
            'product_name', p.name,
            'quantity', od.quantity,
            'unitprice', od.unitprice,
            'subtotal', od.quantity * od.unitprice
          )
        ) FILTER (WHERE od.orderdetailid IS NOT NULL) as order_details
      FROM orders o
      LEFT JOIN customers c ON o.customerid = c.customerid
      LEFT JOIN users u ON c.userid = u.userid
      LEFT JOIN orderdetails od ON o.orderid = od.orderid
      LEFT JOIN products p ON od.productid = p.productid
      WHERE o.is_deleted = FALSE
      GROUP BY o.orderid, c.fullname, c.address, c.city, u.phone, u.email, u.username
      ORDER BY o.orderdate DESC
      LIMIT $1 OFFSET $2
    `;

    const result = await db.query(query, [limit, offset]);
    return result.rows;
  }

  // Lấy đơn hàng theo ID với đầy đủ thông tin
  static async findById(orderId) {
    const query = `
      SELECT 
        o.*,
        c.fullname as customer_name,
        c.address as customer_address,
        c.city as customer_city,
        u.phone as customer_phone,
        u.email as customer_email,
        u.username as customer_username,
        json_agg(
          json_build_object(
            'orderdetailid', od.orderdetailid,
            'productid', od.productid,
            'product_name', p.name,
            'quantity', od.quantity,
            'unitprice', od.unitprice,
            'subtotal', od.quantity * od.unitprice
          )
        ) FILTER (WHERE od.orderdetailid IS NOT NULL) as order_details
      FROM orders o
      LEFT JOIN customers c ON o.customerid = c.customerid
      LEFT JOIN users u ON c.userid = u.userid
      LEFT JOIN orderdetails od ON o.orderid = od.orderid
      LEFT JOIN products p ON od.productid = p.productid
      WHERE o.orderid = $1 AND o.is_deleted = FALSE
      GROUP BY o.orderid, c.fullname, c.address, c.city, u.phone, u.email, u.username
    `;

    const result = await db.query(query, [orderId]);
    return result.rows[0];
  }

  // Lấy đơn hàng theo khách hàng
  static async findByCustomer(customerId) {
    const query = `
      SELECT 
        o.*,
        COUNT(od.orderdetailid) as total_items
      FROM orders o
      LEFT JOIN orderdetails od ON o.orderid = od.orderid
      WHERE o.customerid = $1 AND o.is_deleted = FALSE
      GROUP BY o.orderid
      ORDER BY o.orderdate DESC
    `;

    const result = await db.query(query, [customerId]);
    return result.rows;
  }

  // Cập nhật đơn hàng
  static async update(orderId, updateData) {
    const fields = [];
    const values = [];
    let paramCount = 1;

    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined) {
        fields.push(`${key} = $${paramCount}`);
        values.push(updateData[key]);
        paramCount++;
      }
    });

    if (fields.length === 0) {
      throw new Error('Không có dữ liệu để cập nhật');
    }

    values.push(orderId);
    const query = `
      UPDATE orders 
      SET ${fields.join(', ')}
      WHERE orderid = $${paramCount}
      RETURNING *
    `;

    const result = await db.query(query, values);
    return result.rows[0];
  }

  // Cập nhật trạng thái đơn hàng
  static async updateStatus(orderId, status) {
    const query = `
      UPDATE orders 
      SET status = $1
      WHERE orderid = $2
      RETURNING *
    `;

    const result = await db.query(query, [status, orderId]);
    return result.rows[0];
  }

  // Xóa đơn hàng (soft delete)
  static async delete(orderId) {
    const query = 'UPDATE orders SET is_deleted = TRUE WHERE orderid = $1 RETURNING *';
    const result = await db.query(query, [orderId]);
    return result.rows[0];
  }

  // Thống kê đơn hàng theo trạng thái
  static async getStatsByStatus() {
    const query = `
      SELECT 
        status,
        COUNT(*) as count,
        SUM(totalamount) as total_revenue
      FROM orders
      WHERE is_deleted = FALSE
      GROUP BY status
      ORDER BY count DESC
    `;

    const result = await db.query(query);
    return result.rows;
  }

  // Thống kê doanh thu theo tháng
  static async getRevenueByMonth(year) {
    const query = `
      SELECT 
        EXTRACT(MONTH FROM orderdate) as month,
        COUNT(*) as total_orders,
        SUM(totalamount) as total_revenue
      FROM orders
      WHERE EXTRACT(YEAR FROM orderdate) = $1
        AND status = 'Completed'
        AND is_deleted = FALSE
      GROUP BY EXTRACT(MONTH FROM orderdate)
      ORDER BY month
    `;

    const result = await db.query(query, [year]);
    return result.rows;
  }

  // Tìm kiếm đơn hàng
  static async search(searchTerm, status = null) {
    let query = `
      SELECT 
        o.*,
        c.fullname as customer_name,
        u.phone as customer_phone
      FROM orders o
      LEFT JOIN customers c ON o.customerid = c.customerid
      LEFT JOIN users u ON c.userid = u.userid
      WHERE (
        c.fullname ILIKE $1 OR 
        u.phone ILIKE $1 OR
        CAST(o.orderid AS TEXT) ILIKE $1
      ) AND o.is_deleted = FALSE
    `;

    const values = [`%${searchTerm}%`];

    if (status) {
      query += ` AND o.status = $2`;
      values.push(status);
    }

    query += ` ORDER BY o.orderdate DESC`;

    const result = await db.query(query, values);
    return result.rows;
  }
}

module.exports = Order;