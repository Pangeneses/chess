require('dotenv').config();

const express = require('express');
const cors = require("cors");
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

app.use(cors({
  origin: [
    'http://localhost:6001',
    'http://localhost:6002',
    'http://localhost:6003',
    'http://localhost:6004',
    'http://localhost:6005',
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
  ],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: [ 'Content-Type', 'Authorization', 'X-Requested-With', 'x-db-origin' ],
  credentials: true, 
}));

// Global OPTIONS handler (fixes all preflight issues)
app.options('*', (req, res) => {
  res.header('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.header('Access-Control-Allow-Credentials', 'true');
  res.header(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization, X-Requested-With, x-db-origin'
  );
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  return res.sendStatus(204);
});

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
