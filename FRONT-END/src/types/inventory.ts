// types/inventory.ts

export type InventoryTransactionType = 'import' | 'export' | 'adjust';

export interface InventoryTransaction {
    inventoryid: number;
    productid: number;
    product_name?: string;
    product_unit?: string;
    type: InventoryTransactionType;
    quantity: number;
    remaining_quantity?: number;
    note?: string;
    createdat: string;
    userid: number;
    user_name?: string;
    user_email?: string;
    supplierid?: number;
    supplier_name?: string;
    supplier_contact?: string;
    is_deleted: boolean;
}

export interface InventoryTransactionResponse {
    success: boolean;
    message: string;
    data: InventoryTransaction[];
}

export interface SingleInventoryTransactionResponse {
    success: boolean;
    message: string;
    data: InventoryTransaction;
}

export interface CreateInventoryTransactionData {
    productid: number;
    type: InventoryTransactionType;
    quantity: number;
    note?: string;
    userid: number;
    supplierid?: number;
    warehouseid: number;
}

export interface ProductStock {
    productid: number;
    product_name: string;
    current_stock: number;
}

export interface ProductStockResponse {
    success: boolean;
    message: string;
    data: ProductStock;
}

export interface InventoryReport {
    productid: number;
    product_name: string;
    total_import: number;
    total_export: number;
    total_adjust: number;
}

export interface InventoryReportResponse {
    success: boolean;
    message: string;
    data: InventoryReport[];
}
