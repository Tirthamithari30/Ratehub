/**
 * Frontend Validation Rules matching company requirements
 */

export const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
export const UPPERCASE_REGEX = /[A-Z]/;
export const SPECIAL_CHAR_REGEX = /[^a-zA-Z0-9\s]/;

export const validateName = (name) => {
  if (!name || typeof name !== 'string') return 'Name is required.';
  const len = name.trim().length;
  if (len < 20) return `Name must be at least 20 characters (currently ${len}).`;
  if (len > 60) return `Name cannot exceed 60 characters (currently ${len}).`;
  return null;
};

export const validateAddress = (address) => {
  if (!address || typeof address !== 'string' || address.trim().length === 0) {
    return 'Address is required.';
  }
  if (address.trim().length > 400) {
    return `Address cannot exceed 400 characters (currently ${address.trim().length}).`;
  }
  return null;
};

export const validatePassword = (password) => {
  if (!password) return 'Password is required.';
  if (password.length < 8) return 'Password must be at least 8 characters.';
  if (password.length > 16) return 'Password cannot exceed 16 characters.';
  if (!UPPERCASE_REGEX.test(password)) return 'Password must contain at least one uppercase letter.';
  if (!SPECIAL_CHAR_REGEX.test(password)) return 'Password must contain at least one special character.';
  return null;
};

export const validateEmail = (email) => {
  if (!email || !email.trim()) return 'Email address is required.';
  if (!EMAIL_REGEX.test(email.trim())) return 'Please enter a valid email address.';
  return null;
};

export const validateStoreName = (name) => {
  if (!name || !name.trim()) return 'Store name is required.';
  const len = name.trim().length;
  if (len < 3) return 'Store name must be at least 3 characters.';
  if (len > 60) return 'Store name cannot exceed 60 characters.';
  return null;
};

/**
 * Password Strength Analysis
 */
export const calculatePasswordStrength = (password = '') => {
  const criteria = {
    length: password.length >= 8 && password.length <= 16,
    uppercase: UPPERCASE_REGEX.test(password),
    specialChar: SPECIAL_CHAR_REGEX.test(password),
    hasNumber: /\d/.test(password),
    hasLowercase: /[a-z]/.test(password),
  };

  let score = 0;
  if (criteria.length) score += 1;
  if (criteria.uppercase) score += 1;
  if (criteria.specialChar) score += 1;
  if (criteria.hasNumber || criteria.hasLowercase) score += 1;

  let label = 'Too Weak';
  let color = 'var(--color-error-red)';
  let percentage = 20;

  if (!password) {
    label = '';
    percentage = 0;
  } else if (score === 1) {
    label = 'Weak';
    color = 'var(--color-error-red)';
    percentage = 25;
  } else if (score === 2) {
    label = 'Fair';
    color = 'var(--color-warning-amber)';
    percentage = 50;
  } else if (score === 3) {
    label = 'Good';
    color = 'var(--color-secondary-accent)';
    percentage = 75;
  } else if (score >= 4) {
    label = 'Strong';
    color = 'var(--color-success-green)';
    percentage = 100;
  }

  return {
    score,
    label,
    color,
    percentage,
    criteria,
  };
};
