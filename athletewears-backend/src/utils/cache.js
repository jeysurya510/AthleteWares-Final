// src/utils/cache.js

const redisClient = require('../config/redis');

exports.getCache = async (key) => {
  try {
    return await redisClient.get(key);
  } catch {
    return null;
  }
};

exports.setCache = async (key, value, ttl = 300) => {
  try {
    await redisClient.set(key, JSON.stringify(value), {
      EX: ttl
    });
  } catch {
    // silently fail in dev
  }
};

exports.delCache = async (key) => {
  try {
    await redisClient.del(key);
  } catch {
    // silently fail
  }
};
