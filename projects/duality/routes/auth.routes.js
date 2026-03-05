
const usersRoutes = require('./user.routes');

const authorize = require('../middleware/authorize.middleware');

async function authRoutes(fastify, opts) {
  
  fastify.get('/', async () => {
    return { message: 'Auth root' };
  });

  fastify.register(usersRoutes,   { prefix: '/users' });

}

module.exports = authRoutes;
