require('dotenv').config();

const express = require('express');
const cors = require("cors");
const connectDB = require('./db');

const routes = require('./routes');
const imageRoutes = require('./routes/images.routes');

const app = express();

app.use(cors({
  origin: [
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
  ],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: false,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.json({ limit: '1mb' }));

const fs = require('fs');
const path = require('path');

const assetsDir = path.join(__dirname, './assets');
if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir, { recursive: true });
}

app.use((req, res, next) => {
  console.log(`${req.method} ${req.originalUrl}`);
  next();
});

app.get('/', (req, res) => {
  res.send('API is running 🚀');
});

app.use('/api/v1', routes);
app.use('/api/assets', imageRoutes);

app.use('/assets', express.static('assets'));

const PORT = process.env.PORT || 8090;

connectDB();

app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});
