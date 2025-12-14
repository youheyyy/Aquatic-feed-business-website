# API Documentation - Warehouse Management System

## Base URL
```
http://localhost:5000/api
```

---

## 1. WAREHOUSE APIs

### 1.1 Lấy tất cả kho
**Endpoint:** `GET /warehouses`

**Response:**
```json
{
  "success": true,
  "message": "Lấy danh sách kho thành công",
  "data": [
    {
      "warehouseid": 1,
      "name": "Kho Hà Nội",
      "address": "123 Đường ABC, Hà Nội",
      "managerid": 5,
      "manager_name": "Nguyễn Văn A",
      "is_deleted": false
    }
  ]
}
```

---

### 1.2 Lấy kho theo ID
**Endpoint:** `GET /warehouses/:id`

**Parameters:**
- `id` (path) - ID của kho

**Response:**
```json
{
  "success": true,
  "message": "Lấy thông tin kho thành công",
  "data": {
    "warehouseid": 1,
    "name": "Kho Hà Nội",
    "address": "123 Đường ABC, Hà Nội",
    "managerid": 5,
    "manager_name": "Nguyễn Văn A",
    "manager_email": "nguyenvana@example.com",
    "is_deleted": false
  }
}
```

---

### 1.3 Tạo kho mới
**Endpoint:** `POST /warehouses`

**Request Body:**
```json
{
  "name": "Kho Hồ Chí Minh",
  "address": "456 Đường XYZ, TP.HCM",
  "managerid": 7
}
```

**Response:**
```json
{
  "success": true,
  "message": "Tạo kho thành công",
  "data": {
    "warehouseid": 2,
    "name": "Kho Hồ Chí Minh",
    "address": "456 Đường XYZ, TP.HCM",
    "managerid": 7,
    "is_deleted": false
  }
}
```

---

### 1.4 Cập nhật kho
**Endpoint:** `PUT /warehouses/:id`

**Parameters:**
- `id` (path) - ID của kho

**Request Body:**
```json
{
  "name": "Kho Hồ Chí Minh - Chi nhánh 1",
  "address": "789 Đường DEF, TP.HCM",
  "managerid": 8
}
```

**Response:**
```json
{
  "success": true,
  "message": "Cập nhật kho thành công",
  "data": {
    "warehouseid": 2,
    "name": "Kho Hồ Chí Minh - Chi nhánh 1",
    "address": "789 Đường DEF, TP.HCM",
    "managerid": 8,
    "is_deleted": false
  }
}
```

---

### 1.5 Xóa kho (Soft Delete)
**Endpoint:** `DELETE /warehouses/:id`

**Parameters:**
- `id` (path) - ID của kho

**Response:**
```json
{
  "success": true,
  "message": "Xóa kho thành công"
}
```

---

### 1.6 Lấy kho theo người quản lý
**Endpoint:** `GET /warehouses/manager/:managerid`

**Parameters:**
- `managerid` (path) - ID của người quản lý

**Response:**
```json
{
  "success": true,
  "message": "Lấy danh sách kho theo người quản lý thành công",
  "data": [
    {
      "warehouseid": 1,
      "name": "Kho Hà Nội",
      "address": "123 Đường ABC, Hà Nội",
      "managerid": 5,
      "is_deleted": false
    }
  ]
}
```

---

### 1.7 Tìm kiếm kho
**Endpoint:** `GET /warehouses/search?keyword=...`

**Query Parameters:**
- `keyword` (string) - Từ khóa tìm kiếm (tên hoặc địa chỉ kho)

**Response:**
```json
{
  "success": true,
  "message": "Tìm kiếm kho thành công",
  "data": [
    {
      "warehouseid": 1,
      "name": "Kho Hà Nội",
      "address": "123 Đường ABC, Hà Nội",
      "managerid": 5,
      "manager_name": "Nguyễn Văn A",
      "is_deleted": false
    }
  ]
}
```

---

## 2. WAREHOUSE INVENTORY APIs

### 2.1 Lấy tất cả tồn kho
**Endpoint:** `GET /warehouse-inventory`

**Response:**
```json
{
  "success": true,
  "message": "Lấy danh sách tồn kho thành công",
  "data": [
    {
      "wh_inventoryid": 1,
      "warehouseid": 1,
      "warehouse_name": "Kho Hà Nội",
      "productid": 10,
      "product_name": "Thức ăn cá tra",
      "product_price": 150000,
      "category_name": "Thức ăn cá",
      "quantity": 500
    }
  ]
}
```

