-- =============================================
-- Warehouse Data Seeding Script
-- =============================================
-- This script seeds the warehouse, warehouse_inventory, and inventory tables
-- with data consistent with existing employees and products in the database.
-- =============================================

-- =============================================
-- 1. WAREHOUSE TABLE
-- =============================================
-- Creating 3 warehouses managed by different employees
-- Using employeeid 1, 2, and 3 (existing employees)

INSERT INTO warehouse (name, address, employeeid, is_deleted) VALUES
('Kho Trung Tâm Hà Nội', '123 Đường Láng, Đống Đa, Hà Nội', 1, FALSE),
('Kho Miền Nam TP.HCM', '456 Nguyễn Văn Linh, Quận 7, TP.HCM', 2, FALSE),
('Kho Miền Trung Đà Nẵng', '789 Nguyễn Tất Thành, Liên Chiểu, Đà Nẵng', 3, FALSE);

-- =============================================
-- 2. WAREHOUSE_INVENTORY TABLE
-- =============================================
-- Distributing all 19 products across the 3 warehouses
-- Products 1-7: Primarily in Warehouse 1 (Hà Nội)
-- Products 8-13: Primarily in Warehouse 2 (TP.HCM)
-- Products 14-19: Primarily in Warehouse 3 (Đà Nẵng)
-- Some products have stock in multiple warehouses for distribution

INSERT INTO warehouse_inventory (warehouseid, productid, quantity) VALUES
-- Warehouse 1 (Hà Nội) - Products 1-7 + some others
(1, 1, 500),   -- Thức ăn cá tra chất lượng cao
(1, 2, 450),   -- Thức ăn cá rô phi protein cao
(1, 3, 380),   -- Thức ăn cá lóc tăng trưởng nhanh
(1, 4, 420),   -- Thức ăn cá chép Nhật cao cấp
(1, 5, 350),   -- Thức ăn cá basa xuất khẩu
(1, 6, 300),   -- Thức ăn tôm sú siêu thâm canh
(1, 7, 280),   -- Thức ăn tôm càng xanh
(1, 8, 150),   -- Stock dự phòng
(1, 14, 100),  -- Stock dự phòng

-- Warehouse 2 (TP.HCM) - Products 8-13 + some others
(2, 8, 520),   -- Thức ăn cá tra giống
(2, 9, 480),   -- Thức ăn cá rô phi giống
(2, 10, 440),  -- Thức ăn cá lóc giống
(2, 11, 390),  -- Thức ăn tôm thẻ chân trắng
(2, 12, 360),  -- Thức ăn cá chép giống
(2, 13, 330),  -- Thức ăn cá cảnh cao cấp
(2, 1, 200),   -- Stock dự phòng
(2, 7, 120),   -- Stock dự phòng
(2, 15, 80),   -- Stock dự phòng

-- Warehouse 3 (Đà Nẵng) - Products 14-19 + some others
(3, 14, 460),  -- Thức ăn cá basa giống
(3, 15, 410),  -- Phụ gia men vi sinh
(3, 16, 380),  -- Vitamin tổng hợp thủy sản
(3, 17, 350),  -- Khoáng chất cho tôm cá
(3, 18, 320),  -- Thức ăn cá tra hữu cơ
(3, 19, 290),  -- Thức ăn tôm hữu cơ
(3, 2, 180),   -- Stock dự phòng
(3, 9, 130),   -- Stock dự phòng
(3, 11, 90);   -- Stock dự phòng

-- =============================================
-- 3. INVENTORY TABLE (Transactions)
-- =============================================
-- Creating sample inventory transactions (import, export, adjust)
-- Using userid 1 (admin) for all transactions
-- Using supplierid 1-10 (existing suppliers) for import transactions

-- IMPORT transactions (Nhập kho)
INSERT INTO inventory (productid, type, quantity, remaining_quantity, note, userid, supplierid, is_deleted) VALUES
-- Warehouse 1 imports
(1, 'import', 300, 500, 'Nhập kho đợt 1 - Thức ăn cá tra chất lượng cao', 1, 1, FALSE),
(1, 'import', 200, 500, 'Nhập kho đợt 2 - Bổ sung tồn kho', 1, 1, FALSE),
(2, 'import', 450, 450, 'Nhập kho - Thức ăn cá rô phi protein cao', 1, 2, FALSE),
(3, 'import', 380, 380, 'Nhập kho - Thức ăn cá lóc tăng trưởng nhanh', 1, 3, FALSE),
(4, 'import', 420, 420, 'Nhập kho - Thức ăn cá chép Nhật cao cấp', 1, 4, FALSE),
(5, 'import', 350, 350, 'Nhập kho - Thức ăn cá basa xuất khẩu', 1, 5, FALSE),
(6, 'import', 300, 300, 'Nhập kho - Thức ăn tôm sú siêu thâm canh', 1, 6, FALSE),
(7, 'import', 400, 400, 'Nhập kho - Thức ăn tôm càng xanh', 1, 7, FALSE),

