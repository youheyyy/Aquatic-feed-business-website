// controllers/inventoryController.js
const Inventory = require('../models/Inventory');

// Lấy tất cả giao dịch kho
exports.getAllTransactions = async (req, res) => {
    try {
        const transactions = await Inventory.getAll();
        res.status(200).json({
            success: true,
            message: 'Lấy danh sách giao dịch kho thành công',
            data: transactions
        });
    } catch (error) {
        console.error('Error in getAllTransactions:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi lấy danh sách giao dịch kho',
            error: error.message
        });
    }
};

// Lấy giao dịch theo ID
exports.getTransactionById = async (req, res) => {
    try {
        const { id } = req.params;
        const transaction = await Inventory.getById(id);

        if (!transaction) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy giao dịch'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Lấy thông tin giao dịch thành công',
            data: transaction
        });
    } catch (error) {
        console.error('Error in getTransactionById:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi lấy thông tin giao dịch',
            error: error.message
        });
    }
};

// Tạo giao dịch mới (nhập/xuất/điều chỉnh kho)
exports.createTransaction = async (req, res) => {
    try {
        const { productid, type, quantity, note, userid, supplierid, warehouseid } = req.body;

        // Validation
        if (!productid || !type || !quantity || !userid) {
            return res.status(400).json({
                success: false,
                message: 'Sản phẩm, loại giao dịch, số lượng và người thực hiện là bắt buộc'
            });
        }

        // Kiểm tra loại giao dịch hợp lệ
        const validTypes = ['import', 'export', 'adjust'];
        if (!validTypes.includes(type)) {
            return res.status(400).json({
                success: false,
                message: 'Loại giao dịch không hợp lệ. Chỉ chấp nhận: import, export, adjust'
            });
        }

        // Kiểm tra số lượng hợp lệ
        if (quantity <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Số lượng phải lớn hơn 0'
            });
        }

        // Nếu là nhập hàng, yêu cầu có supplierid
        if (type === 'import' && !supplierid) {
            return res.status(400).json({
                success: false,
                message: 'Nhập hàng yêu cầu phải có nhà cung cấp'
            });
        }

        // Nếu có warehouseid, yêu cầu phải hợp lệ
        if (warehouseid && !warehouseid) {
            return res.status(400).json({
                success: false,
                message: 'Kho không hợp lệ'
            });
        }

        const newTransaction = await Inventory.create(req.body);

        res.status(201).json({
            success: true,
            message: `${type === 'import' ? 'Nhập' : type === 'export' ? 'Xuất' : 'Điều chỉnh'} kho thành công`,
            data: newTransaction
        });
    } catch (error) {
        console.error('Error in createTransaction:', error);

        // Kiểm tra lỗi foreign key constraint
        if (error.code === '23503') {
            return res.status(400).json({
                success: false,
                message: 'Sản phẩm, người dùng hoặc nhà cung cấp không tồn tại'
            });
        }

        // Kiểm tra lỗi số lượng không đủ
        if (error.message === 'Số lượng tồn kho không đủ để xuất') {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        res.status(500).json({
            success: false,
            message: 'Lỗi khi tạo giao dịch kho',
            error: error.message
        });
    }
};

// Lấy giao dịch theo sản phẩm
exports.getTransactionsByProduct = async (req, res) => {
    try {
        const { productid } = req.params;
        const transactions = await Inventory.getByProduct(productid);

        res.status(200).json({
            success: true,
            message: 'Lấy lịch sử giao dịch theo sản phẩm thành công',
            data: transactions
        });
    } catch (error) {
        console.error('Error in getTransactionsByProduct:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi lấy lịch sử giao dịch',
            error: error.message
        });
    }
};

// Lấy giao dịch theo loại
exports.getTransactionsByType = async (req, res) => {
    try {
        const { type } = req.params;

        // Kiểm tra loại giao dịch hợp lệ
        const validTypes = ['import', 'export', 'adjust'];
        if (!validTypes.includes(type)) {
            return res.status(400).json({
                success: false,
                message: 'Loại giao dịch không hợp lệ'
            });
        }

        const transactions = await Inventory.getByType(type);

        res.status(200).json({
            success: true,
            message: 'Lấy giao dịch theo loại thành công',
            data: transactions
        });
    } catch (error) {
        console.error('Error in getTransactionsByType:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi lấy giao dịch theo loại',
            error: error.message
        });
    }
};

// Lấy giao dịch theo khoảng thời gian
exports.getTransactionsByDateRange = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        if (!startDate || !endDate) {
            return res.status(400).json({
                success: false,
                message: 'Vui lòng cung cấp ngày bắt đầu và ngày kết thúc'
            });
        }

        const transactions = await Inventory.getByDateRange(startDate, endDate);

        res.status(200).json({
            success: true,
            message: 'Lấy giao dịch theo khoảng thời gian thành công',
            data: transactions
        });
    } catch (error) {
        console.error('Error in getTransactionsByDateRange:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi lấy giao dịch theo khoảng thời gian',
            error: error.message
        });
    }
};

// Xóa giao dịch
exports.deleteTransaction = async (req, res) => {
    try {
        const { id } = req.params;

        // Kiểm tra giao dịch có tồn tại không
        const existingTransaction = await Inventory.getById(id);
        if (!existingTransaction) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy giao dịch'
            });
        }

        await Inventory.delete(id);

        res.status(200).json({
            success: true,
            message: 'Xóa giao dịch thành công'
        });
    } catch (error) {
        console.error('Error in deleteTransaction:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi xóa giao dịch',
            error: error.message
        });
    }
};

// Lấy tồn kho hiện tại của sản phẩm
exports.getCurrentStock = async (req, res) => {
    try {
        const { productid } = req.params;
        const stock = await Inventory.getCurrentStock(productid);

        if (!stock) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy sản phẩm'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Lấy tồn kho hiện tại thành công',
            data: stock
        });
    } catch (error) {
        console.error('Error in getCurrentStock:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi lấy tồn kho hiện tại',
            error: error.message
        });
    }
};

// Lấy báo cáo nhập xuất
exports.getInventoryReport = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        if (!startDate || !endDate) {
            return res.status(400).json({
                success: false,
                message: 'Vui lòng cung cấp ngày bắt đầu và ngày kết thúc'
            });
        }

        const report = await Inventory.getReport(startDate, endDate);

        res.status(200).json({
            success: true,
            message: 'Lấy báo cáo nhập xuất kho thành công',
            data: report
        });
    } catch (error) {
        console.error('Error in getInventoryReport:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi lấy báo cáo nhập xuất kho',
            error: error.message
        });
    }
};
