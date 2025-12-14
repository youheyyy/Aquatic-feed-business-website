// routes/warehouseRoutes.js
const express = require('express');
const router = express.Router();
const warehouseController = require('../controllers/warehouseController');
// const { authenticateToken } = require('../middlewares/authMiddleware'); // Uncomment nếu cần xác thực

// Routes cho Warehouse
router.get('/', warehouseController.getAllWarehouses);
router.get('/search', warehouseController.searchWarehouses);
router.get('/employee/:employeeid', warehouseController.getWarehousesByEmployee);
router.get('/:id', warehouseController.getWarehouseById);
router.post('/', warehouseController.createWarehouse);
router.put('/:id', warehouseController.updateWarehouse);
router.delete('/:id', warehouseController.deleteWarehouse);

// Nếu muốn bảo vệ routes với authentication, thêm middleware:
// router.get('/', authenticateToken, warehouseController.getAllWarehouses);
// router.post('/', authenticateToken, warehouseController.createWarehouse);
// router.put('/:id', authenticateToken, warehouseController.updateWarehouse);
// router.delete('/:id', authenticateToken, warehouseController.deleteWarehouse);

module.exports = router;
