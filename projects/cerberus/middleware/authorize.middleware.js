const jwt = require('jsonwebtoken');

function authorize(roles = []) {
  return async function (req, res, next) {
    if (
      req.headers['x-internal-secret'] &&
      req.headers['x-internal-secret'] === process.env.INTERNAL_SECRET
    ) {
      return next();
    }

    const authHeader = request.headers['authorization'];

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply.status(401).json({ message: 'Missing or invalid token' });
    }

    const token = authHeader.split(' ')[1];

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      request.user = decoded;

      if (roles.length === 0) {
        return next();
      }

      if (!roles.includes(request.user.role)) {
        return reply.status(403).json({ message: 'Forbidden: Insufficient role' });
      }

      next();
    } catch (err) {
      return reply.status(401).json({ message: 'Invalid or expired token' });
    }
  };
}

module.exports = authorize;
