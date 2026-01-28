// app.js
require('dotenv').config();

const Fastify = require('fastify');
const fastifyCors = require('@fastify/cors');
const multipart = require('@fastify/multipart');
const fastifyStatic = require('@fastify/static');

const path = require('path');
const fs = require('fs');

const connectDB = require('./db'); // Add the DB connection
const routes = require('./routes/auth.routes'); // Ensure your routes are properly registered

// Initialize Fastify instance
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
      'http://localhost:4200',
      'http://localhost:4300',
      'http://localhost:4400',
      'https://pangeneses.com',
      'https://www.pangeneses.com',
      'https://reddragonsociety.com',
      'https://www.reddragonsociety.com',
      'https://houseofreddragon.com',
      'https://www.houseofreddragon.com',
      'https://itsatrap.life',
      'https://www.itsatrap.life',
    ];
    
    if (!origin || allowedOrigins.includes(origin)) {
      cb(null, true);
    } else {
      cb(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: false,
});

// Ensure avatar directory exists
const avatarDir = path.join(__dirname, './img');
if (!fs.existsSync(avatarDir)) {
  fs.mkdirSync(avatarDir, { recursive: true });
}

// Request logging (Optional, Fastify has its built-in logger)
app.addHook('onRequest', (req, reply, done) => {
  console.log(`${req.method} ${req.url}`);
  done();
});

// Health check route
app.get('/', async () => {
  return 'API is running 🚀';
});
app.register(require('./routes/auth.routes'),  { prefix: '/auth/v1' });

// Static avatar route
app.register(fastifyStatic, {
  root: avatarDir,
  prefix: '/img/',
});

// Start the server
const PORT = process.env.PORT || 8080;

const start = async () => {
  try {
    connectDB();

    // 🔴 wait for all plugins + routes to finish registering
    await app.ready();

    // 🔴 NOW this is truthful
    console.log(app.printRoutes());

    await app.listen({ port: PORT, host: '0.0.0.0' });
    console.log(`Server started on port ${PORT}`);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

start();