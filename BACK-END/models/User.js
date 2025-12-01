// src/models/userModel.js
const db = require('../config/database');
const bcrypt = require('bcrypt');

class UserModel {
  // Lấy tất cả users
  static async getAll() {
    const query = `
      SELECT u.userid, u.username, u.phone, u.email, u.roleid, u.avata,
             r.rolename
      FROM users u
      LEFT JOIN roles r ON u.roleid = r.roleid
      ORDER BY u.userid DESC
    `;
    const result = await db.query(query);
    return result.rows;
  }

  // Lấy user theo ID
  static async getById(userId) {
    const query = `
      SELECT u.userid, u.username, u.phone, u.email, u.roleid, u.avata,
             r.rolename
      FROM users u
      LEFT JOIN roles r ON u.roleid = r.roleid
      WHERE u.userid = $1
    `;
    const result = await db.query(query, [userId]);
    return result.rows[0];
  }

  // Tìm user theo username
  static async findByUsername(username) {
    const query = 'SELECT * FROM users WHERE username = $1';
    const result = await db.query(query, [username]);
    return result.rows[0];
  }

  // Tìm user theo email
  static async findByEmail(email) {
    const query = 'SELECT * FROM users WHERE email = $1';
    const result = await db.query(query, [email]);
    return result.rows[0];
  }

  // Tạo user mới
  static async create(userData) {
    const { username, password, phone, email, roleId, avata } = userData;

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const query = `
      INSERT INTO users (username, password, phone, email, roleid, avata)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING userid, username, phone, email, roleid, avata
    `;

    const values = [username, hashedPassword, phone, email, roleId || 2, avata || null];
    const result = await db.query(query, values);
    return result.rows[0];
  }

  // Cập nhật user
  static async update(userId, userData) {
    const { username, phone, email, roleId, avata } = userData;

    const query = `
      UPDATE users 
      SET username = COALESCE($1, users.username),
          phone = COALESCE($2, users.phone),
          email = COALESCE($3, users.email),
          roleid = COALESCE($4, users.roleid),
          avata = COALESCE($5, users.avata)
      WHERE userid = $6
      RETURNING userid, username, phone, email, roleid, avata
    `;

    const values = [username, phone, email, roleId, avata, userId];
    const result = await db.query(query, values);
    return result.rows[0];
  }

  // Đổi mật khẩu
  static async changePassword(userId, newPassword) {
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    const query = `
      UPDATE users 
      SET password = $1
      WHERE userid = $2
      RETURNING userid
    `;

    const result = await db.query(query, [hashedPassword, userId]);
    return result.rows[0];
  }

