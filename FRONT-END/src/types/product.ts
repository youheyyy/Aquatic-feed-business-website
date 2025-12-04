// types/product.ts

export interface Product {
  productid: number;
  supplierid?: number;
  name: string;
  description?: string;
  unit: string;
  price: number;
  expirydate?: string;
  imgproduct?: string;
  categoryid?: number;
  productiondate?: string;
  weight?: number;
  storagetemperature?: string;
  categoryname?: string;
  suppliername?: string;
  imageurl?: string;
  total_stock?: number;
}

export interface ProductImage {
  imageid: number;
  imageurl: string;
  ismain: boolean;
}

export interface ProductDetail extends Product {
  category_description?: string;
  supplier_contact?: string;
  supplier_phone?: string;
  supplier_email?: string;
  images?: ProductImage[];
}

export interface ProductResponse {
  success: boolean;
  message: string;
  data: Product[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface SingleProductResponse {
  success: boolean;
  message: string;
  data: ProductDetail;
}

export interface ProductStatistics {
  total_products: number;
  expiring_soon: number;
  expired: number;
  average_price: number;
  total_stock_quantity: number;
}