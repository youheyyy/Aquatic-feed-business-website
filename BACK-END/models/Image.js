// models/Image.js
const db = require('../config/database');

class Image {
  // Lấy tất cả images
  static async getAll() {
    try {
      const result = await db.query(
        `SELECT i.*, p.name as product_name 
         FROM images i
         LEFT JOIN products p ON i.productid = p.productid
         ORDER BY i.imageid DESC`
      );
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Lấy image theo ID
  static async getById(id) {
    try {
      const result = await db.query(
        `SELECT i.*, p.name as product_name 
         FROM images i
         LEFT JOIN products p ON i.productid = p.productid
         WHERE i.imageid = $1`,
        [id]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Lấy tất cả images của một product
  static async getByProductId(productId) {
    try {
      const result = await db.query(
        `SELECT * FROM images 
         WHERE productid = $1
         ORDER BY ismain DESC, imageid ASC`,
        [productId]
      );
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Tạo image mới
  static async create(imageData) {
    const { imageurl, ismain, productid } = imageData;
    try {
      // Nếu là ảnh chính, set các ảnh khác của product về không phải ảnh chính
      if (ismain && productid) {
        await db.query(
          `UPDATE images SET ismain = false WHERE productid = $1`,
          [productid]
        );
      }

      const result = await db.query(
        `INSERT INTO images (imageurl, ismain, productid)
         VALUES ($1, $2, $3)
         RETURNING *`,
        [imageurl, ismain || false, productid]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Cập nhật image
  static async update(id, imageData) {
    const { imageurl, ismain, productid } = imageData;
    try {
      // Nếu set làm ảnh chính, bỏ ảnh chính của các ảnh khác
      if (ismain && productid) {
        await db.query(
          `UPDATE images SET ismain = false 
           WHERE productid = $1 AND imageid != $2`,
          [productid, id]
        );
      }

      const result = await db.query(
        `UPDATE images 
         SET imageurl = COALESCE($1, imageurl),
             ismain = COALESCE($2, ismain),
             productid = COALESCE($3, productid)
         WHERE imageid = $4
         RETURNING *`,
        [imageurl, ismain, productid, id]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Xóa image
  static async delete(id) {
    try {
      const result = await db.query(
        `DELETE FROM images WHERE imageid = $1 RETURNING *`,
        [id]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Xóa tất cả images của một product
  static async deleteByProductId(productId) {
    try {
      const result = await db.query(
        `DELETE FROM images WHERE productid = $1 RETURNING *`,
        [productId]
      );
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Đặt ảnh chính cho product
  static async setMainImage(imageId, productId) {
    try {
      // Bỏ ảnh chính hiện tại
      await db.query(
        `UPDATE images SET ismain = false WHERE productid = $1`,
        [productId]
      );

      // Đặt ảnh mới làm ảnh chính
      const result = await db.query(
        `UPDATE images SET ismain = true 
         WHERE imageid = $1 AND productid = $2
         RETURNING *`,
        [imageId, productId]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Lấy ảnh chính của product
  static async getMainImage(productId) {
    try {
      const result = await db.query(
        `SELECT * FROM images 
         WHERE productid = $1 AND ismain = true
         LIMIT 1`,
        [productId]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Image;