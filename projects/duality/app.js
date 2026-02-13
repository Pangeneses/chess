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

// Enable multipart handling for file uploads with size limit
app.register(multipart, { 
  limits: { 
    fileSize: 10 * 1024 * 1024 // 10 MB
  } 
});

// Enable CORS with specific origins
app.register(fastifyCors, {
  origin: (origin, cb) => {
    const allowedOrigins = [
      'http://localhost:6001',
      'http://localhost:6002',
      'http://localhost:6003',
      'http://localhost:6004',
      'http://localhost:6005',
      'https://pangeneses.com',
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
  allowedHeaders: ['Content-Type', 'Authorization', 'X-DB-Origin'],
  credentials: false,
});

// Set up directories
const dataDir = path.join(__dirname, './data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const avatarDir = path.join(__dirname, './avatar');
if (!fs.existsSync(avatarDir)) {
  fs.mkdirSync(avatarDir, { recursive: true });
}

// Log each incoming request
app.addHook('onRequest', (req, reply, done) => {
  console.log(`${req.method} ${req.url}`);
  done();
});

// Serve static files from /data and /avatar
app.register(fastifyStatic, { root: dataDir, prefix: '/data/' });
app.register(fastifyStatic, { root: avatarDir, prefix: '/avatar/' });

// API Routes
app.get('/', async () => {
  return 'API is running 🚀';
});

app.register(require('./routes/corp.routes'), { prefix: '/corp/v1' });
app.register(require('./routes/data.routes'), { prefix: '/corp/data' });
app.register(require('./routes/auth.routes'), { prefix: '/auth' });
app.register(require('./routes/avatar.routes'), { prefix: '/auth/avatar' });

// Connect to database
const start = async () => {
  try {
    connectDB();
    await app.ready();
    console.log(app.printRoutes());
    await app.listen({ port: process.env.PORT || 50001, host: '0.0.0.0' });
    console.log(`Server started on port ${process.env.PORT || 50001}`);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

start();