-- Warehouse 2 imports
(8, 'import', 520, 520, 'Nhập kho - Thức ăn cá tra giống', 1, 8, FALSE),
(9, 'import', 480, 480, 'Nhập kho - Thức ăn cá rô phi giống', 1, 9, FALSE),
(10, 'import', 440, 440, 'Nhập kho - Thức ăn cá lóc giống', 1, 10, FALSE),
(11, 'import', 390, 390, 'Nhập kho - Thức ăn tôm thẻ chân trắng', 1, 1, FALSE),
(12, 'import', 360, 360, 'Nhập kho - Thức ăn cá chép giống', 1, 2, FALSE),
(13, 'import', 330, 330, 'Nhập kho - Thức ăn cá cảnh cao cấp', 1, 3, FALSE),

-- Warehouse 3 imports
(14, 'import', 460, 460, 'Nhập kho - Thức ăn cá basa giống', 1, 4, FALSE),
(15, 'import', 410, 410, 'Nhập kho - Phụ gia men vi sinh', 1, 5, FALSE),
(16, 'import', 380, 380, 'Nhập kho - Vitamin tổng hợp thủy sản', 1, 6, FALSE),
(17, 'import', 350, 350, 'Nhập kho - Khoáng chất cho tôm cá', 1, 7, FALSE),
(18, 'import', 320, 320, 'Nhập kho - Thức ăn cá tra hữu cơ', 1, 8, FALSE),
(19, 'import', 290, 290, 'Nhập kho - Thức ăn tôm hữu cơ', 1, 9, FALSE),

-- EXPORT transactions (Xuất kho - based on existing orders)
(1, 'export', 10, 490, 'Xuất kho cho đơn hàng #1', 1, NULL, FALSE),
(4, 'export', 8, 412, 'Xuất kho cho đơn hàng #2', 1, NULL, FALSE),
(7, 'export', 2, 398, 'Xuất kho cho đơn hàng #2', 1, NULL, FALSE),
(2, 'export', 10, 440, 'Xuất kho cho đơn hàng #3', 1, NULL, FALSE),
(5, 'export', 5, 345, 'Xuất kho cho đơn hàng #4', 1, NULL, FALSE),
(14, 'export', 2, 458, 'Xuất kho cho đơn hàng #4', 1, NULL, FALSE),
(6, 'export', 10, 290, 'Xuất kho cho đơn hàng #5', 1, NULL, FALSE),
(7, 'export', 10, 388, 'Xuất kho cho đơn hàng #6', 1, NULL, FALSE),
(8, 'export', 10, 510, 'Xuất kho cho đơn hàng #7', 1, NULL, FALSE),
(9, 'export', 10, 470, 'Xuất kho cho đơn hàng #8', 1, NULL, FALSE),
(11, 'export', 10, 380, 'Xuất kho cho đơn hàng #9', 1, NULL, FALSE),
(12, 'export', 4, 356, 'Xuất kho cho đơn hàng #9', 1, NULL, FALSE),
(13, 'export', 6, 324, 'Xuất kho cho đơn hàng #10', 1, NULL, FALSE),
(15, 'export', 3, 407, 'Xuất kho cho đơn hàng #10', 1, NULL, FALSE),
(18, 'export', 1, 319, 'Xuất kho cho đơn hàng #31', 1, NULL, FALSE),

-- ADJUST transactions (Điều chỉnh tồn kho - inventory adjustments)
(1, 'adjust', -10, 480, 'Điều chỉnh do hàng hư hỏng', 1, NULL, FALSE),
(7, 'adjust', 12, 400, 'Điều chỉnh sau kiểm kê - phát hiện thừa', 1, NULL, FALSE),
(8, 'adjust', 10, 520, 'Điều chỉnh sau kiểm kê - phát hiện thừa', 1, NULL, FALSE),
(13, 'adjust', -6, 318, 'Điều chỉnh do hàng hết hạn', 1, NULL, FALSE),
(15, 'adjust', 3, 410, 'Điều chỉnh sau kiểm kê - phát hiện thừa', 1, NULL, FALSE),
(18, 'adjust', 1, 320, 'Điều chỉnh sau kiểm kê - phát hiện thừa', 1, NULL, FALSE);

-- =============================================
-- VERIFICATION QUERIES
-- =============================================
-- Uncomment these queries to verify the seeded data

-- Check warehouses
-- SELECT * FROM warehouse ORDER BY warehouseid;

-- Check warehouse inventory
-- SELECT w.name, p.name as product_name, wi.quantity
-- FROM warehouse_inventory wi
-- JOIN warehouse w ON wi.warehouseid = w.warehouseid
-- JOIN products p ON wi.productid = p.productid
-- ORDER BY w.warehouseid, p.productid;

-- Check inventory transactions
-- SELECT i.inventoryid, p.name as product_name, i.type, i.quantity, 
--        i.remaining_quantity, i.note, i.createdat
-- FROM inventory i
-- JOIN products p ON i.productid = p.productid
-- ORDER BY i.createdat DESC;

-- Check total quantity by product across all warehouses
-- SELECT p.productid, p.name, SUM(wi.quantity) as total_quantity
-- FROM products p
-- LEFT JOIN warehouse_inventory wi ON p.productid = wi.productid
-- GROUP BY p.productid, p.name
-- ORDER BY p.productid;