---

### 2.2 Lấy tồn kho theo kho
**Endpoint:** `GET /warehouse-inventory/warehouse/:warehouseid`

**Parameters:**
- `warehouseid` (path) - ID của kho

**Response:**
```json
{
  "success": true,
  "message": "Lấy tồn kho theo kho thành công",
  "data": [
    {
      "wh_inventoryid": 1,
      "warehouseid": 1,
      "productid": 10,
      "product_name": "Thức ăn cá tra",
      "product_price": 150000,
      "product_unit": "kg",
      "category_name": "Thức ăn cá",
      "quantity": 500
    }
  ]
}
```

---

### 2.3 Lấy tồn kho theo sản phẩm
**Endpoint:** `GET /warehouse-inventory/product/:productid`

**Parameters:**
- `productid` (path) - ID của sản phẩm

**Response:**
```json
{
  "success": true,
  "message": "Lấy tồn kho theo sản phẩm thành công",
  "data": [
    {
      "wh_inventoryid": 1,
      "warehouseid": 1,
      "warehouse_name": "Kho Hà Nội",
      "warehouse_address": "123 Đường ABC, Hà Nội",
      "productid": 10,
      "quantity": 500
    }
  ]
}
```

---

### 2.4 Lấy sản phẩm sắp hết hàng
**Endpoint:** `GET /warehouse-inventory/low-stock?threshold=...`

**Query Parameters:**
- `threshold` (number, optional) - Ngưỡng cảnh báo (mặc định: 10)

**Response:**
```json
{
  "success": true,
  "message": "Lấy danh sách sản phẩm sắp hết hàng thành công",
  "data": [
    {
      "wh_inventoryid": 5,
      "warehouseid": 1,
      "warehouse_name": "Kho Hà Nội",
      "productid": 15,
      "product_name": "Thức ăn tôm",
      "product_price": 200000,
      "category_name": "Thức ăn tôm",
      "quantity": 8
    }
  ]
}
```

---

### 2.5 Cập nhật số lượng tồn kho
**Endpoint:** `PUT /warehouse-inventory/:warehouseid/:productid`

**Parameters:**
- `warehouseid` (path) - ID của kho
- `productid` (path) - ID của sản phẩm

**Request Body:**
```json
{
  "quantityChange": 100
}
```
*Note: quantityChange có thể là số dương (tăng) hoặc số âm (giảm)*

**Response:**
```json
{
  "success": true,
  "message": "Cập nhật tồn kho thành công",
  "data": {
    "wh_inventoryid": 1,
    "warehouseid": 1,
    "productid": 10,
    "quantity": 600
  }
}
```

---

### 2.6 Lấy tổng tồn kho của sản phẩm
**Endpoint:** `GET /warehouse-inventory/product/:productid/total`

**Parameters:**
- `productid` (path) - ID của sản phẩm

**Response:**
```json
{
  "success": true,
  "message": "Lấy tổng tồn kho thành công",
  "data": {
    "productid": 10,
    "product_name": "Thức ăn cá tra",
    "total_quantity": 1500
  }
}
```

---

### 2.7 Lấy thống kê tồn kho theo kho
**Endpoint:** `GET /warehouse-inventory/warehouse/:warehouseid/stats`

**Parameters:**
- `warehouseid` (path) - ID của kho

**Response:**
```json
{
  "success": true,
  "message": "Lấy thống kê kho thành công",
  "data": {
    "total_products": 25,
    "total_quantity": 5000,
    "total_value": 75000000
  }
}
```

---

## 3. INVENTORY TRANSACTION APIs

### 3.1 Lấy tất cả giao dịch kho
**Endpoint:** `GET /inventory`

**Response:**
```json
{
  "success": true,
  "message": "Lấy danh sách giao dịch kho thành công",
  "data": [
    {
      "inventoryid": 1,
      "productid": 10,
      "product_name": "Thức ăn cá tra",
      "product_unit": "kg",
      "type": "import",
      "quantity": 100,
      "remaining_quantity": 600,
      "note": "Nhập hàng từ nhà cung cấp ABC",
      "createdat": "2025-12-13T00:00:00.000Z",
      "userid": 1,
      "user_name": "admin",
      "supplierid": 3,
      "supplier_name": "Công ty TNHH ABC",
      "is_deleted": false
    }
  ]
}
```

