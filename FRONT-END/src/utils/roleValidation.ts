// utils/role.validation.ts
import { ROLE_VALIDATION, ROLE_MESSAGES } from '../constants/roleConstants';

export interface ValidationResult {
  isValid: boolean;
  errors: {
    rolename?: string;
  };
}

export const validateRoleName = (rolename: string): string | null => {
  if (!rolename || rolename.trim() === '') {
    return ROLE_MESSAGES.ROLENAME_REQUIRED;
  }

  if (rolename.trim().length < ROLE_VALIDATION.ROLENAME_MIN_LENGTH) {
    return ROLE_MESSAGES.ROLENAME_TOO_SHORT;
  }

  if (rolename.trim().length > ROLE_VALIDATION.ROLENAME_MAX_LENGTH) {
    return ROLE_MESSAGES.ROLENAME_TOO_LONG;
  }

  return null;
};

export const validateRoleForm = (rolename: string): ValidationResult => {
  const errors: { rolename?: string } = {};
  
  const rolenameError = validateRoleName(rolename);
  if (rolenameError) {
    errors.rolename = rolenameError;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};