const redis = require('./redisClient');

exports.getCache = async (key) => {
  const data = await redis.get(key);
  return data ? JSON.parse(data) : null;
};

exports.setCache = async (key, value, ttl = 300) => {
  await redis.set(key, JSON.stringify(value), 'EX', ttl);
};

exports.delCache = async (pattern) => {
  const keys = await redis.keys(pattern);
  if (keys.length > 0) {
    await redis.del(keys);
  }
};
