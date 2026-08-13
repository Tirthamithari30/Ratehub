/**
 * Utility formatting helpers
 */

export const formatDate = (dateString) => {
  if (!dateString) return '—';
  try {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
  } catch (e) {
    return dateString;
  }
};

export const formatRating = (rating) => {
  const num = parseFloat(rating);
  if (isNaN(num) || num === 0) return 'No ratings';
  return num.toFixed(1);
};

export const truncate = (str, maxLength = 50) => {
  if (!str) return '';
  if (str.length <= maxLength) return str;
  return str.substring(0, maxLength) + '...';
};

export const getRoleBadgeClass = (role) => {
  switch (role) {
    case 'admin':
      return 'badge-admin';
    case 'owner':
      return 'badge-owner';
    case 'user':
      return 'badge-user';
    default:
      return 'badge-user';
  }
};

export const formatRoleName = (role) => {
  switch (role) {
    case 'admin':
      return 'Administrator';
    case 'owner':
      return 'Store Owner';
    case 'user':
      return 'Normal User';
    default:
      return role;
  }
};