---

### 3.2 Lấy giao dịch theo ID
**Endpoint:** `GET /inventory/:id`

**Parameters:**
- `id` (path) - ID của giao dịch

**Response:**
```json
{
  "success": true,
  "message": "Lấy thông tin giao dịch thành công",
  "data": {
    "inventoryid": 1,
    "productid": 10,
    "product_name": "Thức ăn cá tra",
    "product_unit": "kg",
    "type": "import",
    "quantity": 100,
    "remaining_quantity": 600,
    "note": "Nhập hàng từ nhà cung cấp ABC",
    "createdat": "2025-12-13T00:00:00.000Z",
    "userid": 1,
    "user_name": "admin",
    "user_email": "admin@example.com",
    "supplierid": 3,
    "supplier_name": "Công ty TNHH ABC",
    "supplier_contact": "Nguyễn Văn B",
    "is_deleted": false
  }
}
```

---

### 3.3 Tạo giao dịch mới (Nhập/Xuất/Điều chỉnh kho)
**Endpoint:** `POST /inventory`

**Request Body (Nhập kho):**
```json
{
  "productid": 10,
  "type": "import",
  "quantity": 100,
  "note": "Nhập hàng từ nhà cung cấp ABC",
  "userid": 1,
  "supplierid": 3,
  "warehouseid": 1
}
```

**Request Body (Xuất kho):**
```json
{
  "productid": 10,
  "type": "export",
  "quantity": 50,
  "note": "Xuất hàng cho đơn hàng #123",
  "userid": 1,
  "warehouseid": 1
}
```

**Request Body (Điều chỉnh kho):**
```json
{
  "productid": 10,
  "type": "adjust",
  "quantity": 20,
  "note": "Điều chỉnh do kiểm kê",
  "userid": 1,
  "warehouseid": 1
}
```

**Response:**
```json
{
  "success": true,
  "message": "Nhập kho thành công",
  "data": {
    "inventoryid": 10,
    "productid": 10,
    "type": "import",
    "quantity": 100,
    "remaining_quantity": 700,
    "note": "Nhập hàng từ nhà cung cấp ABC",
    "createdat": "2025-12-13T01:00:00.000Z",
    "userid": 1,
    "supplierid": 3,
    "is_deleted": false
  }
}
```

---

### 3.4 Lấy giao dịch theo sản phẩm
**Endpoint:** `GET /inventory/product/:productid`

**Parameters:**
- `productid` (path) - ID của sản phẩm

**Response:**
```json
{
  "success": true,
  "message": "Lấy lịch sử giao dịch theo sản phẩm thành công",
  "data": [
    {
      "inventoryid": 1,
      "productid": 10,
      "type": "import",
      "quantity": 100,
      "remaining_quantity": 600,
      "note": "Nhập hàng từ nhà cung cấp ABC",
      "createdat": "2025-12-13T00:00:00.000Z",
      "userid": 1,
      "user_name": "admin",
      "supplierid": 3,
      "supplier_name": "Công ty TNHH ABC",
      "is_deleted": false
    }
  ]
}
```

---

### 3.5 Lấy giao dịch theo loại
**Endpoint:** `GET /inventory/type/:type`

**Parameters:**
- `type` (path) - Loại giao dịch: `import`, `export`, hoặc `adjust`

**Response:**
```json
{
  "success": true,
  "message": "Lấy giao dịch theo loại thành công",
  "data": [
    {
      "inventoryid": 1,
      "productid": 10,
      "product_name": "Thức ăn cá tra",
      "type": "import",
      "quantity": 100,
      "remaining_quantity": 600,
      "note": "Nhập hàng từ nhà cung cấp ABC",
      "createdat": "2025-12-13T00:00:00.000Z",
      "userid": 1,
      "user_name": "admin",
      "supplierid": 3,
      "supplier_name": "Công ty TNHH ABC",
      "is_deleted": false
    }
  ]
}
```

---

### 3.6 Lấy giao dịch theo khoảng thời gian
**Endpoint:** `GET /inventory/date-range?startDate=...&endDate=...`

**Query Parameters:**
- `startDate` (string) - Ngày bắt đầu (format: YYYY-MM-DD)
- `endDate` (string) - Ngày kết thúc (format: YYYY-MM-DD)

