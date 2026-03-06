const jwt = require('jsonwebtoken');

function authorize(roles = []) {
  return async function (req, res, next) {
    if (!req.headers.origin) return next();

    if (req.path.includes('archive')) {
      console.log('archive request headers:', JSON.stringify(req.headers));
    }
    console.log(
      'authorize() secret match:',
      req.headers['x-internal-secret'] === process.env.INTERNAL_SECRET,
      '| env set:',
      !!process.env.INTERNAL_SECRET,
    );
    console.log('header:', req.headers['x-internal-secret']); //
    console.log('env:', process.env.INTERNAL_SECRET);

    if (
      req.headers['x-internal-secret'] &&
      req.headers['x-internal-secret'] === process.env.INTERNAL_SECRET
    ) {
      return next();
    }

    const authHeader = req.headers['authorization'];

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Missing or invalid token' });
    }

    const token = authHeader.split(' ')[1];

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;

      if (roles.length === 0) {
        return next();
      }

      if (!roles.includes(req.user.role)) {
        return res.status(403).json({ message: 'Forbidden: Insufficient role' });
      }

      next();
    } catch (err) {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }
  };
}

module.exports = authorize;
