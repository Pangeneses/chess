const subdomainMiddleware = (req, res, next) => {
  const dbOrigin = req.headers['x-db-origin'];

  if (req.headers['x-internal-secret'] === process.env.INTERNAL_SECRET) {
    req.dbName = null;
    return next();
  }

  if (req.method === 'OPTIONS') {
    return next();
  }

  if (dbOrigin === 'reds') {
    req.dbName = 'reds';
  } else if (dbOrigin === 'hord') {
    req.dbName = 'hord';
  } else {
    return res.status(400).json({ error: 'Unknown origin' });
  }

  next();
};

module.exports = subdomainMiddleware;
