// routes/stockRoutes.js
const express = require('express');
const router = express.Router();
const stockController = require('../controllers/stockController');

// Routes cơ bản CRUD
router.get('/', stockController.getAllStocks);
router.get('/:id', stockController.getStockById);
router.post('/', stockController.createStock);
router.put('/:id', stockController.updateStock);
router.delete('/:id', stockController.deleteStock);

// Routes nâng cao
router.get('/product/:productId', stockController.getStockByProductId);
router.get('/warehouse/:warehouseId', stockController.getStockByWarehouseId);
router.patch('/:id/quantity', stockController.updateStockQuantity);
router.get('/status/low-stock', stockController.getLowStock);
router.get('/report/summary', stockController.getStockSummary);
router.get('/check/availability', stockController.checkAvailability);

module.exports = router;