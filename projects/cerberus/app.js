require('dotenv').config();

const express = require('express');
const cors = require("cors");
const { initConnections } = require('./db'); // Changed this line

const fs = require('fs');
const path = require('path');

const apiRoutes = require('./routes/api.routes');
const publicRoutes = require('./routes/public.routes');

const app = express();

app.use(express.json({ limit: '5000mb' }));
app.use(express.urlencoded({ limit: '5000mb', extended: true }));

app.use(cors({
  origin: [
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
  ],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-DB-Origin'],
  credentials: false,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.json({ limit: '1mb' }));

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

const PORT = process.env.PORT || 500002;

initConnections().then(() => {
  app.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`);
  });
});