require('dotenv').config();

const Fastify = require('fastify');
const fastifyCors = require('@fastify/cors');
const multipart = require('@fastify/multipart');
const fastifyStatic = require('@fastify/static');

const path = require('path');
const fs = require('fs');

const connectDB = require('./db');

const app = Fastify({
  logger: true,
  bodyLimit: 1_000_000
});

app.register(multipart, { 
  limits: { 
    fileSize: 10 * 1024 * 1024 
  } 
});

app.register(fastifyCors, {
  origin: (origin, cb) => {
    const allowedOrigins = [
      'http://localhost:6001',
      'http://localhost:6002',
      'http://localhost:6003',
      'http://localhost:6004',
      'http://localhost:6005',
      'https://pangeneses.com',
      'https://hv4d.pangeneses.com',
      'https://www.pangeneses.com',
      'https://admin.reddragonsociety.com',
      'https://reddragonsociety.com',
      'https://www.reddragonsociety.com',
      'https://baphomet.houseofreddragon.com',
      'https://houseofreddragon.com',
      'https://www.houseofreddragon.com',
    ];

    if (!origin || allowedOrigins.includes(origin)) {
      cb(null, true);
    } else {
      cb(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: [ 'Content-Type', 'Authorization', 'X-Requested-With', 'x-db-origin' ],
  credentials: true,
});

const dataDir = path.join(__dirname, './data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const avatarDir = path.join(__dirname, './avatar');
if (!fs.existsSync(avatarDir)) {
  fs.mkdirSync(avatarDir, { recursive: true });
}

app.addHook('onRequest', (req, reply, done) => {
  console.log(`${req.method} ${req.url}`);
  done();
});

app.get('/', async () => {
  return 'API is running 🚀';
});

app.register(require('./routes/corp.routes'  ), { prefix: '/corp/v1'     });
app.register(require('./routes/data.routes'  ), { prefix: '/corp/data'   });
app.register(require('./routes/auth.routes'  ), { prefix: '/auth'        });
app.register(require('./routes/avatar.routes'), { prefix: '/auth/avatar' });

app.register(fastifyStatic, { root: dataDir,   prefix: '/data/',   });

// app.register(fastifyStatic, { root: avatarDir, prefix: '/avatar/', });

const PORT = process.env.PORT || 50001;

const start = async () => {
  try {
    connectDB();

    await app.ready();

    console.log(app.printRoutes());

    await app.listen({ port: PORT, host: '0.0.0.0' });
    console.log(`Server started on port ${PORT}`);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

start();