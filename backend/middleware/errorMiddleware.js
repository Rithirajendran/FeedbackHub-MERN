/**
 * Handles requests to undefined API routes.
 */
export const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  res.status(404);
  next(error);
};

/**
 * Centralized Express error handler.
 * Formats Mongoose, JSON parsing, and unexpected errors into consistent JSON responses.
 */
export const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  let message = err.message || 'Internal Server Error';
  let errors = null;

  // Invalid MongoDB ObjectId
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    statusCode = 400;
    message = 'Invalid feedback ID format';
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    errors = Object.values(err.errors).map((item) => item.message);
    message = errors[0] || 'Validation failed';
  }

  // MongoDB duplicate key error (e.g., unique email)
  if (err.code === 11000) {
    statusCode = 409;
    const duplicateField = Object.keys(err.keyPattern || {})[0] || 'field';
    message =
      duplicateField === 'email'
        ? 'An account with this email is already registered'
        : `Duplicate value for ${duplicateField}`;
  }

  // Malformed JSON request body
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Invalid JSON payload';
  }

  // Never expose internal stack traces or DB connection errors to clients
  if (statusCode === 500) {
    message = 'Internal server error. Please try again later.';
  }

  const responseBody = {
    success: false,
    message,
  };

  if (errors) {
    responseBody.errors = errors;
  }

  res.status(statusCode).json(responseBody);
};
