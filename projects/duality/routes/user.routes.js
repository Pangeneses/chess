const { userSchema } = require('../schemas/user.schema');

const userController = require('../controllers/user.controller');

async function userRoutes(fastify) {

  fastify.post('/login', {
    schema: {
      body: {
        type: 'object',
        required: ['UserName', 'Password'],
        properties: {
          UserName: userSchema.properties.UserName,
          Password: userSchema.properties.Password
        }
      }
    },
    handler: userController.loginUser
  });

  fastify.post('/', {
    schema: {
      body: userSchema
    },
    handler: userController.createUser
  });
}

module.exports = userRoutes;

