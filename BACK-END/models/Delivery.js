// models/Delivery.js
const db = require('../config/database');

class Delivery {
  // Lấy tất cả deliveries
  static async getAll() {
    try {
      const query = `
        SELECT 
          d.*,
          o.totalamount as orderamount,
          o.orderdate,
          e.fullname as employeename,
          e.phone as employeephone
        FROM delivery d
        LEFT JOIN orders o ON d.orderid = o.orderid
        LEFT JOIN employees e ON d.employeeid = e.employeeid
        ORDER BY d.deliverydate DESC
      `;
      const result = await db.query(query);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Lấy delivery theo ID
  static async getById(id) {
    try {
      const query = `
        SELECT 
          d.*,
          o.totalamount as orderamount,
          o.orderdate,
          o.status as orderstatus,
          e.fullname as employeename,
          e.phone as employeephone,
          e.email as employeeemail
        FROM delivery d
        LEFT JOIN orders o ON d.orderid = o.orderid
        LEFT JOIN employees e ON d.employeeid = e.employeeid
        WHERE d.deliveryid = $1
      `;
      const result = await db.query(query, [id]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Lấy deliveries theo OrderID
  static async getByOrderId(orderId) {
    try {
      const query = `
        SELECT 
          d.*,
          e.fullname as employeename,
          e.phone as employeephone
        FROM delivery d
        LEFT JOIN employees e ON d.employeeid = e.employeeid
        WHERE d.orderid = $1
        ORDER BY d.deliverydate DESC
      `;
      const result = await db.query(query, [orderId]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Lấy deliveries theo EmployeeID
  static async getByEmployeeId(employeeId) {
    try {
      const query = `
        SELECT 
          d.*,
          o.totalamount as orderamount,
          o.orderdate
        FROM delivery d
        LEFT JOIN orders o ON d.orderid = o.orderid
        WHERE d.employeeid = $1
        ORDER BY d.deliverydate DESC
      `;
      const result = await db.query(query, [employeeId]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Lấy deliveries theo trạng thái
  static async getByStatus(status) {
    try {
      const query = `
        SELECT 
          d.*,
          o.totalamount as orderamount,
          o.orderdate,
          e.fullname as employeename
        FROM delivery d
        LEFT JOIN orders o ON d.orderid = o.orderid
        LEFT JOIN employees e ON d.employeeid = e.employeeid
        WHERE d.deliverystatus = $1
        ORDER BY d.deliverydate DESC
      `;
      const result = await db.query(query, [status]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Tạo delivery mới
  static async create(deliveryData) {
    try {
      const query = `
        INSERT INTO delivery (orderid, employeeid, deliverydate, deliverystatus, notes)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
      `;
      const values = [
        deliveryData.orderid,
        deliveryData.employeeid,
        deliveryData.deliverydate || new Date(),
        deliveryData.deliverystatus || 'Pending',
        deliveryData.notes || null
      ];
      const result = await db.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Cập nhật delivery
  static async update(id, deliveryData) {
    try {
      const query = `
        UPDATE delivery
        SET 
          orderid = COALESCE($1, orderid),
          employeeid = COALESCE($2, employeeid),
          deliverydate = COALESCE($3, deliverydate),
          deliverystatus = COALESCE($4, deliverystatus),
          notes = COALESCE($5, notes)
        WHERE deliveryid = $6
        RETURNING *
      `;
      const values = [
        deliveryData.orderid,
        deliveryData.employeeid,
        deliveryData.deliverydate,
        deliveryData.deliverystatus,
        deliveryData.notes,
        id
      ];
      const result = await db.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Cập nhật trạng thái delivery
  static async updateStatus(id, status) {
    try {
      const query = `
        UPDATE delivery
        SET deliverystatus = $1
        WHERE deliveryid = $2
        RETURNING *
      `;
      const result = await db.query(query, [status, id]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Xóa delivery
  static async delete(id) {
    try {
      const query = 'DELETE FROM delivery WHERE deliveryid = $1 RETURNING *';
      const result = await db.query(query, [id]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Thống kê deliveries theo trạng thái
  static async getStatsByStatus() {
    try {
      const query = `
        SELECT 
          deliverystatus,
          COUNT(*) as count
        FROM delivery
        GROUP BY deliverystatus
        ORDER BY count DESC
      `;
      const result = await db.query(query);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Lấy deliveries trong khoảng thời gian
  static async getByDateRange(startDate, endDate) {
    try {
      const query = `
        SELECT 
          d.*,
          o.totalamount as orderamount,
          e.fullname as employeename
        FROM delivery d
        LEFT JOIN orders o ON d.orderid = o.orderid
        LEFT JOIN employees e ON d.employeeid = e.employeeid
        WHERE d.deliverydate BETWEEN $1 AND $2
        ORDER BY d.deliverydate DESC
      `;
      const result = await db.query(query, [startDate, endDate]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Delivery;