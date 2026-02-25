const userSchema = {
  $id: 'User',
  type: 'object',
  required: ['Username', 'Password'],
  additionalProperties: false,

  properties: {
    Avatar: {
      type: 'string',
      pattern:
        '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\\.(webp|jpg|jpeg|png)$',
    },

    UserBio: {
      type: 'string',
      pattern: '^[a-zA-Z0-9 .,!?"\'()&%:;_\\-\\n\\r]+$',
    },

    Username: {
      type: 'string',
      minLength: 3,
      maxLength: 50,
      pattern: '^[a-zA-Z0-9]+$',
    },

    FirstName: {
      type: 'string',
      minLength: 1,
      maxLength: 50,
      pattern: '^[a-zA-Z-]+$',
    },

    LastName: {
      type: 'string',
      minLength: 1,
      maxLength: 50,
      pattern: '^[a-zA-Z-]+$',
    },

    AddressOne: {
      type: 'string',
      maxLength: 200,
      pattern: '^[a-zA-Z0-9-. ]+$',
    },

    AddressTwo: {
      type: 'string',
      maxLength: 200,
      pattern: '^[a-zA-Z0-9-. ]+$',
    },

    City: {
      type: 'string',
      maxLength: 100,
      pattern: '^[a-zA-Z- ]+$',
    },

    Region: {
      type: 'string',
      maxLength: 100,
      pattern: '^[a-zA-Z- ]+$',
    },

    Post: {
      type: 'string',
      maxLength: 20,
      pattern: '^[a-zA-Z0-9 ]+$',
    },

    Country: {
      type: 'string',
      maxLength: 100,
      pattern: '^[a-zA-Z- ]+$',
    },

    EMail: {
      type: 'string',
      format: 'email',
    },

    Cellphone: {
      type: 'string',
      pattern: '^\\+[0-9]{7,15}$',
    },

    DateOfBirth: {
      type: 'string',
      format: 'date',
    },

    Password: {
      type: 'string',
      minLength: 8,
      maxLength: 200,
    },

    ReEnter: {
      type: 'string',
      minLength: 8,
      maxLength: 200,
    },

    Role: {
      type: 'string',
      enum: [
        'Unauthorized',
        'Banned User',
        'Suspended User',
        'New User',
        'Active User',
        'Inactive User',
        'Creator',
        'Admin',
        'Baphomet',
      ],
      default: 'New User',
    },
  },
};

module.exports = { userSchema };
