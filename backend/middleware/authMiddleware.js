const jwt = require('jsonwebtoken');

function verifyToken(req) {
  const authHeader = req.headers.authorization || '';
  const [scheme, token] = authHeader.split(' ');
  if (scheme !== 'Bearer' || !token || !process.env.JWT_SECRET) return null;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded.userId ? String(decoded.userId) : null;
  } catch { return null; }
}

function auth(req, res, next) {
  const userId = verifyToken(req);
  if (!userId) return res.status(401).json({ message: 'Your session has expired. Please log in again.' });
  req.userId = userId;
  return next();
}

// For public chatbot use: attach the user when a valid token is present,
// but do not block guests.
auth.optional = function optionalAuth(req, res, next) {
  req.userId = verifyToken(req);
  return next();
};

module.exports = auth;
