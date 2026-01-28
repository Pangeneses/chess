const { userSchema } = require('../schemas/user.schema');
const usersController = require('../controllers/users.controller');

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
    handler: usersController.loginUser
  });

  fastify.post('/', {
    schema: {
      body: userSchema
    },
    handler: usersController.createUser
  });
}

module.exports = userRoutes;

