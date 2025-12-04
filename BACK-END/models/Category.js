// models/Category.js
const db = require('../config/database');

class Category {
  // Lấy tất cả danh mục
  static async getAll() {
    try {
      const query = `
        SELECT 
          categoryid,
          categoryname,
          description,
          imagecategory
        FROM categories
        WHERE is_deleted = FALSE
        ORDER BY categoryname ASC
      `;
      const result = await db.query(query);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Lấy danh mục theo ID
  static async getById(id) {
    try {
      const query = `
        SELECT 
          categoryid,
          categoryname,
          description,
          imagecategory
        FROM categories
        WHERE categoryid = $1 AND is_deleted = FALSE
      `;
      const result = await db.query(query, [id]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Tạo danh mục mới
  static async create(categoryData) {
    try {
      const { categoryname, description, imagecategory } = categoryData;
      const query = `
        INSERT INTO categories (categoryname, description, imagecategory)
        VALUES ($1, $2, $3)
        RETURNING 
          categoryid,
          categoryname,
          description,
          imagecategory
      `;
      const values = [categoryname, description, imagecategory || null];
      const result = await db.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Cập nhật danh mục
  static async update(id, categoryData) {
    try {
      const { categoryname, description, imagecategory } = categoryData;
      const query = `
        UPDATE categories
        SET 
          categoryname = COALESCE($1, categoryname),
          description = COALESCE($2, description),
          imagecategory = COALESCE($3, imagecategory)
        WHERE categoryid = $4
        RETURNING 
          categoryid,
          categoryname,
          description,
          imagecategory
      `;
      const values = [
        categoryname || null,
        description || null,
        imagecategory || null,
        id
      ];
      const result = await db.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Xóa danh mục
  static async delete(id) {
    try {
      // Kiểm tra xem có sản phẩm nào đang sử dụng danh mục này không
      const checkQuery = `
        SELECT COUNT(*) as product_count
        FROM products
        WHERE categoryid = $1 AND is_deleted = FALSE
      `;
      const checkResult = await db.query(checkQuery, [id]);

      if (parseInt(checkResult.rows[0].product_count) > 0) {
        throw new Error('Không thể xóa danh mục này vì đang có sản phẩm sử dụng');
      }

      const query = `
        UPDATE categories
        SET is_deleted = TRUE
        WHERE categoryid = $1
        RETURNING categoryid
      `;
      const result = await db.query(query, [id]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Lấy danh mục với số lượng sản phẩm
  static async getAllWithProductCount() {
    try {
      const query = `
        SELECT 
          c.categoryid,
          c.categoryname,
          c.description,
          c.imagecategory,
          COUNT(p.productid) as product_count
        FROM categories c
        LEFT JOIN products p ON c.categoryid = p.categoryid AND p.is_deleted = FALSE
        WHERE c.is_deleted = FALSE
        GROUP BY c.categoryid, c.categoryname, c.description, c.imagecategory
        ORDER BY c.categoryname ASC
      `;
      const result = await db.query(query);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Tìm kiếm danh mục theo tên
  static async search(searchTerm) {
    try {
      const query = `
        SELECT 
          categoryid,
          categoryname,
          description,
          imagecategory
        FROM categories
        WHERE categoryname ILIKE $1 OR description ILIKE $1
          AND is_deleted = FALSE
        ORDER BY categoryname ASC
      `;
      const result = await db.query(query, [`%${searchTerm}%`]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Category;