const User = require('../models/User');
const { verifyToken } = require('../utils/token');
const { sendError } = require('../utils/apiResponse');

/**
 * Protect routes - requires valid JWT in Authorization header
 */
const authenticate = async (req, res, next) => {
  try {
    let token = null;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return sendError(res, 'Authentication required. No token provided.', 401);
    }

    const decoded = verifyToken(token);
    if (!decoded || !decoded.id) {
      return sendError(res, 'Invalid or expired token. Please log in again.', 401);
    }

    const user = await User.findById(decoded.id).populate('institution');
    if (!user) {
      return sendError(res, 'User account no longer exists.', 401);
    }

    if (!user.isActive) {
      return sendError(res, 'Your account has been deactivated. Please contact support.', 403);
    }

    req.user = user;
    next();
  } catch (error) {
    return sendError(res, 'Authentication error: ' + error.message, 401);
  }
};

/**
 * Optional authentication - attaches req.user if token is present and valid, but does not block if not
 */
const optionalAuth = async (req, res, next) => {
  try {
    let token = null;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (token) {
      const decoded = verifyToken(token);
      if (decoded && decoded.id) {
        const user = await User.findById(decoded.id).populate('institution');
        if (user && user.isActive) {
          req.user = user;
        }
      }
    }
    next();
  } catch (error) {
    // Continue even on error in optional auth
    next();
  }
};

module.exports = {
  authenticate,
  optionalAuth,
};
