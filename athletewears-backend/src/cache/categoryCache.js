const redis = require('./redisClient');

exports.getCategoryCache = async (key) => {
  const data = await redis.get(key);
  return data ? JSON.parse(data) : null;
};

exports.setCategoryCache = async (key, value, ttl = 300) => {
  await redis.set(key, JSON.stringify(value), 'EX', ttl);
};

exports.clearCategoryCache = async () => {
  const keys = await redis.keys('categories:*');
  if (keys.length > 0) {
    await redis.del(keys);
  }
};
