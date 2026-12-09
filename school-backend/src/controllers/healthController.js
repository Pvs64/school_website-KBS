const mongoose = require('mongoose');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');
const cacheService = require('../services/cacheService');
const { getMonitorStats } = require('../utils/errorMonitor');

const getLiveness = (req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(dbReady ? 200 : 503).json({
    success: dbReady,
    status: dbReady ? 'healthy' : 'degraded',
    database: dbReady ? 'connected' : 'disconnected',
    cache: cacheService.getStatus().backend,
    uptime: Number(process.uptime().toFixed(2)),
    timestamp: new Date().toISOString(),
  });
};

const getReadiness = async (req, res) => {
  const checks = {
    mongodb: { status: 'down' },
    cache: cacheService.getStatus(),
    mediaStorage: {
      provider: isCloudinaryConfigured() ? 'cloudinary' : 'local-disk',
      status: isCloudinaryConfigured() ? 'configured' : 'fallback',
    },
  };

  if (mongoose.connection.readyState === 1 && mongoose.connection.db) {
    const start = process.hrtime.bigint();
    try {
      await mongoose.connection.db.admin().ping();
      checks.mongodb = {
        status: 'up',
        latencyMs: Number((Number(process.hrtime.bigint() - start) / 1e6).toFixed(2)),
      };
    } catch (err) {
      checks.mongodb = { status: 'error', error: err.message };
    }
  }

  if (req.query.deep === 'true' && isCloudinaryConfigured()) {
    try {
      await cloudinary.api.ping();
      checks.mediaStorage.status = 'reachable';
    } catch (err) {
      checks.mediaStorage.status = 'degraded';
      checks.mediaStorage.error = err.message;
    }
  }

  const mem = process.memoryUsage();
  const ready = checks.mongodb.status === 'up';

  res.status(ready ? 200 : 503).json({
    success: ready,
    status: ready ? 'ready' : 'not_ready',
    uptime: Number(process.uptime().toFixed(2)),
    memoryMb: {
      rss: Number((mem.rss / 1024 / 1024).toFixed(1)),
      heapUsed: Number((mem.heapUsed / 1024 / 1024).toFixed(1)),
    },
    errorMonitor: getMonitorStats(),
    dependencies: checks,
    timestamp: new Date().toISOString(),
  });
};

module.exports = {
  getLiveness,
  getReadiness,
};
