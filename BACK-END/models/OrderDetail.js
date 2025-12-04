// models/OrderDetail.js
const db = require('../config/database');

class OrderDetail {
  // Tạo chi tiết đơn hàng mới
  static async create(orderDetailData) {
    const { orderid, productid, quantity, unitprice } = orderDetailData;

    const query = `
      INSERT INTO orderdetails (orderid, productid, quantity, unitprice)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;

    const values = [orderid, productid, quantity, unitprice];
    const result = await db.query(query, values);
    return result.rows[0];
  }

  // Tạo nhiều chi tiết đơn hàng cùng lúc
  static async createMultiple(orderDetails) {
    const client = await db.pool.connect();

    try {
      await client.query('BEGIN');

      const createdDetails = [];
      for (const detail of orderDetails) {
        const query = `
          INSERT INTO orderdetails (orderid, productid, quantity, unitprice)
          VALUES ($1, $2, $3, $4)
          RETURNING *
        `;
        const values = [detail.orderid, detail.productid, detail.quantity, detail.unitprice];
        const result = await client.query(query, values);
        createdDetails.push(result.rows[0]);
      }

      await client.query('COMMIT');
      return createdDetails;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  // Lấy tất cả chi tiết đơn hàng theo orderid
  static async findByOrderId(orderid) {
    const query = `
      SELECT 
        od.*,
        p.name as product_name,
        p.unit as product_unit,
        p.price as product_price,
        (od.quantity * od.unitprice) as total_price
      FROM orderdetails od
      LEFT JOIN products p ON od.productid = p.productid
      WHERE od.orderid = $1 AND od.is_deleted = FALSE
      ORDER BY od.orderdetailid ASC
    `;

    const result = await db.query(query, [orderid]);
    return result.rows;
  }

  // Lấy chi tiết đơn hàng theo orderdetailid
  static async findById(orderdetailid) {
    const query = `
      SELECT 
        od.*,
        p.name as product_name,
        p.unit as product_unit,
        p.price as product_price,
        (od.quantity * od.unitprice) as total_price
      FROM orderdetails od
      LEFT JOIN products p ON od.productid = p.productid
      WHERE od.orderdetailid = $1 AND od.is_deleted = FALSE
    `;

    const result = await db.query(query, [orderdetailid]);
    return result.rows[0];
  }

  // Lấy tất cả chi tiết đơn hàng
  static async findAll() {
    const query = `
      SELECT 
        od.*,
        p.name as product_name,
        o.orderdate,
        o.status as order_status,
        (od.quantity * od.unitprice) as total_price
      FROM orderdetails od
      LEFT JOIN products p ON od.productid = p.productid
      LEFT JOIN orders o ON od.orderid = o.orderid
      WHERE od.is_deleted = FALSE
      ORDER BY od.orderdetailid DESC
    `;

    const result = await db.query(query);
    return result.rows;
  }

  // Cập nhật chi tiết đơn hàng
  static async update(orderdetailid, updateData) {
    const { quantity, unitprice } = updateData;

    const query = `
      UPDATE orderdetails
      SET 
        quantity = COALESCE($1, quantity),
        unitprice = COALESCE($2, unitprice)
      WHERE orderdetailid = $3
      RETURNING *
    `;

    const values = [quantity, unitprice, orderdetailid];
    const result = await db.query(query, values);
    return result.rows[0];
  }

  // Xóa chi tiết đơn hàng (soft delete)
  static async delete(orderdetailid) {
    const query = 'UPDATE orderdetails SET is_deleted = TRUE WHERE orderdetailid = $1 RETURNING *';
    const result = await db.query(query, [orderdetailid]);
    return result.rows[0];
  }

  // Xóa tất cả chi tiết của một đơn hàng (soft delete)
  static async deleteByOrderId(orderid) {
    const query = 'UPDATE orderdetails SET is_deleted = TRUE WHERE orderid = $1 RETURNING *';
    const result = await db.query(query, [orderid]);
    return result.rows;
  }

  // Tính tổng giá trị đơn hàng
  static async calculateOrderTotal(orderid) {
    const query = `
      SELECT 
        SUM(quantity * unitprice) as total_amount,
        COUNT(*) as total_items
      FROM orderdetails
      WHERE orderid = $1 AND is_deleted = FALSE
    `;

    const result = await db.query(query, [orderid]);
    return result.rows[0];
  }

  // Kiểm tra sản phẩm có trong đơn hàng không
  static async checkProductInOrder(orderid, productid) {
    const query = `
      SELECT * FROM orderdetails
      WHERE orderid = $1 AND productid = $2 AND is_deleted = FALSE
    `;

    const result = await db.query(query, [orderid, productid]);
    return result.rows[0];
  }

  // Lấy sản phẩm bán chạy nhất
  static async getTopSellingProducts(limit = 10) {
    const query = `
      SELECT 
        p.productid,
        p.name,
        p.unit,
        SUM(od.quantity) as total_quantity_sold,
        COUNT(DISTINCT od.orderid) as total_orders,
        SUM(od.quantity * od.unitprice) as total_revenue
      FROM orderdetails od
      JOIN products p ON od.productid = p.productid
      WHERE od.is_deleted = FALSE
      GROUP BY p.productid, p.name, p.unit
      ORDER BY total_quantity_sold DESC
      LIMIT $1
    `;

    const result = await db.query(query, [limit]);
    return result.rows;
  }
}

module.exports = OrderDetail;