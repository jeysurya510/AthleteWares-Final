// src/cache/redisClient.js

if (process.env.NODE_ENV === 'development') {
  console.log('🟡 Redis skipped (development mode)');

  module.exports = {
    get: async () => null,
    set: async () => null,
    del: async () => null,
    keys: async () => [],
  };

  return;
}

const Redis = require('ioredis');

const redis = new Redis(process.env.REDIS_URL);

redis.on('connect', () => {
  console.log('🧠 Redis connected');
});

redis.on('error', (err) => {
  console.error('❌ Redis error:', err.message);
});

module.exports = redis;
