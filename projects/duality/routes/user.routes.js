const { userSchema } = require('../schemas/user.schema');

const userController = require('../controllers/user.controller');

async function userRoutes(fastify) {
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

  // ADD THIS PUT ROUTE:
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
        // Don't require all fields for updates
      },
    },
    handler: userController.updateUser,
  });

  // ADD GET ROUTES TOO (if you need them):
  fastify.get('/:id', {
    handler: userController.getUserByID,
  });

  fastify.get('/public/:id', {
    handler: userController.getPublicUserByID,
  });
}

module.exports = userRoutes;