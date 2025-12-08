const db = require('../config/database');

class Payment {
    // Tạo payment mới
    static async create(paymentData) {
        const { orderid, method, amount, paymentdate } = paymentData;

        const query = `
      INSERT INTO payment (orderid, method, amount, paymentdate)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;

        const values = [orderid, method, amount, paymentdate || new Date()];

        try {
            const result = await db.query(query, values);
            return result.rows[0];
        } catch (error) {
            throw error;
        }
    }

    // Lấy tất cả payments
    static async getAll() {
        const query = `
      SELECT 
        p.*,
        o.totalamount as order_total,
        o.status as order_status,
        c.fullname as customer_name,
        u.phone as customer_phone,
        u.avata as customer_avata
      FROM payment p
      LEFT JOIN orders o ON p.orderid = o.orderid
      LEFT JOIN customers c ON o.customerid = c.customerid
      LEFT JOIN users u ON c.userid = u.userid
      WHERE p.is_deleted = FALSE
      ORDER BY p.paymentdate DESC
    `;

        try {
            const result = await db.query(query);
            return result.rows;
        } catch (error) {
            throw error;
        }
    }

    // Lấy payment theo ID
    static async getById(paymentId) {
        const query = `
      SELECT 
        p.*,
        o.totalamount as order_total,
        o.status as order_status,
        o.orderdate,
        c.customerid,
        c.fullname as customer_name,
        u.phone as customer_phone,
        u.avata as customer_avata
      FROM payment p
      LEFT JOIN orders o ON p.orderid = o.orderid
      LEFT JOIN customers c ON o.customerid = c.customerid
      LEFT JOIN users u ON c.userid = u.userid
      WHERE p.paymentid = $1 AND p.is_deleted = FALSE
    `;

        try {
            const result = await db.query(query, [paymentId]);
            return result.rows[0];
        } catch (error) {
            throw error;
        }
    }

    // Lấy payments theo OrderID
    static async getByOrderId(orderId) {
        const query = `
      SELECT * FROM payment
      WHERE orderid = $1 AND is_deleted = FALSE
      ORDER BY paymentdate DESC
    `;

        try {
            const result = await db.query(query, [orderId]);
            return result.rows;
        } catch (error) {
            throw error;
        }
    }

    // Lấy payments theo phương thức thanh toán
    static async getByMethod(method) {
        const query = `
      SELECT 
        p.*,
        o.totalamount as order_total,
        c.fullname as customer_name,
        u.phone as customer_phone,
        u.avata as customer_avata
      FROM payment p
      LEFT JOIN orders o ON p.orderid = o.orderid
      LEFT JOIN customers c ON o.customerid = c.customerid
      LEFT JOIN users u ON c.userid = u.userid
      WHERE LOWER(p.method) = LOWER($1) AND p.is_deleted = FALSE
      ORDER BY p.paymentdate DESC
    `;

        try {
            const result = await db.query(query, [method]);
            return result.rows;
        } catch (error) {
            throw error;
        }
    }

    // Cập nhật payment
    static async update(paymentId, paymentData) {
        const { method, amount, paymentdate } = paymentData;

        const query = `
      UPDATE payment
      SET 
        method = COALESCE($1, method),
        amount = COALESCE($2, amount),
        paymentdate = COALESCE($3, paymentdate)
      WHERE paymentid = $4
      RETURNING *
    `;

        const values = [method, amount, paymentdate, paymentId];

        try {
            const result = await db.query(query, values);
            return result.rows[0];
        } catch (error) {
            throw error;
        }
    }

    // Xóa payment (soft delete)
    static async delete(paymentId) {
        const query = `UPDATE payment SET is_deleted = TRUE WHERE paymentid = $1 RETURNING *`;

        try {
            const result = await db.query(query, [paymentId]);
            return result.rows[0];
        } catch (error) {
            throw error;
        }
    }

    // Thống kê doanh thu theo phương thức thanh toán
    static async getRevenueByMethod() {
        const query = `
      SELECT 
        method,
        COUNT(*) as total_transactions,
        SUM(amount) as total_amount,
        AVG(amount) as average_amount
      FROM payment
      WHERE is_deleted = FALSE
      GROUP BY method
      ORDER BY total_amount DESC
    `;

        try {
            const result = await db.query(query);
            return result.rows;
        } catch (error) {
            throw error;
        }
    }

    // Thống kê doanh thu theo thời gian
    static async getRevenueByDate(startDate, endDate) {
        const query = `
      SELECT 
        DATE(paymentdate) as payment_date,
        COUNT(*) as total_transactions,
        SUM(amount) as total_amount
      FROM payment
      WHERE paymentdate BETWEEN $1 AND $2 AND is_deleted = FALSE
      GROUP BY DATE(paymentdate)
      ORDER BY payment_date DESC
    `;

        try {
            const result = await db.query(query, [startDate, endDate]);
            return result.rows;
        } catch (error) {
            throw error;
        }
    }

    // Tổng doanh thu
    static async getTotalRevenue() {
        const query = `
      SELECT 
        COUNT(*) as total_payments,
        SUM(amount) as total_revenue,
        AVG(amount) as average_payment
      FROM payment
      WHERE is_deleted = FALSE
    `;

        try {
            const result = await db.query(query);
            return result.rows[0];
        } catch (error) {
            throw error;
        }
    }
}

module.exports = Payment;
