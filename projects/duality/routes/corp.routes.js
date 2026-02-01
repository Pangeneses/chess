async function corpRoutes(fastify, opts) {

  fastify.get('/', async () => {
    return { message: 'Corp API root' };
  });

  // fastify.register(require('./user.routes'), { prefix: '/user' });
}

module.exports = corpRoutes;
