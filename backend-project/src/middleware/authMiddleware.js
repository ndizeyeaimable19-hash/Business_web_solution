/**
 * Authentication Middleware
 * Verifies the user has an active session before allowing access.
 */

const isAuthenticated = (req, res, next) => {
  if (req.session && req.session.userId) {
    return next();
  }
  return res.status(401).json({
    success: false,
    message: 'Unauthorized. Please log in to access this resource.',
  });
};

module.exports = { isAuthenticated };
