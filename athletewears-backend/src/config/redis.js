// src/config/redis.js

let redisClient = null;

if (process.env.NODE_ENV === 'production') {
  const { createClient } = require('redis');

  redisClient = createClient({
    url: process.env.REDIS_URL
  });

  redisClient.on('connect', () => {
    console.log('✅ Redis connected');
  });

  redisClient.on('error', (err) => {
    console.error('❌ Redis error', err.message);
  });

  redisClient.connect();
} else {
  // DEV MODE → dummy client (no-op)
  console.log('⚠️ Redis disabled (development mode)');

  redisClient = {
    get: async () => null,
    set: async () => null,
    del: async () => null
  };
}

module.exports = redisClient;
