// models/roleModel.js
const db = require('../config/database');

class Role {
  // Lấy tất cả roles
  static async getAll() {
    try {
      const result = await db.query(
        'SELECT * FROM roles ORDER BY roleid ASC'
      );
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Lấy role theo ID
  static async getById(roleId) {
    try {
      const result = await db.query(
        'SELECT * FROM roles WHERE roleid = $1',
        [roleId]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Lấy role theo tên
  static async getByName(roleName) {
    try {
      const result = await db.query(
        'SELECT * FROM roles WHERE LOWER(rolename) = LOWER($1)',
        [roleName]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Tạo role mới
  static async create(roleData) {
    try {
      const { rolename } = roleData;
      
      const result = await db.query(
        'INSERT INTO roles (rolename) VALUES ($1) RETURNING *',
        [rolename]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Cập nhật role
  static async update(roleId, roleData) {
    try {
      const { rolename } = roleData;
      
      const result = await db.query(
        'UPDATE roles SET rolename = $1 WHERE roleid = $2 RETURNING *',
        [rolename, roleId]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Xóa role
  static async delete(roleId) {
    try {
      // Kiểm tra xem có user nào đang sử dụng role này không
      const userCheck = await db.query(
        'SELECT COUNT(*) as count FROM users WHERE roleid = $1',
        [roleId]
      );
      
      if (parseInt(userCheck.rows[0].count) > 0) {
        throw new Error('Không thể xóa role này vì đang có người dùng sử dụng');
      }

      const result = await db.query(
        'DELETE FROM roles WHERE roleid = $1 RETURNING *',
        [roleId]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Đếm số lượng user theo role
  static async countUsersByRole(roleId) {
    try {
      const result = await db.query(
        'SELECT COUNT(*) as user_count FROM users WHERE roleid = $1',
        [roleId]
      );
      return parseInt(result.rows[0].user_count);
    } catch (error) {
      throw error;
    }
  }

  // Lấy tất cả users theo role
  static async getUsersByRole(roleId) {
    try {
      const result = await db.query(
        `SELECT u.userid, u.username, u.email, u.phone 
         FROM users u 
         WHERE u.roleid = $1 
         ORDER BY u.username ASC`,
        [roleId]
      );
      return result.rows;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Role;