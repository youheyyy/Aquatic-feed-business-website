// models/Stock.js
const db = require('../config/database');

class Stock {
  // Lấy tất cả tồn kho
  static async getAll() {
    try {
      const query = `
        SELECT 
          s.stockid,
          s.productid,
          s.warehouseid,
          s.quantity,
          p.name as product_name,
          p.unit,
          p.price
        FROM stocks s
        LEFT JOIN products p ON s.productid = p.productid
        ORDER BY s.stockid DESC
      `;
      const result = await db.query(query);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Lấy tồn kho theo ID
  static async getById(stockId) {
    try {
      const query = `
        SELECT 
          s.stockid,
          s.productid,
          s.warehouseid,
          s.quantity,
          p.name as product_name,
          p.unit,
          p.price,
          p.description
        FROM stocks s
        LEFT JOIN products p ON s.productid = p.productid
        WHERE s.stockid = $1
      `;
      const result = await db.query(query, [stockId]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Lấy tồn kho theo ProductID
  static async getByProductId(productId) {
    try {
      const query = `
        SELECT 
          s.stockid,
          s.productid,
          s.warehouseid,
          s.quantity,
          p.name as product_name,
          p.unit,
          p.price
        FROM stocks s
        LEFT JOIN products p ON s.productid = p.productid
        WHERE s.productid = $1
      `;
      const result = await db.query(query, [productId]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Lấy tồn kho theo WarehouseID
  static async getByWarehouseId(warehouseId) {
    try {
      const query = `
        SELECT 
          s.stockid,
          s.productid,
          s.warehouseid,
          s.quantity,
          p.name as product_name,
          p.unit,
          p.price
        FROM stocks s
        LEFT JOIN products p ON s.productid = p.productid
        WHERE s.warehouseid = $1
        ORDER BY s.quantity ASC
      `;
      const result = await db.query(query, [warehouseId]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Tạo tồn kho mới
  static async create(stockData) {
    try {
      const { productid, warehouseid, quantity } = stockData;
      
      const query = `
        INSERT INTO stocks (productid, warehouseid, quantity)
        VALUES ($1, $2, $3)
        RETURNING *
      `;
      
      const result = await db.query(query, [productid, warehouseid, quantity]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Cập nhật tồn kho
  static async update(stockId, stockData) {
    try {
      const { productid, warehouseid, quantity } = stockData;
      
      const query = `
        UPDATE stocks
        SET 
          productid = COALESCE($1, productid),
          warehouseid = COALESCE($2, warehouseid),
          quantity = COALESCE($3, quantity)
        WHERE stockid = $4
        RETURNING *
      `;
      
      const result = await db.query(query, [productid, warehouseid, quantity, stockId]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Cập nhật số lượng tồn kho
  static async updateQuantity(stockId, quantity, operation = 'set') {
    try {
      let query;
      
      if (operation === 'add') {
        query = `
          UPDATE stocks
          SET quantity = quantity + $1
          WHERE stockid = $2
          RETURNING *
        `;
      } else if (operation === 'subtract') {
        query = `
          UPDATE stocks
          SET quantity = quantity - $1
          WHERE stockid = $2
          RETURNING *
        `;
      } else {
        query = `
          UPDATE stocks
          SET quantity = $1
          WHERE stockid = $2
          RETURNING *
        `;
      }
      
      const result = await db.query(query, [quantity, stockId]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Xóa tồn kho
  static async delete(stockId) {
    try {
      const query = 'DELETE FROM stocks WHERE stockid = $1 RETURNING *';
      const result = await db.query(query, [stockId]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Lấy sản phẩm sắp hết hàng (quantity < threshold)
  static async getLowStock(threshold = 10) {
    try {
      const query = `
        SELECT 
          s.stockid,
          s.productid,
          s.warehouseid,
          s.quantity,
          p.name as product_name,
          p.unit,
          p.price
        FROM stocks s
        LEFT JOIN products p ON s.productid = p.productid
        WHERE s.quantity < $1
        ORDER BY s.quantity ASC
      `;
      const result = await db.query(query, [threshold]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Tổng hợp tồn kho theo sản phẩm
  static async getStockSummary() {
    try {
      const query = `
        SELECT 
          p.productid,
          p.name as product_name,
          p.unit,
          p.price,
          SUM(s.quantity) as total_quantity,
          COUNT(s.warehouseid) as warehouse_count,
          SUM(s.quantity * p.price) as total_value
        FROM products p
        LEFT JOIN stocks s ON p.productid = s.productid
        GROUP BY p.productid, p.name, p.unit, p.price
        ORDER BY total_quantity DESC
      `;
      const result = await db.query(query);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Kiểm tra tồn kho có đủ không
  static async checkAvailability(productId, warehouseId, requiredQuantity) {
    try {
      const query = `
        SELECT quantity
        FROM stocks
        WHERE productid = $1 AND warehouseid = $2
      `;
      const result = await db.query(query, [productId, warehouseId]);
      
      if (result.rows.length === 0) {
        return { available: false, currentStock: 0 };
      }
      
      const currentStock = result.rows[0].quantity;
      return {
        available: currentStock >= requiredQuantity,
        currentStock: currentStock,
        shortage: Math.max(0, requiredQuantity - currentStock)
      };
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Stock;