**Response:**
```json
{
  "success": true,
  "message": "Lấy giao dịch theo khoảng thời gian thành công",
  "data": [
    {
      "inventoryid": 1,
      "productid": 10,
      "product_name": "Thức ăn cá tra",
      "type": "import",
      "quantity": 100,
      "remaining_quantity": 600,
      "note": "Nhập hàng từ nhà cung cấp ABC",
      "createdat": "2025-12-13T00:00:00.000Z",
      "userid": 1,
      "user_name": "admin",
      "supplierid": 3,
      "supplier_name": "Công ty TNHH ABC",
      "is_deleted": false
    }
  ]
}
```

---

### 3.7 Xóa giao dịch (Soft Delete)
**Endpoint:** `DELETE /inventory/:id`

**Parameters:**
- `id` (path) - ID của giao dịch

**Response:**
```json
{
  "success": true,
  "message": "Xóa giao dịch thành công"
}
```

---

### 3.8 Lấy tồn kho hiện tại của sản phẩm
**Endpoint:** `GET /inventory/product/:productid/stock`

**Parameters:**
- `productid` (path) - ID của sản phẩm

**Response:**
```json
{
  "success": true,
  "message": "Lấy tồn kho hiện tại thành công",
  "data": {
    "productid": 10,
    "product_name": "Thức ăn cá tra",
    "current_stock": 600
  }
}
```

---

### 3.9 Lấy báo cáo nhập xuất kho
**Endpoint:** `GET /inventory/report?startDate=...&endDate=...`

**Query Parameters:**
- `startDate` (string) - Ngày bắt đầu (format: YYYY-MM-DD)
- `endDate` (string) - Ngày kết thúc (format: YYYY-MM-DD)

**Response:**
```json
{
  "success": true,
  "message": "Lấy báo cáo nhập xuất kho thành công",
  "data": [
    {
      "productid": 10,
      "product_name": "Thức ăn cá tra",
      "total_import": 500,
      "total_export": 200,
      "total_adjust": 50
    },
    {
      "productid": 15,
      "product_name": "Thức ăn tôm",
      "total_import": 300,
      "total_export": 150,
      "total_adjust": 0
    }
  ]
}
```

---

## Tổng kết API Endpoints

### Warehouse (7 endpoints)
1. `GET /api/warehouses` - Lấy tất cả kho
2. `GET /api/warehouses/:id` - Lấy kho theo ID
3. `POST /api/warehouses` - Tạo kho mới
4. `PUT /api/warehouses/:id` - Cập nhật kho
5. `DELETE /api/warehouses/:id` - Xóa kho
6. `GET /api/warehouses/manager/:managerid` - Lấy kho theo người quản lý
7. `GET /api/warehouses/search` - Tìm kiếm kho

### Warehouse Inventory (7 endpoints)
1. `GET /api/warehouse-inventory` - Lấy tất cả tồn kho
2. `GET /api/warehouse-inventory/warehouse/:warehouseid` - Lấy tồn kho theo kho
3. `GET /api/warehouse-inventory/product/:productid` - Lấy tồn kho theo sản phẩm
4. `GET /api/warehouse-inventory/low-stock` - Lấy sản phẩm sắp hết hàng
5. `PUT /api/warehouse-inventory/:warehouseid/:productid` - Cập nhật số lượng tồn kho
6. `GET /api/warehouse-inventory/product/:productid/total` - Lấy tổng tồn kho của sản phẩm
7. `GET /api/warehouse-inventory/warehouse/:warehouseid/stats` - Lấy thống kê kho

### Inventory Transactions (9 endpoints)
1. `GET /api/inventory` - Lấy tất cả giao dịch
2. `GET /api/inventory/:id` - Lấy giao dịch theo ID
3. `POST /api/inventory` - Tạo giao dịch mới (nhập/xuất/điều chỉnh)
4. `GET /api/inventory/product/:productid` - Lấy giao dịch theo sản phẩm
5. `GET /api/inventory/type/:type` - Lấy giao dịch theo loại
6. `GET /api/inventory/date-range` - Lấy giao dịch theo khoảng thời gian
7. `DELETE /api/inventory/:id` - Xóa giao dịch
8. `GET /api/inventory/product/:productid/stock` - Lấy tồn kho hiện tại
9. `GET /api/inventory/report` - Lấy báo cáo nhập xuất kho

**Tổng cộng: 23 API endpoints**

---

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Tên kho là bắt buộc"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Không tìm thấy kho"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Lỗi khi lấy danh sách kho",
  "error": "Error message details"
}
```
