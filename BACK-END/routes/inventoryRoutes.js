// routes/inventoryRoutes.js
const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');
// const { authenticateToken } = require('../middlewares/authMiddleware'); // Uncomment nếu cần xác thực

// Routes cho Inventory Transactions
router.get('/', inventoryController.getAllTransactions);
router.get('/report', inventoryController.getInventoryReport);
router.get('/type/:type', inventoryController.getTransactionsByType);
router.get('/date-range', inventoryController.getTransactionsByDateRange);
router.get('/product/:productid', inventoryController.getTransactionsByProduct);
router.get('/product/:productid/stock', inventoryController.getCurrentStock);
router.get('/:id', inventoryController.getTransactionById);
router.post('/', inventoryController.createTransaction);
router.delete('/:id', inventoryController.deleteTransaction);

// Nếu muốn bảo vệ routes với authentication, thêm middleware:
// router.get('/', authenticateToken, inventoryController.getAllTransactions);
// router.post('/', authenticateToken, inventoryController.createTransaction);
// router.delete('/:id', authenticateToken, inventoryController.deleteTransaction);

module.exports = router;
