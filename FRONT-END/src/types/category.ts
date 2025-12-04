// types/category.ts

export interface Category {
  categoryid: number;
  categoryname: string;
  description?: string;
  imagecategory?: string;
  product_count?: number;
}

export interface CategoryResponse {
  success: boolean;
  message: string;
  data: Category | Category[];
  total?: number;
}

export interface CreateCategoryDTO {
  categoryname: string;
  description?: string;
  imagecategory?: string;
}

export interface UpdateCategoryDTO {
  categoryname?: string;
  description?: string;
  imagecategory?: string;
}