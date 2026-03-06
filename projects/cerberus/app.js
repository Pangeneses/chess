require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { initConnections } = require('./db');
const http = require('http');

const { initializeMediasoup } = require('./services/mediasoup.service');
const { initializeSFUSignaling } = require('./services/sfu-signaling.service');

const fs = require('fs');
const path = require('path');

const apiRoutes = require('./routes/api.routes');
const publicRoutes = require('./routes/public.routes');

const app = express();

const server = http.createServer(app);

initializeSFUSignaling(server);

app.use(express.json({ limit: '100000mb' }));
app.use(express.urlencoded({ limit: '100000mb', extended: true }));

app.use(
  '/api/v1',
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      const allowed = [
        'https://pangeneses.com',
        'https://upload.pangeneses.com',
        'https://hv4d.pangeneses.com',
        'https://www.pangeneses.com',
        'https://admin.reddragonsociety.com',
        'https://reddragonsociety.com',
        'https://www.reddragonsociety.com',
        'https://baphomet.houseofreddragon.com',
        'https://houseofreddragon.com',
        'https://www.houseofreddragon.com',
      ];
      if (allowed.includes(origin)) return callback(null, true);
      return callback(new Error('Unknown origin'));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Requested-With',
      'x-db-origin',
      'x-internal-secret',
    ],
    credentials: true,
    preflightContinue: false,
    optionsSuccessStatus: 204,
  }),
);

const publicDir = path.join(__dirname, './public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

app.use((req, res, next) => {
  console.log(`${req.method} ${req.originalUrl}`);
  next();
});

app.get('/', (req, res) => {
  res.send('API is running 🚀');
});

app.use('/api/v1', apiRoutes);
app.use('/api/public', publicRoutes);
app.use('/public', express.static('public'));

const PORT = process.env.PORT || 50002;

async function startServer() {
  try {
    await initConnections();
    console.log('Database connections initialized');

    await initializeMediasoup();
    console.log('Mediasoup initialized');

    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
