// types/warehouseInventory.ts

export interface WarehouseInventory {
    wh_inventoryid: number;
    warehouseid: number;
    warehouse_name?: string;
    warehouse_address?: string;
    productid: number;
    product_name?: string;
    product_price?: number;
    product_unit?: string;
    category_name?: string;
    quantity: number;
}

export interface WarehouseInventoryResponse {
    success: boolean;
    message: string;
    data: WarehouseInventory[];
}

export interface SingleWarehouseInventoryResponse {
    success: boolean;
    message: string;
    data: WarehouseInventory;
}

export interface UpdateQuantityData {
    quantityChange: number;
}

export interface WarehouseStats {
    total_products: number;
    total_quantity: number;
    total_value: number;
}

export interface WarehouseStatsResponse {
    success: boolean;
    message: string;
    data: WarehouseStats;
}

export interface ProductTotalStock {
    productid: number;
    product_name: string;
    total_quantity: number;
}

export interface ProductTotalStockResponse {
    success: boolean;
    message: string;
    data: ProductTotalStock;
}
