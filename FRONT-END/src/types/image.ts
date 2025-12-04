// types/image.ts

// Interface cho Image entity
export interface Image {
  imageid: number;
  imageurl: string;
  ismain: boolean;
  productid: number | null;
  product_name?: string; // Từ JOIN với products table
}

// Interface cho tạo image mới
export interface CreateImageDto {
  imageurl: string;
  ismain?: boolean;
  productid?: number;
}

// Interface cho cập nhật image
export interface UpdateImageDto {
  imageurl?: string;
  ismain?: boolean;
  productid?: number;
}

// Interface cho set main image
export interface SetMainImageDto {
  productid: number;
}

// Interface cho API Response
export interface ImageResponse {
  success: boolean;
  message?: string;
  data?: Image;
  error?: string;
}

// Interface cho API Response với nhiều images
export interface ImagesResponse {
  success: boolean;
  message?: string;
  count?: number;
  data?: Image[];
  error?: string;
}

// Interface cho Delete Response
export interface DeleteImageResponse {
  success: boolean;
  message: string;
  count?: number;
}

// Type cho Image filters
export interface ImageFilters {
  productid?: number;
  ismain?: boolean;
}

// Type cho Image sort options
export type ImageSortField = 'imageid' | 'ismain' | 'productid';
export type SortOrder = 'ASC' | 'DESC';

export interface ImageSortOptions {
  field: ImageSortField;
  order: SortOrder;
}