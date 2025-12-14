import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit2, Trash2, Package, Warehouse as WarehouseIcon, TrendingUp, AlertCircle, X, Eye, ArrowUpCircle, ArrowDownCircle, RefreshCw, BarChart3 } from 'lucide-react';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import { warehouseService } from '../../api/warehouseService';
import { warehouseInventoryService } from '../../api/warehouseInventoryService';
import { inventoryService } from '../../api/inventoryService';
import { productService } from '../../api/productService';
import { Warehouse } from '../../types/warehouse';
import { WarehouseInventory } from '../../types/warehouseInventory';
import { InventoryTransaction, InventoryTransactionType } from '../../types/inventory';
import { Product } from '../../types/product';

const MySwal = withReactContent(Swal);
const BACKEND_URL = 'http://localhost:5000';

const WarehouseAdmin = () => {
    const [activeTab, setActiveTab] = useState('warehouses');
    const [searchTerm, setSearchTerm] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showViewModal, setShowViewModal] = useState(false);
    const [showTransactionModal, setShowTransactionModal] = useState(false);

    // Warehouse states
    const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
    const [viewWarehouse, setViewWarehouse] = useState<Warehouse | null>(null);
    const [newWarehouse, setNewWarehouse] = useState({ name: '', address: '', employeeid: undefined as number | undefined });
    const [editWarehouse, setEditWarehouse] = useState<Partial<Warehouse>>({});

    // Inventory states
    const [selectedWarehouseId, setSelectedWarehouseId] = useState<number | null>(null);
    const [inventoryList, setInventoryList] = useState<WarehouseInventory[]>([]);
    const [lowStockProducts, setLowStockProducts] = useState<WarehouseInventory[]>([]);

    // Transaction states
    const [transactions, setTransactions] = useState<InventoryTransaction[]>([]);
    const [transactionType, setTransactionType] = useState<'all' | InventoryTransactionType>('all');
    const [products, setProducts] = useState<Product[]>([]);
    const [newTransaction, setNewTransaction] = useState({
        productid: 0,
        type: 'import' as InventoryTransactionType,
        quantity: 0,
        note: '',
        userid: 1, // TODO: Get from auth context
        supplierid: undefined as number | undefined,
        warehouseid: 0
    });

    // Statistics states
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [reportData, setReportData] = useState<any[]>([]);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Fetch warehouses
    const fetchWarehouses = async () => {
        try {
            setLoading(true);
            const response = await warehouseService.getAllWarehouses();
            if (response.success) {
                setWarehouses(response.data);
            }
        } catch (err) {
            setError('Không thể tải danh sách kho');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // Fetch inventory by warehouse
    const fetchInventoryByWarehouse = async (warehouseId: number) => {
        try {
            setLoading(true);
            const response = await warehouseInventoryService.getInventoryByWarehouse(warehouseId);
            if (response.success) {
                setInventoryList(response.data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // Fetch low stock products
    const fetchLowStockProducts = async () => {
        try {
            const response = await warehouseInventoryService.getLowStockProducts(10);
            if (response.success) {
                setLowStockProducts(response.data);
            }
        } catch (err) {
            console.error(err);
        }
    };

    // Fetch transactions
    const fetchTransactions = async () => {
        try {
            setLoading(true);
            const response = await inventoryService.getAllTransactions();
            if (response.success) {
                setTransactions(response.data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // Fetch products
    const fetchProducts = async () => {
        try {
            const response = await productService.getAllProducts(1, 1000);
            if (response.success) {
                setProducts(response.data);
            }
        } catch (err) {
            console.error(err);
        }
    };

    // Fetch report
    const fetchReport = async () => {
        if (!startDate || !endDate) {
            MySwal.fire({
                icon: 'warning',
                title: 'Thiếu thông tin',
                text: 'Vui lòng chọn khoảng thời gian',
                confirmButtonColor: '#2563eb'
            });
            return;
        }
        try {
            setLoading(true);
            const response = await inventoryService.getInventoryReport(startDate, endDate);
            if (response.success) {
                setReportData(response.data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWarehouses();
        fetchLowStockProducts();
        fetchProducts();
    }, []);

    useEffect(() => {
        if (activeTab === 'transactions') {
            fetchTransactions();
        }
    }, [activeTab]);

    useEffect(() => {
        if (selectedWarehouseId) {
            fetchInventoryByWarehouse(selectedWarehouseId);
        }
    }, [selectedWarehouseId]);

    // Handle create warehouse
    const handleCreateWarehouse = async () => {
        if (!newWarehouse.name) {
            MySwal.fire({
                icon: 'warning',
                title: 'Thiếu thông tin',
                text: 'Vui lòng nhập tên kho',
                confirmButtonColor: '#2563eb'
            });
            return;
        }

        try {
            const response = await warehouseService.createWarehouse(newWarehouse);
            if (response.success) {
                setShowAddModal(false);
                fetchWarehouses();
                setNewWarehouse({ name: '', address: '', employeeid: undefined });
                await MySwal.fire({
                    icon: 'success',
                    title: 'Thành công!',
                    text: 'Thêm kho thành công!',
                    confirmButtonColor: '#2563eb',
                    timer: 2000,
                    timerProgressBar: true,
                    showConfirmButton: false
                });
            }
        } catch (err) {
            MySwal.fire({
                icon: 'error',
                title: 'Lỗi!',
                text: 'Không thể thêm kho',
                confirmButtonColor: '#2563eb'
            });
        }
    };

    // Handle update warehouse
    const handleUpdateWarehouse = async () => {
        if (!editWarehouse.warehouseid) return;

        try {
            const response = await warehouseService.updateWarehouse(editWarehouse.warehouseid, editWarehouse);
            if (response.success) {
                setShowEditModal(false);
                fetchWarehouses();
                await MySwal.fire({
                    icon: 'success',
                    title: 'Thành công!',
                    text: 'Cập nhật kho thành công!',
                    confirmButtonColor: '#2563eb',
                    timer: 2000,
                    timerProgressBar: true,
                    showConfirmButton: false
                });
            }
        } catch (err) {
            MySwal.fire({
                icon: 'error',
                title: 'Lỗi!',
                text: 'Không thể cập nhật kho',
                confirmButtonColor: '#2563eb'
            });
        }
    };

    // Handle delete warehouse
    const handleDeleteWarehouse = async (id: number) => {
        const result = await MySwal.fire({
            title: 'Xác nhận xóa',
            html: `Bạn có chắc chắn muốn xóa kho này?<br><small class="text-red-600">Hành động này không thể hoàn tác!</small>`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Xóa',
            cancelButtonText: 'Hủy',
            reverseButtons: true
        });

        if (!result.isConfirmed) return;

        try {
            const response = await warehouseService.deleteWarehouse(id);
            if (response.success) {
                fetchWarehouses();
                await MySwal.fire({
                    icon: 'success',
                    title: 'Đã xóa!',
                    text: 'Xóa kho thành công!',
                    confirmButtonColor: '#2563eb',
                    timer: 2000,
                    timerProgressBar: true,
                    showConfirmButton: false
                });
            }
        } catch (err) {
            MySwal.fire({
                icon: 'error',
                title: 'Lỗi!',
                text: 'Không thể xóa kho',
                confirmButtonColor: '#2563eb'
            });
        }
    };

    // Handle create transaction
    const handleCreateTransaction = async () => {
        if (!newTransaction.productid || !newTransaction.quantity || !newTransaction.warehouseid) {
            MySwal.fire({
                icon: 'warning',
                title: 'Thiếu thông tin',
                text: 'Vui lòng điền đầy đủ thông tin',
                confirmButtonColor: '#2563eb'
            });
            return;
        }

        try {
            const response = await inventoryService.createTransaction(newTransaction);
            if (response.success) {
                setShowTransactionModal(false);
                fetchTransactions();
                if (selectedWarehouseId) {
                    fetchInventoryByWarehouse(selectedWarehouseId);
                }
                setNewTransaction({
                    productid: 0,
                    type: 'import',
                    quantity: 0,
                    note: '',
                    userid: 1,
                    supplierid: undefined,
                    warehouseid: 0
                });
                await MySwal.fire({
                    icon: 'success',
                    title: 'Thành công!',
                    text: 'Tạo giao dịch thành công!',
                    confirmButtonColor: '#2563eb',
                    timer: 2000,
                    timerProgressBar: true,
                    showConfirmButton: false
                });
            }
        } catch (err) {
            MySwal.fire({
                icon: 'error',
                title: 'Lỗi!',
                text: 'Không thể tạo giao dịch',
                confirmButtonColor: '#2563eb'
            });
        }
    };

    const handleViewClick = (warehouse: Warehouse) => {
        setViewWarehouse(warehouse);
        setShowViewModal(true);
    };

    const handleEditClick = (warehouse: Warehouse) => {
        setEditWarehouse(warehouse);
        setShowEditModal(true);
    };

    const filteredWarehouses = warehouses.filter(w =>
        w.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (w.address && w.address.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const filteredTransactions = transactionType === 'all'
        ? transactions
        : transactions.filter(t => t.type === transactionType);

    const totalWarehouses = warehouses.length;
    const totalInventoryValue = inventoryList.reduce((sum, item) => sum + (item.quantity * (item.product_price || 0)), 0);
    const lowStockCount = lowStockProducts.length;

    const stats = [
        { label: 'Tổng Số Kho', value: totalWarehouses.toString(), icon: WarehouseIcon, color: '#2563eb', bg: '#eff6ff' },
        { label: 'Giá Trị Tồn Kho', value: `${totalInventoryValue.toLocaleString('vi-VN')} VNĐ`, icon: TrendingUp, color: '#16a34a', bg: '#dcfce7' },
        { label: 'Sắp Hết Hàng', value: lowStockCount.toString(), icon: AlertCircle, color: '#ef4444', bg: '#fee2e2' },
        { label: 'Tổng Giao Dịch', value: transactions.length.toString(), icon: BarChart3, color: '#f97316', bg: '#ffedd5' },
    ];

    const tabs = [
        { id: 'warehouses', label: 'Danh sách kho', icon: WarehouseIcon },
        { id: 'inventory', label: 'Tồn kho', icon: Package },
        { id: 'transactions', label: 'Giao dịch', icon: RefreshCw },
        { id: 'statistics', label: 'Thống kê', icon: BarChart3 },
    ];

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
            {/* Header */}
            <div style={{ backgroundColor: 'white', borderBottom: '1px solid #e5e7eb', padding: '24px' }}>
                <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
                    <div style={{ marginBottom: '16px' }}>
                        <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1f2937', margin: '0 0 8px 0' }}>Quản Lý Kho</h1>
                        <p style={{ color: '#6b7280', margin: 0 }}>Quản lý kho hàng, tồn kho và giao dịch nhập xuất</p>
                    </div>

                    {/* Tabs */}
                    <div style={{ display: 'flex', gap: '8px', borderBottom: '2px solid #e5e7eb', marginTop: '20px' }}>
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                style={{
                                    padding: '12px 20px',
                                    backgroundColor: 'transparent',
                                    border: 'none',
                                    borderBottom: activeTab === tab.id ? '2px solid #2563eb' : '2px solid transparent',
                                    color: activeTab === tab.id ? '#2563eb' : '#6b7280',
                                    cursor: 'pointer',
                                    fontSize: '14px',
                                    fontWeight: 600,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    marginBottom: '-2px',
                                    transition: 'all 0.2s'
                                }}
                                onMouseEnter={(e) => {
                                    if (activeTab !== tab.id) {
                                        e.currentTarget.style.color = '#2563eb';
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    if (activeTab !== tab.id) {
                                        e.currentTarget.style.color = '#6b7280';
                                    }
                                }}
                            >
                                <tab.icon size={18} />
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Content */}
            <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '24px' }}>
                {/* Statistics Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px', marginBottom: '24px' }}>
                    {stats.map((stat, index) => (
                        <div key={index} style={{ backgroundColor: 'white', padding: '20px', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div>
                                    <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '8px' }}>{stat.label}</div>
                                    <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#1f2937' }}>{stat.value}</div>
                                </div>
                                <div style={{ width: '56px', height: '56px', backgroundColor: stat.bg, borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <stat.icon size={28} style={{ color: stat.color }} />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Tab Content */}
                {activeTab === 'warehouses' && (
                    <div>
                        {/* Search and Add */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', marginBottom: '20px', flexWrap: 'wrap' }}>
                            <div style={{ position: 'relative', flex: 1, maxWidth: '400px' }}>
                                <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} size={20} />
                                <input
                                    type="text"
                                    placeholder="Tìm kiếm kho..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    style={{ width: '100%', paddingLeft: '44px', paddingRight: '16px', paddingTop: '10px', paddingBottom: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', outline: 'none', fontSize: '14px' }}
                                />
                            </div>
                            <button
                                onClick={() => setShowAddModal(true)}
                                style={{ padding: '10px 20px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: 500, transition: 'background-color 0.2s' }}
                                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1d4ed8'}
                                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
                            >
                                <Plus size={20} />Thêm Kho
                            </button>
                        </div>

                        {/* Warehouse Table */}
                        <div style={{ backgroundColor: 'white', borderRadius: '12px', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                    <thead>
                                        <tr style={{ backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                                            <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Tên Kho</th>
                                            <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Địa Chỉ</th>
                                            <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Người Quản Lý</th>
                                            <th style={{ padding: '16px', textAlign: 'center', fontSize: '13px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Thao Tác</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {loading ? (
                                            <tr><td colSpan={4} style={{ padding: '40px', textAlign: 'center', color: '#6b7280' }}>Đang tải dữ liệu...</td></tr>
                                        ) : filteredWarehouses.length === 0 ? (
                                            <tr><td colSpan={4} style={{ padding: '40px', textAlign: 'center', color: '#6b7280' }}>Không tìm thấy kho nào</td></tr>
                                        ) : (
                                            filteredWarehouses.map((warehouse) => (
                                                <tr key={warehouse.warehouseid} style={{ borderBottom: '1px solid #e5e7eb', transition: 'background-color 0.2s' }}
                                                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
                                                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}>
                                                    <td style={{ padding: '16px' }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                            <div style={{ width: '48px', height: '48px', backgroundColor: '#eff6ff', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                                <WarehouseIcon size={24} color="#2563eb" />
                                                            </div>
                                                            <div>
                                                                <div style={{ fontWeight: 600, color: '#1f2937', fontSize: '14px' }}>{warehouse.name}</div>
                                                                <div style={{ fontSize: '13px', color: '#6b7280' }}>ID: #{warehouse.warehouseid}</div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td style={{ padding: '16px', fontSize: '14px', color: '#4b5563' }}>{warehouse.address || 'N/A'}</td>
                                                    <td style={{ padding: '16px', fontSize: '14px', color: '#4b5563' }}>{warehouse.employee_name || 'N/A'}</td>
                                                    <td style={{ padding: '16px' }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                                            <button onClick={() => handleViewClick(warehouse)}
                                                                style={{ padding: '8px', backgroundColor: '#f0fdf4', border: 'none', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background-color 0.2s' }}
                                                                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#dcfce7'}
                                                                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#f0fdf4'}>
                                                                <Eye size={16} style={{ color: '#16a34a' }} />
                                                            </button>
                                                            <button onClick={() => handleEditClick(warehouse)}
                                                                style={{ padding: '8px', backgroundColor: '#eff6ff', border: 'none', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background-color 0.2s' }}
                                                                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#dbeafe'}
                                                                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#eff6ff'}>
                                                                <Edit2 size={16} style={{ color: '#2563eb' }} />
                                                            </button>
                                                            <button onClick={() => handleDeleteWarehouse(warehouse.warehouseid)}
                                                                style={{ padding: '8px', backgroundColor: '#fee2e2', border: 'none', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background-color 0.2s' }}
                                                                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fecaca'}
                                                                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#fee2e2'}>
                                                                <Trash2 size={16} style={{ color: '#ef4444' }} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'inventory' && (
                    <div>
                        {/* Warehouse Selector */}
                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Chọn kho</label>
                            <select
                                value={selectedWarehouseId || ''}
                                onChange={(e) => setSelectedWarehouseId(Number(e.target.value))}
                                style={{ width: '100%', maxWidth: '400px', padding: '10px 16px', border: '1px solid #e5e7eb', borderRadius: '8px', backgroundColor: 'white', fontSize: '14px', cursor: 'pointer', outline: 'none' }}
                            >
                                <option value="">Chọn kho...</option>
                                {warehouses.map(w => (
                                    <option key={w.warehouseid} value={w.warehouseid}>{w.name}</option>
                                ))}
                            </select>
                        </div>

                        {/* Inventory Table */}
                        {selectedWarehouseId && (
                            <div style={{ backgroundColor: 'white', borderRadius: '12px', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
                                <div style={{ overflowX: 'auto' }}>
                                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                        <thead>
                                            <tr style={{ backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                                                <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Sản Phẩm</th>
                                                <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Danh Mục</th>
                                                <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Số Lượng</th>
                                                <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Giá Trị</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {loading ? (
                                                <tr><td colSpan={4} style={{ padding: '40px', textAlign: 'center', color: '#6b7280' }}>Đang tải dữ liệu...</td></tr>
                                            ) : inventoryList.length === 0 ? (
                                                <tr><td colSpan={4} style={{ padding: '40px', textAlign: 'center', color: '#6b7280' }}>Không có sản phẩm nào trong kho</td></tr>
                                            ) : (
                                                inventoryList.map((item) => (
                                                    <tr key={item.wh_inventoryid} style={{ borderBottom: '1px solid #e5e7eb', backgroundColor: item.quantity <= 10 ? '#fef2f2' : 'white', transition: 'background-color 0.2s' }}
                                                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = item.quantity <= 10 ? '#fee2e2' : '#f9fafb'}
                                                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = item.quantity <= 10 ? '#fef2f2' : 'white'}>
                                                        <td style={{ padding: '16px' }}>
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                                <div style={{ width: '48px', height: '48px', backgroundColor: '#f3f4f6', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                                    <Package size={24} color="#9ca3af" />
                                                                </div>
                                                                <div>
                                                                    <div style={{ fontWeight: 600, color: '#1f2937', fontSize: '14px' }}>{item.product_name}</div>
                                                                    <div style={{ fontSize: '13px', color: '#6b7280' }}>ID: #{item.productid}</div>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td style={{ padding: '16px', fontSize: '14px', color: '#4b5563' }}>{item.category_name || 'N/A'}</td>
                                                        <td style={{ padding: '16px' }}>
                                                            <span style={{
                                                                fontSize: '14px',
                                                                fontWeight: 600,
                                                                color: item.quantity <= 10 ? '#ef4444' : '#1f2937',
                                                                padding: '4px 8px',
                                                                backgroundColor: item.quantity <= 10 ? '#fee2e2' : '#f3f4f6',
                                                                borderRadius: '6px'
                                                            }}>
                                                                {item.quantity} {item.product_unit || 'đơn vị'}
                                                            </span>
                                                        </td>
                                                        <td style={{ padding: '16px', fontSize: '14px', fontWeight: 600, color: '#1f2937' }}>
                                                            {((item.product_price || 0) * item.quantity).toLocaleString('vi-VN')} VNĐ
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'transactions' && (
                    <div>
                        {/* Filter and Add */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', marginBottom: '20px', flexWrap: 'wrap' }}>
                            <select
                                value={transactionType}
                                onChange={(e) => setTransactionType(e.target.value as any)}
                                style={{ padding: '10px 16px', border: '1px solid #e5e7eb', borderRadius: '8px', backgroundColor: 'white', fontSize: '14px', cursor: 'pointer', outline: 'none' }}
                            >
                                <option value="all">Tất cả giao dịch</option>
                                <option value="import">Nhập kho</option>
                                <option value="export">Xuất kho</option>
                                <option value="adjust">Điều chỉnh</option>
                            </select>
                            <button
                                onClick={() => setShowTransactionModal(true)}
                                style={{ padding: '10px 20px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: 500, transition: 'background-color 0.2s' }}
                                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1d4ed8'}
                                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
                            >
                                <Plus size={20} />Tạo Giao Dịch
                            </button>
                        </div>

                        {/* Transaction Table */}
                        <div style={{ backgroundColor: 'white', borderRadius: '12px', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                    <thead>
                                        <tr style={{ backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                                            <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Loại</th>
                                            <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Sản Phẩm</th>
                                            <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Số Lượng</th>
                                            <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Người Thực Hiện</th>
                                            <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Thời Gian</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {loading ? (
                                            <tr><td colSpan={5} style={{ padding: '40px', textAlign: 'center', color: '#6b7280' }}>Đang tải dữ liệu...</td></tr>
                                        ) : filteredTransactions.length === 0 ? (
                                            <tr><td colSpan={5} style={{ padding: '40px', textAlign: 'center', color: '#6b7280' }}>Không có giao dịch nào</td></tr>
                                        ) : (
                                            filteredTransactions.map((transaction) => (
                                                <tr key={transaction.inventoryid} style={{ borderBottom: '1px solid #e5e7eb', transition: 'background-color 0.2s' }}
                                                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
                                                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}>
                                                    <td style={{ padding: '16px' }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                            {transaction.type === 'import' && <ArrowUpCircle size={20} color="#16a34a" />}
                                                            {transaction.type === 'export' && <ArrowDownCircle size={20} color="#ef4444" />}
                                                            {transaction.type === 'adjust' && <RefreshCw size={20} color="#f97316" />}
                                                            <span style={{
                                                                fontSize: '13px',
                                                                fontWeight: 500,
                                                                color: transaction.type === 'import' ? '#16a34a' : transaction.type === 'export' ? '#ef4444' : '#f97316',
                                                                backgroundColor: transaction.type === 'import' ? '#dcfce7' : transaction.type === 'export' ? '#fee2e2' : '#ffedd5',
                                                                padding: '4px 8px',
                                                                borderRadius: '6px'
                                                            }}>
                                                                {transaction.type === 'import' ? 'Nhập kho' : transaction.type === 'export' ? 'Xuất kho' : 'Điều chỉnh'}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td style={{ padding: '16px', fontSize: '14px', fontWeight: 500, color: '#1f2937' }}>{transaction.product_name}</td>
                                                    <td style={{ padding: '16px', fontSize: '14px', fontWeight: 600, color: '#1f2937' }}>
                                                        {transaction.quantity} {transaction.product_unit || 'đơn vị'}
                                                    </td>
                                                    <td style={{ padding: '16px', fontSize: '14px', color: '#4b5563' }}>{transaction.user_name || 'N/A'}</td>
                                                    <td style={{ padding: '16px', fontSize: '14px', color: '#6b7280' }}>
                                                        {new Date(transaction.createdat).toLocaleString('vi-VN')}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'statistics' && (
                    <div>
                        {/* Date Range Selector */}
                        <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '12px', border: '1px solid #e5e7eb', marginBottom: '20px' }}>
                            <h3 style={{ fontSize: '18px', fontWeight: 600, color: '#1f2937', marginBottom: '16px' }}>Báo Cáo Nhập Xuất Kho</h3>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '12px', alignItems: 'end' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Từ ngày</label>
                                    <input
                                        type="date"
                                        value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                        style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Đến ngày</label>
                                    <input
                                        type="date"
                                        value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                        style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px' }}
                                    />
                                </div>
                                <button
                                    onClick={fetchReport}
                                    style={{ padding: '10px 20px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: 500, transition: 'background-color 0.2s' }}
                                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1d4ed8'}
                                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
                                >
                                    Xem Báo Cáo
                                </button>
                            </div>
                        </div>

                        {/* Report Table */}
                        {reportData.length > 0 && (
                            <div style={{ backgroundColor: 'white', borderRadius: '12px', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
                                <div style={{ overflowX: 'auto' }}>
                                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                        <thead>
                                            <tr style={{ backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                                                <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Sản Phẩm</th>
                                                <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Tổng Nhập</th>
                                                <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Tổng Xuất</th>
                                                <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Điều Chỉnh</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {reportData.map((item, index) => (
                                                <tr key={index} style={{ borderBottom: '1px solid #e5e7eb', transition: 'background-color 0.2s' }}
                                                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
                                                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}>
                                                    <td style={{ padding: '16px', fontSize: '14px', fontWeight: 500, color: '#1f2937' }}>{item.product_name}</td>
                                                    <td style={{ padding: '16px', fontSize: '14px', color: '#16a34a', fontWeight: 600 }}>+{item.total_import}</td>
                                                    <td style={{ padding: '16px', fontSize: '14px', color: '#ef4444', fontWeight: 600 }}>-{item.total_export}</td>
                                                    <td style={{ padding: '16px', fontSize: '14px', color: '#f97316', fontWeight: 600 }}>{item.total_adjust}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Add Warehouse Modal */}
            {showAddModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }} onClick={() => setShowAddModal(false)}>
                    <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '24px', maxWidth: '500px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
                        <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '20px', color: '#1f2937' }}>Thêm Kho Mới</h2>

                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Tên kho *</label>
                            <input
                                type="text"
                                value={newWarehouse.name}
                                onChange={(e) => setNewWarehouse({ ...newWarehouse, name: e.target.value })}
                                style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px' }}
                            />
                        </div>

                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Địa chỉ</label>
                            <input
                                type="text"
                                value={newWarehouse.address}
                                onChange={(e) => setNewWarehouse({ ...newWarehouse, address: e.target.value })}
                                style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px' }}
                            />
                        </div>

                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>ID Nhân viên quản lý</label>
                            <input
                                type="number"
                                value={newWarehouse.employeeid || ''}
                                onChange={(e) => setNewWarehouse({ ...newWarehouse, employeeid: e.target.value ? Number(e.target.value) : undefined })}
                                style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px' }}
                            />
                        </div>

                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                            <button
                                onClick={() => setShowAddModal(false)}
                                style={{ padding: '10px 20px', backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: 500 }}
                            >
                                Hủy
                            </button>
                            <button
                                onClick={handleCreateWarehouse}
                                style={{ padding: '10px 20px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: 500 }}
                            >
                                Thêm Kho
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Warehouse Modal */}
            {showEditModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }} onClick={() => setShowEditModal(false)}>
                    <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '24px', maxWidth: '500px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
                        <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '20px', color: '#1f2937' }}>Chỉnh Sửa Kho</h2>

                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Tên kho *</label>
                            <input
                                type="text"
                                value={editWarehouse.name || ''}
                                onChange={(e) => setEditWarehouse({ ...editWarehouse, name: e.target.value })}
                                style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px' }}
                            />
                        </div>

                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Địa chỉ</label>
                            <input
                                type="text"
                                value={editWarehouse.address || ''}
                                onChange={(e) => setEditWarehouse({ ...editWarehouse, address: e.target.value })}
                                style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px' }}
                            />
                        </div>

                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>ID Nhân viên quản lý</label>
                            <input
                                type="number"
                                value={editWarehouse.employeeid || ''}
                                onChange={(e) => setEditWarehouse({ ...editWarehouse, employeeid: e.target.value ? Number(e.target.value) : undefined })}
                                style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px' }}
                            />
                        </div>

                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                            <button
                                onClick={() => setShowEditModal(false)}
                                style={{ padding: '10px 20px', backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: 500 }}
                            >
                                Hủy
                            </button>
                            <button
                                onClick={handleUpdateWarehouse}
                                style={{ padding: '10px 20px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: 500 }}
                            >
                                Cập Nhật
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* View Warehouse Modal */}
            {showViewModal && viewWarehouse && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }} onClick={() => setShowViewModal(false)}>
                    <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '24px', maxWidth: '500px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>Chi Tiết Kho</h2>
                            <button onClick={() => setShowViewModal(false)} style={{ padding: '8px', backgroundColor: '#f3f4f6', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                                <X size={20} color="#6b7280" />
                            </button>
                        </div>

                        <div style={{ marginBottom: '16px' }}>
                            <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '4px' }}>Tên kho</div>
                            <div style={{ fontSize: '16px', fontWeight: 600, color: '#1f2937' }}>{viewWarehouse.name}</div>
                        </div>

                        <div style={{ marginBottom: '16px' }}>
                            <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '4px' }}>Địa chỉ</div>
                            <div style={{ fontSize: '15px', color: '#1f2937' }}>{viewWarehouse.address || 'N/A'}</div>
                        </div>

                        <div style={{ marginBottom: '16px' }}>
                            <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '4px' }}>Người quản lý</div>
                            <div style={{ fontSize: '15px', color: '#1f2937' }}>{viewWarehouse.employee_name || 'N/A'}</div>
                        </div>

                        <div style={{ marginBottom: '16px' }}>
                            <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '4px' }}>ID Kho</div>
                            <div style={{ fontSize: '15px', color: '#1f2937' }}>#{viewWarehouse.warehouseid}</div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #e5e7eb', paddingTop: '16px' }}>
                            <button
                                onClick={() => setShowViewModal(false)}
                                style={{ padding: '10px 20px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: 500 }}
                            >
                                Đóng
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Transaction Modal */}
            {showTransactionModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }} onClick={() => setShowTransactionModal(false)}>
                    <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '24px', maxWidth: '500px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
                        <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '20px', color: '#1f2937' }}>Tạo Giao Dịch Mới</h2>

                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Loại giao dịch *</label>
                            <select
                                value={newTransaction.type}
                                onChange={(e) => setNewTransaction({ ...newTransaction, type: e.target.value as InventoryTransactionType })}
                                style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', backgroundColor: 'white' }}
                            >
                                <option value="import">Nhập kho</option>
                                <option value="export">Xuất kho</option>
                                <option value="adjust">Điều chỉnh</option>
                            </select>
                        </div>

                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Kho *</label>
                            <select
                                value={newTransaction.warehouseid || ''}
                                onChange={(e) => setNewTransaction({ ...newTransaction, warehouseid: Number(e.target.value) })}
                                style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', backgroundColor: 'white' }}
                            >
                                <option value="">Chọn kho...</option>
                                {warehouses.map(w => (
                                    <option key={w.warehouseid} value={w.warehouseid}>{w.name}</option>
                                ))}
                            </select>
                        </div>

                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Sản phẩm *</label>
                            <select
                                value={newTransaction.productid || ''}
                                onChange={(e) => setNewTransaction({ ...newTransaction, productid: Number(e.target.value) })}
                                style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', backgroundColor: 'white' }}
                            >
                                <option value="">Chọn sản phẩm...</option>
                                {products.map(p => (
                                    <option key={p.productid} value={p.productid}>{p.name}</option>
                                ))}
                            </select>
                        </div>

                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Số lượng *</label>
                            <input
                                type="number"
                                value={newTransaction.quantity || ''}
                                onChange={(e) => setNewTransaction({ ...newTransaction, quantity: Number(e.target.value) })}
                                style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px' }}
                            />
                        </div>

                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Ghi chú</label>
                            <textarea
                                value={newTransaction.note}
                                onChange={(e) => setNewTransaction({ ...newTransaction, note: e.target.value })}
                                rows={3}
                                style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', resize: 'vertical' }}
                            />
                        </div>

                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                            <button
                                onClick={() => setShowTransactionModal(false)}
                                style={{ padding: '10px 20px', backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: 500 }}
                            >
                                Hủy
                            </button>
                            <button
                                onClick={handleCreateTransaction}
                                style={{ padding: '10px 20px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: 500 }}
                            >
                                Tạo Giao Dịch
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default WarehouseAdmin;
