const subdomainMiddleware = (req, res, next) => {
  if (req.method === 'OPTIONS') {
    return next();
  }

  const dbOrigin = req.headers['x-db-origin'];

  if (dbOrigin === 'reds') {
    req.dbName = 'reds';
  } else if (dbOrigin === 'hord') {
    req.dbName = 'hord';
  } else {
    return res.status(400).json({ error: 'Unknown origin' });
  }

  next();
};
