const avatarRoutes = require('./avatar.routes');

async function authRoutes(fastify, opts) {
  
  fastify.get('/', async () => {
    return { message: 'Auth avatar root' };
  });

  fastify.register(avatarRoutes,  { prefix: '/avatar' });

}

module.exports = authRoutes;