  // Xóa user với cascade delete
  static async delete(userId) {
    // Bắt đầu transaction để đảm bảo tính toàn vẹn dữ liệu
    const client = await db.connect();

    try {
      await client.query('BEGIN');

      // 1. Xóa các bản ghi liên quan trong bảng employees (nếu có)
      await client.query('DELETE FROM employees WHERE userid = $1', [userId]);

      // 2. Xóa các bản ghi liên quan trong bảng customers (nếu có)
      await client.query('DELETE FROM customers WHERE userid = $1', [userId]);

      // 3. Cuối cùng xóa user
      const query = 'DELETE FROM users WHERE userid = $1 RETURNING userid';
      const result = await client.query(query, [userId]);

      await client.query('COMMIT');
      return result.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  // Xác thực password
  static async verifyPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  // Kiểm tra username đã tồn tại
  static async isUsernameExist(username) {
    const user = await this.findByUsername(username);
    return !!user;
  }

  // Kiểm tra email đã tồn tại
  static async isEmailExist(email) {
    const user = await this.findByEmail(email);
    return !!user;
  }

  // ========== CHỨC NĂNG PHÂN QUYỀN MỚI ==========

  // Kiểm tra role có tồn tại
  static async isRoleExist(roleId) {
    const query = 'SELECT roleid FROM roles WHERE roleid = $1';
    const result = await db.query(query, [roleId]);
    return !!result.rows[0];
  }

  // Cấp quyền cho user
  static async assignRole(userId, roleId) {
    const query = `
      UPDATE users 
      SET roleid = $1
      WHERE userid = $2
      RETURNING userid, username, phone, email, roleid, avata
    `;
    const result = await db.query(query, [roleId, userId]);
    return result.rows[0];
  }

  // Lấy danh sách users theo role
  static async getUsersByRole(roleId) {
    const query = `
      SELECT u.userid, u.username, u.phone, u.email, u.roleid, u.avata,
             r.rolename
      FROM users u
      LEFT JOIN roles r ON u.roleid = r.roleid
      WHERE u.roleid = $1
      ORDER BY u.userid DESC
    `;
    const result = await db.query(query, [roleId]);
    return result.rows;
  }

  // Lấy tất cả roles
  static async getAllRoles() {
    const query = `
      SELECT roleid, rolename
      FROM roles
      ORDER BY roleid ASC
    `;
    const result = await db.query(query);
    return result.rows;
  }

  // Lấy permissions của một user (qua role)
  // Lưu ý: Bảng permissions và role_permissions chưa tồn tại trong database
  static async getUserPermissions(userId) {
    try {
      const query = `
        SELECT DISTINCT p.permissionid, p.permissionname, p.description
        FROM users u
        JOIN roles r ON u.roleid = r.roleid
        JOIN role_permissions rp ON r.roleid = rp.roleid
        JOIN permissions p ON rp.permissionid = p.permissionid
        WHERE u.userid = $1
        ORDER BY p.permissionname
      `;
      const result = await db.query(query, [userId]);
      return result.rows;
    } catch (error) {
      // Nếu bảng chưa tồn tại, return empty array
      return [];
    }
  }

  // Kiểm tra user có quyền cụ thể không
  // Lưu ý: Bảng permissions và role_permissions chưa tồn tại trong database
  static async checkUserPermission(userId, permissionName) {
    try {
      const query = `
        SELECT COUNT(*) as count
        FROM users u
        JOIN roles r ON u.roleid = r.roleid
        JOIN role_permissions rp ON r.roleid = rp.roleid
        JOIN permissions p ON rp.permissionid = p.permissionid
        WHERE u.userid = $1 AND p.permissionname = $2
      `;
      const result = await db.query(query, [userId, permissionName]);
      return parseInt(result.rows[0].count) > 0;
    } catch (error) {
      // Nếu bảng chưa tồn tại, return false
      return false;
    }
  }

  // Cập nhật nhiều users cùng lúc (Bulk update)
  static async bulkAssignRole(userIds, roleId) {
    const query = `
      UPDATE users 
      SET roleid = $1
      WHERE userid = ANY($2)
      RETURNING userid, username, email, roleid
    `;
    const result = await db.query(query, [roleId, userIds]);
    return result.rows;
  }

  // Lấy role details với số lượng users
  static async getRoleWithUserCount(roleId) {
    const query = `
      SELECT r.roleid, r.rolename,
             COUNT(u.userid) as user_count
      FROM roles r
      LEFT JOIN users u ON r.roleid = u.roleid
      WHERE r.roleid = $1
      GROUP BY r.roleid, r.rolename
    `;
    const result = await db.query(query, [roleId]);
    return result.rows[0];
  }

  // Lấy tất cả roles với số lượng users
  static async getAllRolesWithUserCount() {
    const query = `
      SELECT r.roleid, r.rolename,
             COUNT(u.userid) as user_count
      FROM roles r
      LEFT JOIN users u ON r.roleid = u.roleid
      GROUP BY r.roleid, r.rolename
      ORDER BY r.roleid ASC
    `;
    const result = await db.query(query);
    return result.rows;
  }

  // Lấy lịch sử thay đổi role của user (nếu có bảng audit log)
  static async getUserRoleHistory(userId) {
    // Giả sử bạn có bảng user_role_history để lưu lịch sử
    const query = `
      SELECT urh.id, urh.userid, urh.old_roleid, urh.new_roleid,
             ur1.rolename as old_rolename, ur2.rolename as new_rolename,
             urh.changed_by, urh.changed_at
      FROM user_role_history urh
      LEFT JOIN roles ur1 ON urh.old_roleid = ur1.roleid
      LEFT JOIN roles ur2 ON urh.new_roleid = ur2.roleid
      WHERE urh.userid = $1
      ORDER BY urh.changed_at DESC
    `;
    try {
      const result = await db.query(query, [userId]);
      return result.rows;
    } catch (error) {
      // Nếu bảng chưa tồn tại, return empty array
      return [];
    }
  }
}

module.exports = UserModel;