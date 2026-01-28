
const usersRoutes = require('./users.routes');
const imageRoutes = require('./images.routes');

async function authRoutes(fastify, opts) {
  
  fastify.register(usersRoutes,   { prefix: '/users' });
  fastify.register(imageRoutes,  { prefix: '/images' });

}

module.exports = authRoutes;
