const db = require('../config/database');

class Warehouse {
    // Lấy tất cả kho
    static async getAll() {
        try {
            const result = await db.query(
                `SELECT w.*, e.fullname as employee_name 
         FROM warehouse w
         LEFT JOIN employees e ON w.employeeid = e.employeeid
         WHERE w.is_deleted = FALSE 
         ORDER BY w.warehouseid DESC`
            );
            return result.rows;
        } catch (error) {
            throw error;
        }
    }

    // Lấy kho theo ID
    static async getById(id) {
        try {
            const result = await db.query(
                `SELECT w.*, e.fullname as employee_name, e.email as employee_email
         FROM warehouse w
         LEFT JOIN employees e ON w.employeeid = e.employeeid
         WHERE w.warehouseid = $1 AND w.is_deleted = FALSE`,
                [id]
            );
            return result.rows[0];
        } catch (error) {
            throw error;
        }
    }

    // Tạo kho mới
    static async create(warehouseData) {
        const { name, address, employeeid } = warehouseData;

        try {
            const result = await db.query(
                `INSERT INTO warehouse (name, address, employeeid) 
         VALUES ($1, $2, $3) 
         RETURNING *`,
                [name, address, employeeid]
            );
            return result.rows[0];
        } catch (error) {
            throw error;
        }
    }

    // Cập nhật kho
    static async update(id, warehouseData) {
        const { name, address, employeeid } = warehouseData;

        try {
            const result = await db.query(
                `UPDATE warehouse 
         SET name = $1, address = $2, employeeid = $3
         WHERE warehouseid = $4 
         RETURNING *`,
                [name, address, employeeid, id]
            );
            return result.rows[0];
        } catch (error) {
            throw error;
        }
    }

    // Xóa kho (soft delete)
    static async delete(id) {
        try {
            const result = await db.query(
                'UPDATE warehouse SET is_deleted = TRUE WHERE warehouseid = $1 RETURNING *',
                [id]
            );
            return result.rows[0];
        } catch (error) {
            throw error;
        }
    }

    // Lấy kho theo nhân viên quản lý
    static async getByEmployee(employeeid) {
        try {
            const result = await db.query(
                `SELECT * FROM warehouse 
         WHERE employeeid = $1 AND is_deleted = FALSE
         ORDER BY warehouseid DESC`,
                [employeeid]
            );
            return result.rows;
        } catch (error) {
            throw error;
        }
    }

    // Kiểm tra tên kho đã tồn tại
    static async checkNameExists(name, excludeId = null) {
        try {
            let query = 'SELECT * FROM warehouse WHERE LOWER(name) = LOWER($1) AND is_deleted = FALSE';
            const params = [name];

            if (excludeId) {
                query += ' AND warehouseid != $2';
                params.push(excludeId);
            }

            const result = await db.query(query, params);
            return result.rows.length > 0;
        } catch (error) {
            throw error;
        }
    }

    // Tìm kiếm kho theo tên hoặc địa chỉ
    static async search(keyword) {
        try {
            const result = await db.query(
                `SELECT w.*, e.fullname as employee_name 
         FROM warehouse w
         LEFT JOIN employees e ON w.employeeid = e.employeeid
         WHERE (LOWER(w.name) LIKE LOWER($1) OR LOWER(w.address) LIKE LOWER($1))
         AND w.is_deleted = FALSE
         ORDER BY w.warehouseid DESC`,
                [`%${keyword}%`]
            );
            return result.rows;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = Warehouse;
