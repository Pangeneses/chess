const { userSchema } = require('../schemas/user.schema');

const authorize = require('../middleware/authorize.middleware');

const userController = require('../controllers/user.controller');

async function userRoutes(fastify) {
  //PUBLIC
  fastify.post('/login', {
    schema: {
      body: {
        type: 'object',
        required: ['Username', 'Password'],
        properties: {
          Username: userSchema.properties.Username,
          Password: userSchema.properties.Password,
        },
      },
    },
    handler: userController.loginUser,
  });

  fastify.post('/', {
    schema: {
      body: userSchema,
    },
    handler: userController.createUser,
  });

  fastify.get('/public/:id', {
    handler: userController.getPublicUserByID,
  });

  // PROTECTED
  fastify.put('/:id', {
    schema: {
      params: {
        type: 'object',
        properties: {
          id: { type: 'string' }
        }
      },
      body: {
        type: 'object',
        properties: userSchema.properties,
      },
    },
    preHandler: authorize(['Active User', 'Creator', 'Admin', 'Baphomet']),
    handler: userController.updateUser,
  });

  fastify.get('/:id', {
    preHandler: authorize(['Active User', 'Creator', 'Admin', 'Baphomet']),
    handler: userController.getUserByID,
  });

}

module.exports = userRoutes;