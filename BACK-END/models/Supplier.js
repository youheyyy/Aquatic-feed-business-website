const db = require('../config/database');

class Supplier {
  // Lấy tất cả nhà cung cấp
  static async getAll() {
    try {
      const result = await db.query(
        'SELECT * FROM suppliers WHERE is_deleted = FALSE ORDER BY supplierid DESC'
      );
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Lấy nhà cung cấp theo ID
  static async getById(id) {
    try {
      const result = await db.query(
        'SELECT * FROM suppliers WHERE supplierid = $1 AND is_deleted = FALSE',
        [id]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Tạo nhà cung cấp mới
  static async create(supplierData) {
    const { name, contactname, phone, email, address, contractdate, icon } = supplierData;

    try {
      const result = await db.query(
        `INSERT INTO suppliers (name, contactname, phone, email, address, contractdate, icon) 
         VALUES ($1, $2, $3, $4, $5, $6, $7) 
         RETURNING *`,
        [name, contactname, phone, email, address, contractdate, icon]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Cập nhật nhà cung cấp
  static async update(id, supplierData) {
    const { name, contactname, phone, email, address, contractdate, icon } = supplierData;

    try {
      const result = await db.query(
        `UPDATE suppliers 
         SET name = $1, contactname = $2, phone = $3, email = $4, 
             address = $5, contractdate = $6, icon = $7
         WHERE supplierid = $8 
         RETURNING *`,
        [name, contactname, phone, email, address, contractdate, icon, id]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Xóa nhà cung cấp (soft delete)
  static async delete(id) {
    try {
      const result = await db.query(
        'UPDATE suppliers SET is_deleted = TRUE WHERE supplierid = $1 RETURNING *',
        [id]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Tìm kiếm nhà cung cấp theo tên
  static async search(keyword) {
    try {
      const result = await db.query(
        `SELECT * FROM suppliers 
         WHERE LOWER(name) LIKE LOWER($1) 
         OR LOWER(contactname) LIKE LOWER($1)
         AND is_deleted = FALSE
         ORDER BY supplierid DESC`,
        [`%${keyword}%`]
      );
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Kiểm tra email đã tồn tại
  static async checkEmailExists(email, excludeId = null) {
    try {
      let query = 'SELECT * FROM suppliers WHERE LOWER(email) = LOWER($1) AND is_deleted = FALSE';
      const params = [email];

      if (excludeId) {
        query += ' AND supplierid != $2';
        params.push(excludeId);
      }

      const result = await db.query(query, params);
      return result.rows.length > 0;
    } catch (error) {
      throw error;
    }
  }

  // Kiểm tra số điện thoại đã tồn tại
  static async checkPhoneExists(phone, excludeId = null) {
    try {
      let query = 'SELECT * FROM suppliers WHERE phone = $1 AND is_deleted = FALSE';
      const params = [phone];

      if (excludeId) {
        query += ' AND supplierid != $2';
        params.push(excludeId);
      }

      const result = await db.query(query, params);
      return result.rows.length > 0;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Supplier;