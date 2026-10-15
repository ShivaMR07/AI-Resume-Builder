const { sendError } = require('./auth');

function notFoundHandler(_req, res) {
  return sendError(res, 404, 'NOT_FOUND', 'API endpoint not found.');
}

function globalErrorHandler(error, _req, res, _next) {
  console.error('Unhandled API error:', error.message || error);
  return sendError(res, 500, 'INTERNAL_ERROR', 'An unexpected server error occurred.');
}

module.exports = {
  notFoundHandler,
  globalErrorHandler,
};
