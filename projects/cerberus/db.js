const mongoose = require('mongoose');

const connections = {};

async function initConnections() {
  const start = Date.now();
  
  try {
    connections.reds = await mongoose.createConnection(process.env.REDSDB_URI);
    console.log('✅ REDS MongoDB connected');
    
    connections.hord = await mongoose.createConnection(process.env.HORDDB_URI);
    console.log('✅ HORD MongoDB connected');
    
    console.log(`✅ All databases connected in ${Date.now() - start}ms`);
  } catch (err) {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  }
}

function getConnection(dbName) {
  if (!connections[dbName]) {
    throw new Error(`Database connection '${dbName}' not found`);
  }
  return connections[dbName];
}

module.exports = { initConnections, getConnection };