const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { pipeline } = require('stream');
const { promisify } = require('util');

const pump = promisify(pipeline);

async function avatarRoutes(fastify, opts) {

  fastify.register(require('@fastify/multipart'));

  fastify.get('/', async () => {
    return { message: 'Avatar API ready' };
  });

  fastify.post('/', async function (req, reply) {
    const data = await req.file(); // uploaded file stream

    if (!data) {
      return reply.code(400).send({ error: 'No file uploaded' });
    }

    const id = crypto.randomUUID();
    const ext = path.extname(data.filename).toLowerCase();
    const filename = `${id}${ext}`;

    const filepath = path.join(process.env.AVATAR_URI, filename);

    await pump(data.file, fs.createWriteStream(filepath));

    return reply.send({ filename });
  });

  fastify.delete('/:filename', async (req, reply) => {
    const filePath = path.join(process.env.AVATAR_URI, req.params.filename);

    try {
      await fs.promises.unlink(filePath);
      return reply.send({ success: true });
    } catch (err) {
      return reply.code(404).send({ error: 'File not found' });
    }
  });
}

module.exports = avatarRoutes;
