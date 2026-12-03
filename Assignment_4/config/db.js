const { MongoClient } = require('mongodb');

let db; 

async function connectDB() {
  const client = new MongoClient(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 }); 
  db = client.db(process.env.DB_NAME);

  await db.collection('users').createIndex({ email: 1 }, { unique: true });
  await db.collection('users').createIndex({ username: 1 }, { unique: true });

  console.log('MongoDB connected: ' + process.env.DB_NAME);
}

function getDB() {
  if (!db) {
    throw new Error('Database is not connected yet');
  }
  return db;
}

module.exports = { connectDB, getDB };
