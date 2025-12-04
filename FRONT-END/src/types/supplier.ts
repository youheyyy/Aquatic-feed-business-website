// src/types/supplier.ts
export interface Supplier {
  supplierid: number;
  name: string;
  contactname?: string;
  phone: string;
  email?: string;
  address?: string;
  contractdate?: string;
  icon?: string;
}

export interface SupplierFormData {
  name: string;
  contactname?: string;
  phone: string;
  email?: string;
  address?: string;
  contractdate?: string;
  icon?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}