export function validateEmail(email) {
  if (!email || !email.trim()) return 'Email address is required.';
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!regex.test(email.trim())) return 'Enter a valid email address.';
  return '';
}

export function validatePassword(password) {
  if (!password) return 'Password is required.';
  if (password.length < 6) return 'Password must be at least 6 characters.';
  return '';
}

export function validatePhone(phone) {
  if (!phone || !phone.trim()) return 'Phone number is required.';
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length !== 10) return 'Enter a valid 10-digit mobile number.';
  return '';
}

export function validatePincode(pincode) {
  if (!pincode || !pincode.trim()) return 'PIN code is required.';
  if (!/^\d{6}$/.test(pincode.trim())) return 'Enter a valid 6-digit PIN code.';
  return '';
}

export function validateRequired(value, label = 'This field') {
  if (!value || !String(value).trim()) return `${label} is required.`;
  return '';
}
