const db = require('../config/database');

class WarehouseInventory {
    // Lấy tất cả tồn kho
    static async getAll() {
        try {
            const result = await db.query(
                `SELECT wi.*, 
                w.name as warehouse_name, 
                p.name as product_name,
                p.price as product_price,
                c.categoryname as category_name
         FROM warehouse_inventory wi
         JOIN warehouse w ON wi.warehouseid = w.warehouseid
         JOIN products p ON wi.productid = p.productid
         LEFT JOIN categories c ON p.categoryid = c.categoryid
         WHERE w.is_deleted = FALSE
         ORDER BY wi.wh_inventoryid DESC`
            );
            return result.rows;
        } catch (error) {
            throw error;
        }
    }

    // Lấy tồn kho theo kho
    static async getByWarehouse(warehouseid) {
        try {
            const result = await db.query(
                `SELECT wi.*, 
                p.name as product_name,
                p.price as product_price,
                p.unit as product_unit,
                c.categoryname as category_name
         FROM warehouse_inventory wi
         JOIN products p ON wi.productid = p.productid
         LEFT JOIN categories c ON p.categoryid = c.categoryid
         WHERE wi.warehouseid = $1
         ORDER BY wi.wh_inventoryid DESC`,
                [warehouseid]
            );
            return result.rows;
        } catch (error) {
            throw error;
        }
    }

    // Lấy tồn kho theo sản phẩm
    static async getByProduct(productid) {
        try {
            const result = await db.query(
                `SELECT wi.*, 
                w.name as warehouse_name,
                w.address as warehouse_address
         FROM warehouse_inventory wi
         JOIN warehouse w ON wi.warehouseid = w.warehouseid
         WHERE wi.productid = $1 AND w.is_deleted = FALSE
         ORDER BY wi.wh_inventoryid DESC`,
                [productid]
            );
            return result.rows;
        } catch (error) {
            throw error;
        }
    }

    // Lấy tồn kho cụ thể theo kho và sản phẩm
    static async getByWarehouseAndProduct(warehouseid, productid) {
        try {
            const result = await db.query(
                `SELECT * FROM warehouse_inventory 
         WHERE warehouseid = $1 AND productid = $2`,
                [warehouseid, productid]
            );
            return result.rows[0];
        } catch (error) {
            throw error;
        }
    }

    // Cập nhật số lượng tồn kho
    static async updateQuantity(warehouseid, productid, quantityChange) {
        try {
            // Kiểm tra xem đã có record chưa
            const existing = await this.getByWarehouseAndProduct(warehouseid, productid);

            if (existing) {
                // Cập nhật số lượng hiện tại
                const newQuantity = existing.quantity + quantityChange;
                const result = await db.query(
                    `UPDATE warehouse_inventory 
           SET quantity = $1
           WHERE warehouseid = $2 AND productid = $3
           RETURNING *`,
                    [newQuantity, warehouseid, productid]
                );
                return result.rows[0];
            } else {
                // Tạo mới nếu chưa có
                const result = await db.query(
                    `INSERT INTO warehouse_inventory (warehouseid, productid, quantity)
           VALUES ($1, $2, $3)
           RETURNING *`,
                    [warehouseid, productid, quantityChange]
                );
                return result.rows[0];
            }
        } catch (error) {
            throw error;
        }
    }

    // Lấy sản phẩm sắp hết hàng
    static async getLowStock(threshold = 10) {
        try {
            const result = await db.query(
                `SELECT wi.*, 
                w.name as warehouse_name,
                p.name as product_name,
                p.price as product_price,
                categories.categoryname as category_name
         FROM warehouse_inventory wi
         JOIN warehouse w ON wi.warehouseid = w.warehouseid
         JOIN products p ON wi.productid = p.productid
         LEFT JOIN categories ON p.categoryid = categories.categoryid
         WHERE wi.quantity <= $1 AND w.is_deleted = FALSE
         ORDER BY wi.quantity ASC`,
                [threshold]
            );
            return result.rows;
        } catch (error) {
            throw error;
        }
    }

    // Lấy tổng số lượng tồn kho của một sản phẩm trên tất cả kho
    static async getTotalStockByProduct(productid) {
        try {
            const result = await db.query(
                `SELECT 
           p.productid,
           p.name as product_name,
           SUM(wi.quantity) as total_quantity
         FROM warehouse_inventory wi
         JOIN warehouse w ON wi.warehouseid = w.warehouseid
         JOIN products p ON wi.productid = p.productid
         WHERE wi.productid = $1 AND w.is_deleted = FALSE
         GROUP BY p.productid, p.name`,
                [productid]
            );
            return result.rows[0];
        } catch (error) {
            throw error;
        }
    }

    // Lấy thống kê tồn kho theo kho
    static async getWarehouseStats(warehouseid) {
        try {
            const result = await db.query(
                `SELECT 
           COUNT(DISTINCT wi.productid) as total_products,
           SUM(wi.quantity) as total_quantity,
           SUM(wi.quantity * p.price) as total_value
         FROM warehouse_inventory wi
         JOIN products p ON wi.productid = p.productid
         WHERE wi.warehouseid = $1`,
                [warehouseid]
            );
            return result.rows[0];
        } catch (error) {
            throw error;
        }
    }
}

module.exports = WarehouseInventory;
