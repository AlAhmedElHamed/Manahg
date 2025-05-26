/**
 * Password Validator Utility
 * 
 * This utility provides functions to validate password strength based on various criteria:
 * - Minimum length
 * - Uppercase letters
 * - Lowercase letters
 * - Numbers
 * - Special characters
 * - Common password check
 */

// List of common passwords to reject
const commonPasswords = [
  'password', 'password123', '123456', '12345678', 'qwerty', 'admin', 
  'welcome', 'letmein', 'abc123', 'monkey', 'dragon', 'baseball', 'football',
  'iloveyou', 'sunshine', 'princess', 'master', 'welcome123', 'admin123'
];

/**
 * Validates password strength
 * @param {string} password - The password to validate
 * @returns {Object} - Object containing validation result and error message
 */
const validatePassword = (password) => {
  // Initialize result object
  const result = {
    isValid: true,
    errors: []
  };

  // Check for minimum length (8 characters)
  if (password.length < 8) {
    result.isValid = false;
    result.errors.push('Password must be at least 8 characters long');
  }

  // Check for maximum length (100 characters)
  if (password.length > 100) {
    result.isValid = false;
    result.errors.push('Password cannot exceed 100 characters');
  }

  // Check for uppercase letters
  if (!/[A-Z]/.test(password)) {
    result.isValid = false;
    result.errors.push('Password must contain at least one uppercase letter');
  }

  // Check for lowercase letters
  if (!/[a-z]/.test(password)) {
    result.isValid = false;
    result.errors.push('Password must contain at least one lowercase letter');
  }

  // Check for numbers
  if (!/\d/.test(password)) {
    result.isValid = false;
    result.errors.push('Password must contain at least one number');
  }

  // Check for special characters
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    result.isValid = false;
    result.errors.push('Password must contain at least one special character');
  }

  // Check for common passwords
  if (commonPasswords.includes(password.toLowerCase())) {
    result.isValid = false;
    result.errors.push('Password is too common and easily guessable');
  }

  // Check for sequential characters (e.g., "123", "abc")
  if (/(?:abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz|012|123|234|345|456|567|678|789|890)/i.test(password)) {
    result.isValid = false;
    result.errors.push('Password contains sequential characters');
  }

  return result;
};

/**
 * Calculates password strength score (0-100)
 * @param {string} password - The password to evaluate
 * @returns {number} - Strength score from 0 (weakest) to 100 (strongest)
 */
const calculatePasswordStrength = (password) => {
  let score = 0;
  
  // Base score from length (up to 40 points)
  score += Math.min(password.length * 4, 40);
  
  // Bonus for character variety
  if (/[A-Z]/.test(password)) score += 10; // Uppercase
  if (/[a-z]/.test(password)) score += 10; // Lowercase
  if (/\d/.test(password)) score += 10;    // Numbers
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score += 15; // Special chars
  
  // Bonus for mixing character types
  let typesCount = 0;
  if (/[A-Z]/.test(password)) typesCount++;
  if (/[a-z]/.test(password)) typesCount++;
  if (/\d/.test(password)) typesCount++;
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) typesCount++;
  
  score += (typesCount - 1) * 5; // Bonus for each additional type
  
  // Penalties
  if (commonPasswords.includes(password.toLowerCase())) score -= 30;
  if (/(?:abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz|012|123|234|345|456|567|678|789|890)/i.test(password)) score -= 15;
  
  // Ensure score is between 0 and 100
  return Math.max(0, Math.min(100, score));
};

/**
 * Gets password strength description based on score
 * @param {number} score - Password strength score (0-100)
 * @returns {Object} - Object containing strength level and color code
 */
const getPasswordStrengthLevel = (score) => {
  if (score < 30) {
    return { level: 'Very Weak', color: '#dc3545' }; // Red
  } else if (score < 50) {
    return { level: 'Weak', color: '#fd7e14' };      // Orange
  } else if (score < 70) {
    return { level: 'Moderate', color: '#ffc107' };   // Yellow
  } else if (score < 90) {
    return { level: 'Strong', color: '#28a745' };     // Green
  } else {
    return { level: 'Very Strong', color: '#20c997' }; // Teal
  }
};

module.exports = {
  validatePassword,
  calculatePasswordStrength,
  getPasswordStrengthLevel
};
