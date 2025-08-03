// API Constants
const API_CONSTANTS = {
  RATE_LIMIT_WINDOW: 15 * 60 * 1000, // 15 minutes
  RATE_LIMIT_MAX: 50000, // requests per window (increased from 100)
  MAX_BULK_OPERATIONS: 100,
  MAX_DESCRIPTION_LENGTH: 500,
  MAX_KEY_LENGTH: 100
};

// HTTP Status Codes
const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500
};

// Error Messages
const ERROR_MESSAGES = {
  TOKEN_REQUIRED: 'Authorization token required',
  INVALID_TOKEN: 'Invalid token',
  INVALID_API_TOKEN: 'Invalid or missing API token',
  CONFIG_NOT_FOUND: 'Configuration not found',
  CONFIG_ALREADY_EXISTS: 'Configuration key already exists',
  CONFLICT_DETECTED: 'Configuration was modified by another user. Please refresh and try again.',
  VALIDATION_FAILED: 'Validation failed',
  TOO_MANY_REQUESTS: 'Too many requests from this IP, please try again later.',
  ENDPOINT_NOT_FOUND: 'Endpoint not found'
};

// Success Messages
const SUCCESS_MESSAGES = {
  CONFIG_CREATED: 'Configuration created successfully',
  CONFIG_UPDATED: 'Configuration updated successfully',
  CONFIG_DELETED: 'Configuration deleted successfully',
  BULK_CONFIG_CREATED: 'Bulk configuration created successfully',
  COUNTRY_OVERRIDE_UPDATED: 'Country override updated successfully',
  COUNTRY_OVERRIDE_DELETED: 'Country override deleted successfully'
};

module.exports = {
  API_CONSTANTS,
  HTTP_STATUS,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES
}; 