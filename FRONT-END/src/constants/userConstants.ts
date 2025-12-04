// src/constants/userConstants.ts

export const USER_ROLES = {
  ADMIN: 1,
  USER: 2,
  MANAGER: 3,
} as const;

export const USER_ROLE_NAMES: Record<number, string> = {
  1: 'Admin',
  2: 'User',
  3: 'Manager',
};

export const USER_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  SUSPENDED: 'suspended',
} as const;

export const PERMISSION_NAMES = {
  // User permissions
  CREATE_USER: 'create_user',
  UPDATE_USER: 'update_user',
  DELETE_USER: 'delete_user',
  VIEW_USER: 'view_user',
  
  // Product permissions
  CREATE_PRODUCT: 'create_product',
  UPDATE_PRODUCT: 'update_product',
  DELETE_PRODUCT: 'delete_product',
  VIEW_PRODUCT: 'view_product',
  
  // Order permissions
  CREATE_ORDER: 'create_order',
  UPDATE_ORDER: 'update_order',
  DELETE_ORDER: 'delete_order',
  VIEW_ORDER: 'view_order',
  
  // Category permissions
  CREATE_CATEGORY: 'create_category',
  UPDATE_CATEGORY: 'update_category',
  DELETE_CATEGORY: 'delete_category',
  VIEW_CATEGORY: 'view_category',
  
  // Role permissions
  ASSIGN_ROLE: 'assign_role',
  VIEW_ROLE: 'view_role',
  
  // Permission management
  MANAGE_PERMISSIONS: 'manage_permissions',
} as const;

export const USER_VALIDATION = {
  USERNAME: {
    MIN_LENGTH: 3,
    MAX_LENGTH: 50,
    PATTERN: /^[a-zA-Z0-9_]+$/,
    ERROR_MESSAGE: 'Username phải từ 3-50 ký tự và chỉ chứa chữ, số và dấu gạch dưới',
  },
  PASSWORD: {
    MIN_LENGTH: 6,
    MAX_LENGTH: 100,
    PATTERN: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    ERROR_MESSAGE: 'Mật khẩu phải có ít nhất 6 ký tự, bao gồm chữ hoa, chữ thường và số',
  },
  EMAIL: {
    PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    ERROR_MESSAGE: 'Email không hợp lệ',
  },
  PHONE: {
    PATTERN: /^[0-9]{10,11}$/,
    ERROR_MESSAGE: 'Số điện thoại phải có 10-11 chữ số',
  },
} as const;

export const USER_MESSAGES = {
  SUCCESS: {
    CREATE: 'Tạo user thành công',
    UPDATE: 'Cập nhật user thành công',
    DELETE: 'Xóa user thành công',
    CHANGE_PASSWORD: 'Đổi mật khẩu thành công',
    ASSIGN_ROLE: 'Cấp quyền thành công',
    BULK_ASSIGN: 'Cập nhật quyền hàng loạt thành công',
  },
  ERROR: {
    CREATE: 'Lỗi khi tạo user',
    UPDATE: 'Lỗi khi cập nhật user',
    DELETE: 'Lỗi khi xóa user',
    CHANGE_PASSWORD: 'Lỗi khi đổi mật khẩu',
    ASSIGN_ROLE: 'Lỗi khi cấp quyền',
    FETCH: 'Lỗi khi tải dữ liệu',
    NOT_FOUND: 'Không tìm thấy user',
    USERNAME_EXISTS: 'Username đã tồn tại',
    EMAIL_EXISTS: 'Email đã tồn tại',
    INVALID_PASSWORD: 'Mật khẩu không chính xác',
    UNAUTHORIZED: 'Bạn không có quyền thực hiện thao tác này',
  },
  CONFIRM: {
    DELETE: 'Bạn có chắc chắn muốn xóa user này?',
    BULK_ASSIGN: 'Bạn có chắc chắn muốn cập nhật quyền cho các user đã chọn?',
  },
} as const;

export const DEFAULT_AVATAR = '/images/default-avatar.png';

export const USER_TABLE_COLUMNS = [
  { key: 'userid', label: 'ID', sortable: true },
  { key: 'username', label: 'Username', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'phone', label: 'Số điện thoại', sortable: false },
  { key: 'rolename', label: 'Vai trò', sortable: true },
  { key: 'actions', label: 'Thao tác', sortable: false },
] as const;