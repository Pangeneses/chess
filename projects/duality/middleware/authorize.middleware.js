const jwt = require('jsonwebtoken');

function authorize(roles = []) {

  return async function (request, reply) {

    const authHeader = request.headers['authorization'];

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      reply.code(401).send({ message: 'Missing or invalid token' });
      return;
    }

    const token = authHeader.split(' ')[1];

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      request.user = decoded;

      if (roles.length && !roles.includes(request.user.role)) {
        reply.code(403).send({ message: 'Forbidden: Insufficient role' });
        return;
      }

      // allow request to continue
    } catch (err) {
      reply.code(401).send({ message: 'Invalid or expired token' });
    }
  };

}

module.exports = authorize;
