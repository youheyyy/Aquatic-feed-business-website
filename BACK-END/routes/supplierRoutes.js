// routes/supplierRoutes.js
const express = require('express');
const router = express.Router();
const supplierController = require('../controllers/supplierController');
// const { authenticateToken } = require('../middlewares/authMiddleware'); // Uncomment nếu cần xác thực

// Routes cho Supplier
router.get('/', supplierController.getAllSuppliers);
router.get('/search', supplierController.searchSuppliers);
router.get('/:id', supplierController.getSupplierById);
router.post('/', supplierController.createSupplier);
router.put('/:id', supplierController.updateSupplier);
router.delete('/:id', supplierController.deleteSupplier);

// Nếu muốn bảo vệ routes với authentication, thêm middleware:
// router.get('/', authenticateToken, supplierController.getAllSuppliers);
// router.post('/', authenticateToken, supplierController.createSupplier);
// router.put('/:id', authenticateToken, supplierController.updateSupplier);
// router.delete('/:id', authenticateToken, supplierController.deleteSupplier);

module.exports = router;