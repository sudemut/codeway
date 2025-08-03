const { HTTP_STATUS, ERROR_MESSAGES } = require('./constants');

// Response helper functions
const createSuccessResponse = (data, message = 'Success', statusCode = HTTP_STATUS.OK) => {
  return {
    success: true,
    message,
    data,
    timestamp: new Date().toISOString()
  };
};

const createErrorResponse = (message, statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR, details = null) => {
  const response = {
    success: false,
    error: message,
    timestamp: new Date().toISOString()
  };

  if (details) {
    response.details = details;
  }

  return response;
};

// Validation helpers
const isValidCountryCode = (countryCode) => {
  const countryCodeRegex = /^[A-Z]{2}$/;
  return countryCodeRegex.test(countryCode);
};

const isValidConfigKey = (key) => {
  const keyRegex = /^[a-zA-Z0-9_-]+$/;
  return keyRegex.test(key) && key.length <= 100;
};

const isValidConfigValue = (value) => {
  return value !== null && value !== undefined;
};

// Date helpers
const formatDate = (date) => {
  return new Date(date).toISOString();
};

const getCurrentTimestamp = () => {
  return new Date().toISOString();
};

// String helpers
const sanitizeString = (str) => {
  return str ? str.trim() : '';
};

const truncateString = (str, maxLength) => {
  return str && str.length > maxLength ? str.substring(0, maxLength) + '...' : str;
};

// Object helpers
const deepClone = (obj) => {
  return JSON.parse(JSON.stringify(obj));
};

const removeNullValues = (obj) => {
  const cleaned = {};
  Object.keys(obj).forEach(key => {
    if (obj[key] !== null && obj[key] !== undefined) {
      cleaned[key] = obj[key];
    }
  });
  return cleaned;
};

// Array helpers
const chunkArray = (array, chunkSize) => {
  const chunks = [];
  for (let i = 0; i < array.length; i += chunkSize) {
    chunks.push(array.slice(i, i + chunkSize));
  }
  return chunks;
};

const uniqueArray = (array) => {
  return [...new Set(array)];
};

// Error helpers
const isFirebaseError = (error) => {
  return error && error.code && error.code.startsWith('auth/');
};

const isValidationError = (error) => {
  return error && error.name === 'ValidationError';
};

const isConflictError = (error) => {
  return error && error.message === 'CONFLICT';
};

module.exports = {
  createSuccessResponse,
  createErrorResponse,
  isValidCountryCode,
  isValidConfigKey,
  isValidConfigValue,
  formatDate,
  getCurrentTimestamp,
  sanitizeString,
  truncateString,
  deepClone,
  removeNullValues,
  chunkArray,
  uniqueArray,
  isFirebaseError,
  isValidationError,
  isConflictError
}; 