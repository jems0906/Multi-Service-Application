const express = require('express');
const { MongoClient } = require('mongodb');
const { createClient } = require('redis');
const fs = require('fs');

const app = express();
const port = 3000;

const mongoUrl = process.env.MONGO_URL || 'mongodb://localhost:27017/appdb';
const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
const apiSecretFile = process.env.API_SECRET_FILE || './secret.txt';

let mongoClient;
let redisClient;
let apiSecret = '';

// Read secret at startup
try {
  apiSecret = fs.readFileSync(apiSecretFile, 'utf8').trim();
} catch (e) {
  apiSecret = '';
}

app.get('/api/hello', async (req, res) => {
  try {
    await redisClient.set('lastHello', Date.now().toString());
    res.json({ message: `Hello from API! Secret: ${apiSecret}` });
  } catch (err) {
    res.status(500).json({ error: 'Redis error' });
  }
});

app.get('/api/health', async (req, res) => {
  try {
    await mongoClient.db().admin().ping();
    await redisClient.ping();
    res.send('OK');
  } catch (err) {
    res.status(500).send('Unhealthy');
  }
});

async function start() {
  mongoClient = new MongoClient(mongoUrl);
  await mongoClient.connect();
  redisClient = createClient({ url: redisUrl });
  await redisClient.connect();
  app.listen(port, () => console.log(`API listening on ${port}`));
}

start().catch(err => {
  console.error('Startup error:', err);
  process.exit(1);
});
