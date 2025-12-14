// routes/warehouseInventoryRoutes.js
const express = require('express');
const router = express.Router();
const warehouseInventoryController = require('../controllers/warehouseInventoryController');
// const { authenticateToken } = require('../middlewares/authMiddleware'); // Uncomment nếu cần xác thực

// Routes cho Warehouse Inventory
router.get('/', warehouseInventoryController.getAllInventory);
router.get('/low-stock', warehouseInventoryController.getLowStockProducts);
router.get('/warehouse/:warehouseid', warehouseInventoryController.getInventoryByWarehouse);
router.get('/warehouse/:warehouseid/stats', warehouseInventoryController.getWarehouseStats);
router.get('/product/:productid', warehouseInventoryController.getInventoryByProduct);
router.get('/product/:productid/total', warehouseInventoryController.getTotalStockByProduct);
router.put('/:warehouseid/:productid', warehouseInventoryController.updateInventoryQuantity);

// Nếu muốn bảo vệ routes với authentication, thêm middleware:
// router.get('/', authenticateToken, warehouseInventoryController.getAllInventory);
// router.put('/:warehouseid/:productid', authenticateToken, warehouseInventoryController.updateInventoryQuantity);

module.exports = router;
