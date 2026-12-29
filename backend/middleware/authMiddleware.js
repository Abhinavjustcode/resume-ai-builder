// This "guard" checks if a request has a valid login token before
// letting it reach protected routes (like saving a resume).
// You do NOT need to edit this file.

const jwt = require('jsonwebtoken');

module.exports = function (req, res, next) {
  const authHeader = req.headers.authorization; // expects "Bearer <token>"

  if (!authHeader) {
    return res.status(401).json({ message: 'No token provided, access denied' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId; // attach userId so routes know who's asking
    next();
  } catch (err) {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};
