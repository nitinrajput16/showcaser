/**
 * Simple token-based admin guard.
 * Protect destructive endpoints (DELETE) from unauthenticated callers.
 *
 * Set ADMIN_TOKEN in your .env file.
 * Pass the token in the request header: X-Admin-Token: <your-token>
 *
 * If ADMIN_TOKEN is not configured in .env, DELETE endpoints are DISABLED
 * entirely so the app never accidentally exposes destructive actions.
 */
const adminGuard = (req, res, next) => {
  const serverToken = process.env.ADMIN_TOKEN;

  if (!serverToken) {
    return res.status(503).json({
      error: 'Destructive operations are disabled. Set ADMIN_TOKEN in server environment.'
    });
  }

  const clientToken = req.headers['x-admin-token'];
  if (!clientToken || clientToken !== serverToken) {
    return res.status(401).json({ error: 'Unauthorized: invalid or missing admin token.' });
  }

  next();
};

module.exports = adminGuard;
