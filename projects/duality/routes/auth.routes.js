
const usersRoutes = require('./user.routes');

async function authRoutes(fastify, opts) {
  
  fastify.get('/', async () => {
    return { message: 'Auth root' };
  });

  fastify.register(usersRoutes,   { prefix: '/users' });

}

module.exports = authRoutes;
