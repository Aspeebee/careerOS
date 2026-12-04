/**
 * Standardized API error class and Express error-handling middleware.
 * Ensures every route returns a consistent JSON shape: { error, code, details? }.
 */

/**
 * Custom operational error with HTTP status code and machine-readable error code.
 */
export class AppError extends Error {
  /**
   * @param {string} message Human-readable error message
   * @param {number} [statusCode=500] HTTP status code
   * @param {string} [code='INTERNAL_ERROR'] Machine-readable error code
   * @param {unknown} [details] Optional structured validation details
   */
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR', details = undefined) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

/**
 * Wraps an async Express route handler so rejected promises forward to errorHandler.
 * @param {Function} fn Express route handler
 * @returns {Function} Wrapped route handler
 */
export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * Global Express error-handling middleware returning consistent JSON errors.
 * @param {Error & { statusCode?: number, code?: string, details?: unknown }} err
 * @param {import('express').Request} _req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} _next
 */
export function errorHandler(err, _req, res, _next) {
  if (err?.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({
      error: 'Resume file exceeds the 5 MB size limit.',
      code: 'FILE_TOO_LARGE',
    });
  }

  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: 'Invalid JSON request body.',
      code: 'INVALID_JSON',
    });
  }

  const statusCode = Number(err?.statusCode) || 500;
  const code = err?.code || (statusCode >= 500 ? 'INTERNAL_ERROR' : 'BAD_REQUEST');
  const message =
    statusCode >= 500 && process.env.NODE_ENV === 'production'
      ? 'An unexpected server error occurred. Please try again.'
      : err?.message || 'Request failed.';

  if (statusCode >= 500) {
    console.error(`[${code}]`, err);
  }

  const payload = { error: message, code };
  if (err?.details !== undefined) {
    payload.details = err.details;
  }
  return res.status(statusCode).json(payload);
}
