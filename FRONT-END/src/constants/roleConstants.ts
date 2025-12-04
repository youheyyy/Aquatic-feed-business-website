// constants/role.constants.ts

export const ROLE_VALIDATION = {
  ROLENAME_MIN_LENGTH: 2,
  ROLENAME_MAX_LENGTH: 50,
} as const;

export const ROLE_MESSAGES = {
  CREATE_SUCCESS: 'Tạo role thành công',
  UPDATE_SUCCESS: 'Cập nhật role thành công',
  DELETE_SUCCESS: 'Xóa role thành công',
  DELETE_CONFIRM: 'Bạn có chắc chắn muốn xóa role này?',
  DELETE_WARNING: 'Role này đang được sử dụng bởi một số người dùng',
  FETCH_ERROR: 'Lỗi khi tải dữ liệu',
  VALIDATION_ERROR: 'Vui lòng kiểm tra lại thông tin',
  ROLENAME_REQUIRED: 'Tên role không được để trống',
  ROLENAME_TOO_SHORT: `Tên role phải có ít nhất ${ROLE_VALIDATION.ROLENAME_MIN_LENGTH} ký tự`,
  ROLENAME_TOO_LONG: `Tên role không được vượt quá ${ROLE_VALIDATION.ROLENAME_MAX_LENGTH} ký tự`,
} as const;

export const DEFAULT_ROLES = {
  ADMIN: 'Admin',
  USER: 'User',
  MODERATOR: 'Moderator',
} as const;