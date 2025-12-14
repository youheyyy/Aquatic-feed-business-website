// types/warehouse.ts

export interface Warehouse {
    warehouseid: number;
    name: string;
    address?: string;
    employeeid?: number;
    employee_name?: string;
    employee_email?: string;
    is_deleted: boolean;
}

export interface WarehouseResponse {
    success: boolean;
    message: string;
    data: Warehouse[];
}

export interface SingleWarehouseResponse {
    success: boolean;
    message: string;
    data: Warehouse;
}

export interface CreateWarehouseData {
    name: string;
    address?: string;
    employeeid?: number;
}

export interface UpdateWarehouseData {
    name?: string;
    address?: string;
    employeeid?: number;
}
