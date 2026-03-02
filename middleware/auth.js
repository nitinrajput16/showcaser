const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Strict auth guard — rejects request with 401 if no valid token is present.
 * Use on routes that REQUIRE a logged-in user (like, save, submit, dashboard).
 */
const requireAuth = async (req, res, next) => {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ error: 'Authentication required. Please log in.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ error: 'User no longer exists.' });
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Session expired. Please log in again.' });
    }
    return res.status(401).json({ error: 'Invalid token.' });
  }
};

/**
 * Optional auth — attaches req.user if a valid token is present,
 * but never blocks the request. Use on public-facing routes
 * (browse, view) so the API can return personalised data (hasLiked, hasSaved)
 * for logged-in visitors while still serving anonymous requests.
 */
const optionalAuth = async (req, res, next) => {
  try {
    const token = extractToken(req);
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      if (user) req.user = user;
    }
  } catch (_) {
    // silently ignore — allows anonymous access
  }
  next();
};

/**
 * Extract Bearer token from Authorization header or __token query param
 * (query param used for OAuth redirect hand-off only).
 */
function extractToken(req) {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    return req.headers.authorization.slice(7);
  }
  if (req.query.__token) {
    return req.query.__token;
  }
  return null;
}

/**
 * Generate a signed JWT for a user.
 */
function signToken(userId) {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

module.exports = { requireAuth, optionalAuth, signToken };
