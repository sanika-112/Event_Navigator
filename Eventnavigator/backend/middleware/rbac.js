const { sendError } = require('../utils/apiResponse');

/**
 * Role-Based Access Control Middleware
 * @param  {...string} allowedRoles Roles that can access the endpoint
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 'User not authenticated', 401);
    }

    if (!allowedRoles.includes(req.user.role)) {
      return sendError(
        res,
        `Access denied. Role '${req.user.role}' is not authorized to access this resource. Required: [${allowedRoles.join(
          ', '
        )}]`,
        403
      );
    }

    next();
  };
};

module.exports = {
  authorize,
};
