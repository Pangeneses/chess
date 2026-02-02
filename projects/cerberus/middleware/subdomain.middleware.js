const subdomainMiddleware = (req, res, next) => {
  const host = req.get('host');
  
  if (host.includes('reddragonsociety.com')) {
    req.dbName = 'reds';
  } else if (host.includes('houseofreddragon.com')) {
    req.dbName = 'hord';
  } else {
    return res.status(400).json({ error: 'Unknown domain' });
  }
  
  req.subdomain = host.split('.')[0];
  next();
};

module.exports = subdomainMiddleware;