const db = require('../config/database');

class Inventory {
    // Lấy tất cả giao dịch kho
    static async getAll() {
        try {
            const result = await db.query(
                `SELECT i.*, 
                p.name as product_name,
                p.unit as product_unit,
                u.username as user_name,
                s.name as supplier_name
         FROM inventory i
         JOIN products p ON i.productid = p.productid
         JOIN users u ON i.userid = u.userid
         LEFT JOIN suppliers s ON i.supplierid = s.supplierid
         WHERE i.is_deleted = FALSE
         ORDER BY i.createdat DESC`
            );
            return result.rows;
        } catch (error) {
            throw error;
        }
    }

    // Lấy giao dịch theo ID
    static async getById(id) {
        try {
            const result = await db.query(
                `SELECT i.*, 
                p.name as product_name,
                p.unit as product_unit,
                u.username as user_name,
                u.email as user_email,
                s.name as supplier_name,
                s.contactname as supplier_contact
         FROM inventory i
         JOIN products p ON i.productid = p.productid
         JOIN users u ON i.userid = u.userid
         LEFT JOIN suppliers s ON i.supplierid = s.supplierid
         WHERE i.inventoryid = $1 AND i.is_deleted = FALSE`,
                [id]
            );
            return result.rows[0];
        } catch (error) {
            throw error;
        }
    }

    // Tạo giao dịch mới
    static async create(inventoryData) {
        const { productid, type, quantity, note, userid, supplierid, warehouseid } = inventoryData;

        try {
            // Bắt đầu transaction
            await db.query('BEGIN');

            // Lấy số lượng tồn kho hiện tại
            const currentStock = await db.query(
                `SELECT COALESCE(SUM(
          CASE 
            WHEN type = 'import' THEN quantity
            WHEN type = 'export' THEN -quantity
            WHEN type = 'adjust' THEN quantity
          END
        ), 0) as total
         FROM inventory 
         WHERE productid = $1 AND is_deleted = FALSE`,
                [productid]
            );

            const currentQuantity = parseInt(currentStock.rows[0].total);
            let remainingQuantity;

            // Tính toán số lượng còn lại dựa trên loại giao dịch
            if (type === 'import' || type === 'adjust') {
                remainingQuantity = currentQuantity + quantity;
            } else if (type === 'export') {
                remainingQuantity = currentQuantity - quantity;

                // Kiểm tra số lượng tồn kho có đủ không
                if (remainingQuantity < 0) {
                    await db.query('ROLLBACK');
                    throw new Error('Số lượng tồn kho không đủ để xuất');
                }
            }

            // Tạo giao dịch mới
            const result = await db.query(
                `INSERT INTO inventory (productid, type, quantity, remaining_quantity, note, userid, supplierid) 
         VALUES ($1, $2, $3, $4, $5, $6, $7) 
         RETURNING *`,
                [productid, type, quantity, remainingQuantity, note, userid, supplierid]
            );

            // Nếu có warehouseid, cập nhật warehouse_inventory
            if (warehouseid) {
                const WarehouseInventory = require('./WarehouseInventory');
                const quantityChange = type === 'export' ? -quantity : quantity;
                await WarehouseInventory.updateQuantity(warehouseid, productid, quantityChange);
            }

            await db.query('COMMIT');
            return result.rows[0];
        } catch (error) {
            await db.query('ROLLBACK');
            throw error;
        }
    }

    // Lấy giao dịch theo sản phẩm
    static async getByProduct(productid) {
        try {
            const result = await db.query(
                `SELECT i.*, 
                u.username as user_name,
                s.name as supplier_name
         FROM inventory i
         JOIN users u ON i.userid = u.userid
         LEFT JOIN suppliers s ON i.supplierid = s.supplierid
         WHERE i.productid = $1 AND i.is_deleted = FALSE
         ORDER BY i.createdat DESC`,
                [productid]
            );
            return result.rows;
        } catch (error) {
            throw error;
        }
    }

    // Lấy giao dịch theo loại
    static async getByType(type) {
        try {
            const result = await db.query(
                `SELECT i.*, 
                p.name as product_name,
                u.username as user_name,
                s.name as supplier_name
         FROM inventory i
         JOIN products p ON i.productid = p.productid
         JOIN users u ON i.userid = u.userid
         LEFT JOIN suppliers s ON i.supplierid = s.supplierid
         WHERE i.type = $1 AND i.is_deleted = FALSE
         ORDER BY i.createdat DESC`,
                [type]
            );
            return result.rows;
        } catch (error) {
            throw error;
        }
    }

    // Lấy giao dịch theo khoảng thời gian
    static async getByDateRange(startDate, endDate) {
        try {
            const result = await db.query(
                `SELECT i.*, 
                p.name as product_name,
                u.username as user_name,
                s.name as supplier_name
         FROM inventory i
         JOIN products p ON i.productid = p.productid
         JOIN users u ON i.userid = u.userid
         LEFT JOIN suppliers s ON i.supplierid = s.supplierid
         WHERE i.createdat >= $1 AND i.createdat <= $2 
         AND i.is_deleted = FALSE
         ORDER BY i.createdat DESC`,
                [startDate, endDate]
            );
            return result.rows;
        } catch (error) {
            throw error;
        }
    }

    // Xóa giao dịch (soft delete)
    static async delete(id) {
        try {
            const result = await db.query(
                'UPDATE inventory SET is_deleted = TRUE WHERE inventoryid = $1 RETURNING *',
                [id]
            );
            return result.rows[0];
        } catch (error) {
            throw error;
        }
    }

    // Lấy thống kê tồn kho hiện tại của sản phẩm
    static async getCurrentStock(productid) {
        try {
            const result = await db.query(
                `SELECT 
           p.productid,
           p.name as product_name,
           COALESCE(SUM(
             CASE 
               WHEN i.type = 'import' THEN i.quantity
               WHEN i.type = 'export' THEN -i.quantity
               WHEN i.type = 'adjust' THEN i.quantity
             END
           ), 0) as current_stock
         FROM products p
         LEFT JOIN inventory i ON p.productid = i.productid AND i.is_deleted = FALSE
         WHERE p.productid = $1
         GROUP BY p.productid, p.name`,
                [productid]
            );
            return result.rows[0];
        } catch (error) {
            throw error;
        }
    }

    // Lấy báo cáo nhập xuất theo khoảng thời gian
    static async getReport(startDate, endDate) {
        try {
            const result = await db.query(
                `SELECT 
           p.productid,
           p.name as product_name,
           SUM(CASE WHEN i.type = 'import' THEN i.quantity ELSE 0 END) as total_import,
           SUM(CASE WHEN i.type = 'export' THEN i.quantity ELSE 0 END) as total_export,
           SUM(CASE WHEN i.type = 'adjust' THEN i.quantity ELSE 0 END) as total_adjust
         FROM products p
         LEFT JOIN inventory i ON p.productid = i.productid 
           AND i.createdat >= $1 AND i.createdat <= $2
           AND i.is_deleted = FALSE
         GROUP BY p.productid, p.name
         HAVING SUM(CASE WHEN i.type IN ('import', 'export', 'adjust') THEN 1 ELSE 0 END) > 0
         ORDER BY p.name`,
                [startDate, endDate]
            );
            return result.rows;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = Inventory;
