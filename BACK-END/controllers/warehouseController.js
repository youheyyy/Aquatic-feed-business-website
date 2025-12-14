// controllers/warehouseController.js
const Warehouse = require('../models/Warehouse');

// Lấy tất cả kho
exports.getAllWarehouses = async (req, res) => {
    try {
        const warehouses = await Warehouse.getAll();
        res.status(200).json({
            success: true,
            message: 'Lấy danh sách kho thành công',
            data: warehouses
        });
    } catch (error) {
        console.error('Error in getAllWarehouses:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi lấy danh sách kho',
            error: error.message
        });
    }
};

// Lấy kho theo ID
exports.getWarehouseById = async (req, res) => {
    try {
        const { id } = req.params;
        const warehouse = await Warehouse.getById(id);

        if (!warehouse) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy kho'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Lấy thông tin kho thành công',
            data: warehouse
        });
    } catch (error) {
        console.error('Error in getWarehouseById:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi lấy thông tin kho',
            error: error.message
        });
    }
};

// Tạo kho mới
exports.createWarehouse = async (req, res) => {
    try {
        const { name, address, employeeid } = req.body;

        // Validation
        if (!name) {
            return res.status(400).json({
                success: false,
                message: 'Tên kho là bắt buộc'
            });
        }

        // Kiểm tra tên kho đã tồn tại
        const nameExists = await Warehouse.checkNameExists(name);
        if (nameExists) {
            return res.status(400).json({
                success: false,
                message: 'Tên kho đã được sử dụng'
            });
        }

        const newWarehouse = await Warehouse.create(req.body);

        res.status(201).json({
            success: true,
            message: 'Tạo kho thành công',
            data: newWarehouse
        });
    } catch (error) {
        console.error('Error in createWarehouse:', error);

        // Kiểm tra lỗi foreign key constraint
        if (error.code === '23503') {
            return res.status(400).json({
                success: false,
                message: 'Nhân viên không tồn tại'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Lỗi khi tạo kho',
            error: error.message
        });
    }
};

// Cập nhật kho
exports.updateWarehouse = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, address, employeeid } = req.body;

        // Kiểm tra kho có tồn tại không
        const existingWarehouse = await Warehouse.getById(id);
        if (!existingWarehouse) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy kho'
            });
        }

        // Validation
        if (!name) {
            return res.status(400).json({
                success: false,
                message: 'Tên kho là bắt buộc'
            });
        }

        // Kiểm tra tên kho đã tồn tại (trừ kho hiện tại)
        const nameExists = await Warehouse.checkNameExists(name, id);
        if (nameExists) {
            return res.status(400).json({
                success: false,
                message: 'Tên kho đã được sử dụng'
            });
        }

        const updatedWarehouse = await Warehouse.update(id, req.body);

        res.status(200).json({
            success: true,
            message: 'Cập nhật kho thành công',
            data: updatedWarehouse
        });
    } catch (error) {
        console.error('Error in updateWarehouse:', error);

        // Kiểm tra lỗi foreign key constraint
        if (error.code === '23503') {
            return res.status(400).json({
                success: false,
                message: 'Nhân viên không tồn tại'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Lỗi khi cập nhật kho',
            error: error.message
        });
    }
};

// Xóa kho
exports.deleteWarehouse = async (req, res) => {
    try {
        const { id } = req.params;

        // Kiểm tra kho có tồn tại không
        const existingWarehouse = await Warehouse.getById(id);
        if (!existingWarehouse) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy kho'
            });
        }

        await Warehouse.delete(id);

        res.status(200).json({
            success: true,
            message: 'Xóa kho thành công'
        });
    } catch (error) {
        console.error('Error in deleteWarehouse:', error);

        // Kiểm tra lỗi foreign key constraint
        if (error.code === '23503') {
            return res.status(400).json({
                success: false,
                message: 'Không thể xóa kho vì đang có dữ liệu liên kết'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Lỗi khi xóa kho',
            error: error.message
        });
    }
};

// Lấy kho theo nhân viên quản lý
exports.getWarehousesByEmployee = async (req, res) => {
    try {
        const { employeeid } = req.params;
        const warehouses = await Warehouse.getByEmployee(employeeid);

        res.status(200).json({
            success: true,
            message: 'Lấy danh sách kho theo nhân viên thành công',
            data: warehouses
        });
    } catch (error) {
        console.error('Error in getWarehousesByEmployee:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi lấy danh sách kho',
            error: error.message
        });
    }
};

// Tìm kiếm kho
exports.searchWarehouses = async (req, res) => {
    try {
        const { keyword } = req.query;

        if (!keyword) {
            return res.status(400).json({
                success: false,
                message: 'Vui lòng nhập từ khóa tìm kiếm'
            });
        }

        const warehouses = await Warehouse.search(keyword);

        res.status(200).json({
            success: true,
            message: 'Tìm kiếm kho thành công',
            data: warehouses
        });
    } catch (error) {
        console.error('Error in searchWarehouses:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi tìm kiếm kho',
            error: error.message
        });
    }
};
