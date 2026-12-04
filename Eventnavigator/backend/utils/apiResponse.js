/**
 * Standardized API Response formatter
 */
const sendResponse = (res, statusCode = 200, success = true, message = '', data = null, meta = null) => {
  const payload = {
    success,
    message,
    data,
  };

  if (meta) {
    payload.meta = meta;
  }

  return res.status(statusCode).json(payload);
};

const sendSuccess = (res, message = 'Success', data = null, statusCode = 200, meta = null) => {
  return sendResponse(res, statusCode, true, message, data, meta);
};

const sendError = (res, message = 'Error occurred', statusCode = 500, errors = null) => {
  const payload = {
    success: false,
    message,
  };

  if (errors) {
    payload.errors = errors;
  }

  return res.status(statusCode).json(payload);
};

module.exports = {
  sendResponse,
  sendSuccess,
  sendError,
};
