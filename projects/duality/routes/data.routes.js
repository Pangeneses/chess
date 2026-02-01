async function dataRoutes(fastify, opts) {

  fastify.get('/', async () => {
    return { message: 'Corp data root' };
  });

  // fastify.register(require('./user.routes'), { prefix: '/user' });
}

module.exports = dataRoutes;