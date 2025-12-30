
const usersRoutes = require('./users.routes');
const imagesRoutes = require('./images.routes');

async function authRoutes(fastify, opts) {
  
  fastify.register(usersRoutes,   { prefix: '/users' });
  fastify.register(imagesRoutes,  { prefix: '/images' });

}

module.exports = authRoutes;
