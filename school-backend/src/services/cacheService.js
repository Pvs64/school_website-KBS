const MAX_MEMORY_ENTRIES = 500;
const memoryStore = new Map();

let redisClient = null;
let redisConnected = false;
let redisErrorMessage = null;

const initRedisClient = () => {
  if (redisClient || !process.env.REDIS_URL) return redisClient;

  try {
    const Redis = require('ioredis');
    redisClient = new Redis(process.env.REDIS_URL, {
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
      lazyConnect: true,
      retryStrategy(times) {
        if (times > 3) return null;
        return Math.min(times * 250, 2000);
      },
    });

    redisClient.on('ready', () => {
      redisConnected = true;
      redisErrorMessage = null;
    });

    redisClient.on('close', () => {
      redisConnected = false;
    });

    redisClient.on('error', (err) => {
      redisConnected = false;
      redisErrorMessage = err.message;
    });

    redisClient.connect().catch((err) => {
      redisConnected = false;
      redisErrorMessage = err.message;
    });
  } catch (err) {
    redisErrorMessage = err.message;
    redisClient = null;
  }

  return redisClient;
};

initRedisClient();

const evictExpiredMemory = () => {
  const now = Date.now();
  for (const [k, entry] of memoryStore.entries()) {
    if (entry.expiresAt <= now) {
      memoryStore.delete(k);
    }
  }
  while (memoryStore.size >= MAX_MEMORY_ENTRIES) {
    const oldestKey = memoryStore.keys().next().value;
    if (!oldestKey) break;
    memoryStore.delete(oldestKey);
  }
};

const get = async (key) => {
  const client = initRedisClient();
  if (client && redisConnected) {
    try {
      const raw = await client.get(key);
      if (raw !== null) return JSON.parse(raw);
      return null;
    } catch {
      // Fall back to in-memory store
    }
  }

  const entry = memoryStore.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    memoryStore.delete(key);
    return null;
  }
  return entry.value;
};

const set = async (key, value, ttlSeconds = 120) => {
  const ttl = Math.max(1, Number(ttlSeconds) || 120);
  evictExpiredMemory();
  memoryStore.set(key, {
    value,
    expiresAt: Date.now() + ttl * 1000,
  });

  const client = initRedisClient();
  if (client && redisConnected) {
    try {
      await client.set(key, JSON.stringify(value), 'EX', ttl);
    } catch {
      // In-memory store remains updated
    }
  }
};

const del = async (key) => {
  memoryStore.delete(key);
  const client = initRedisClient();
  if (client && redisConnected) {
    try {
      await client.del(key);
    } catch {
      // Ignore Redis transient errors during invalidation
    }
  }
};

const delByPrefix = async (...prefixes) => {
  const flatPrefixes = prefixes.flat().filter(Boolean);
  if (flatPrefixes.length === 0) return;

  for (const key of memoryStore.keys()) {
    if (flatPrefixes.some((p) => key.startsWith(p))) {
      memoryStore.delete(key);
    }
  }

  const client = initRedisClient();
  if (client && redisConnected) {
    for (const prefix of flatPrefixes) {
      try {
        let cursor = '0';
        do {
          const [nextCursor, keys] = await client.scan(cursor, 'MATCH', `${prefix}*`, 'COUNT', 100);
          cursor = nextCursor;
          if (keys.length > 0) {
            await client.del(...keys);
          }
        } while (cursor !== '0');
      } catch {
        // Fallback already cleared memory cache
      }
    }
  }
};

const getOrSet = async (key, ttlSeconds, loaderFn) => {
  const cached = await get(key);
  if (cached !== null) {
    return { hit: true, value: cached };
  }
  const value = await loaderFn();
  await set(key, value, ttlSeconds);
  return { hit: false, value };
};

const flushAll = async () => {
  memoryStore.clear();
  const client = initRedisClient();
  if (client && redisConnected) {
    try {
      await client.flushdb();
    } catch {
      // Ignore if offline
    }
  }
};

const getStatus = () => ({
  backend: process.env.REDIS_URL && redisConnected ? 'redis' : 'memory-fallback',
  redisConfigured: Boolean(process.env.REDIS_URL),
  redisConnected,
  redisError: redisErrorMessage,
  memoryEntries: memoryStore.size,
});

const close = async () => {
  if (redisClient) {
    await redisClient.quit().catch(() => {});
    redisClient = null;
    redisConnected = false;
  }
};

module.exports = {
  get,
  set,
  del,
  delByPrefix,
  getOrSet,
  flushAll,
  getStatus,
  close,
};
