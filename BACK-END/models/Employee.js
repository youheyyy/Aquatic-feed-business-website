// models/Employee.js
const db = require('../config/database');

class Employee {
  static async getAll() {
    try {
      const result = await db.query(`
        SELECT e.*, u.username, u.email, u.phone, u.avata, r.rolename 
        FROM employees e
        LEFT JOIN users u ON e.userid = u.userid
        LEFT JOIN roles r ON u.roleid = r.roleid
        ORDER BY e.employeeid DESC
      `);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }


  // Lấy nhân viên theo ID
  static async getById(employeeid) {
    try {
      const result = await db.query(`
        SELECT e.*, u.username, u.email, u.phone, u.avata, r.rolename 
        FROM employees e
        LEFT JOIN users u ON e.userid = u.userid
        LEFT JOIN roles r ON u.roleid = r.roleid
        WHERE e.employeeid = $1
      `, [employeeid]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Lấy nhân viên theo UserID
  static async getByUserId(userid) {
    try {
      const result = await db.query(`
        SELECT e.*, u.username, u.email, u.phone, u.avata, r.rolename 
        FROM employees e
        LEFT JOIN users u ON e.userid = u.userid
        LEFT JOIN roles r ON u.roleid = r.roleid
        WHERE e.userid = $1
      `, [userid]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Tạo nhân viên mới
  static async create(employeeData) {
    const { userid, fullname, position, salary, gender, phone, email } = employeeData;
    try {
      const result = await db.query(`
        INSERT INTO employees (userid, fullname, position, salary, gender, phone, email)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *
      `, [userid, fullname, position, salary, gender, phone, email]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Cập nhật thông tin nhân viên
  static async update(employeeid, employeeData) {
    const { fullname, position, salary, gender, phone, email } = employeeData;
    try {
      const result = await db.query(`
        UPDATE employees 
        SET fullname = $1, position = $2, salary = $3, gender = $4, 
            phone = $5, email = $6
        WHERE employeeid = $7
        RETURNING *
      `, [fullname, position, salary, gender, phone, email, employeeid]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Xóa nhân viên
  static async delete(employeeid) {
    try {
      const result = await db.query(
        'DELETE FROM employees WHERE employeeid = $1 RETURNING *',
        [employeeid]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Tìm kiếm nhân viên
  static async search(keyword) {
    try {
      const result = await db.query(`
        SELECT e.*, u.username, u.email as user_email, u.avata, r.rolename 
        FROM employees e
        LEFT JOIN users u ON e.userid = u.userid
        LEFT JOIN roles r ON u.roleid = r.roleid
        WHERE e.fullname ILIKE $1 
           OR e.position ILIKE $1 
           OR e.email ILIKE $1
           OR e.phone ILIKE $1
        ORDER BY e.employeeid DESC
      `, [`%${keyword}%`]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Lấy nhân viên theo vị trí
  static async getByPosition(position) {
    try {
      const result = await db.query(`
        SELECT e.*, u.username, u.email, u.phone, u.avata, r.rolename 
        FROM employees e
        LEFT JOIN users u ON e.userid = u.userid
        LEFT JOIN roles r ON u.roleid = r.roleid
        WHERE e.position = $1
        ORDER BY e.fullname
      `, [position]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Employee;
