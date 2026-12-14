const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = require('./src/config/db');
const cacheService = require('./src/services/cacheService');
const cmsService = require('./src/services/cmsService');
const { apiLimiter } = require('./src/middleware/rateLimiters');
const { sanitizeRequest, verifyCsrfOrigin } = require('./src/middleware/securityMiddleware');
const { notFound, errorHandler, ApiError } = require('./src/middleware/errorMiddleware');
const { requestLogger } = require('./src/utils/logger');
const { registerProcessHandlers } = require('./src/utils/errorMonitor');
const { getLiveness, getReadiness } = require('./src/controllers/healthController');

const authRoutes = require('./src/routes/authRoutes');
const uploadRoutes = require('./src/routes/uploadRoutes');
const teacherRoutes = require('./src/routes/teacherRoutes');
const leadershipRoutes = require('./src/routes/leadershipRoutes');
const galleryRoutes = require('./src/routes/galleryRoutes');
const eventRoutes = require('./src/routes/eventRoutes');
const announcementRoutes = require('./src/routes/announcementRoutes');
const settingsRoutes = require('./src/routes/settingsRoutes');
const aboutRoutes = require('./src/routes/aboutRoutes');
const committeeRoutes = require('./src/routes/committeeRoutes');
const academicsRoutes = require('./src/routes/academicsRoutes');
const admissionsRoutes = require('./src/routes/admissionsRoutes');
const contactRoutes = require('./src/routes/contactRoutes');
const dashboardRoutes = require('./src/routes/dashboardRoutes');

const app = express();

// Trust first proxy (needed for rate limiter & secure cookies behind reverse proxies)
app.set('trust proxy', 1);

// Security Headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// CORS
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new ApiError(403, 'Origin not allowed by CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Requested-With',
      'Idempotency-Key',
      'X-Idempotency-Key',
    ],
  })
);

app.use(requestLogger);
app.use(compression());
app.use(cookieParser());
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

// Request sanitization (NoSQL operator stripping & prototype pollution guard) and CSRF origin check
app.use(sanitizeRequest);
app.use('/api', verifyCsrfOrigin);

// Static assets (default bundled assets + local upload fallback)
app.use('/defaults', express.static(path.resolve(__dirname, 'public/defaults')));
app.use('/uploads', express.static(path.resolve(__dirname, 'uploads')));

// Health endpoints
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'School CMS API is operational',
    version: '3.0.0',
  });
});

app.get('/api/health', getLiveness);
app.get('/api/health/ready', getReadiness);

// Rate limit API traffic
app.use('/api', apiLimiter);

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/teachers', teacherRoutes);
app.use('/api/leadership', leadershipRoutes);
app.use('/api/gallery', galleryRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/about', aboutRoutes);
app.use('/api/committees', committeeRoutes);
app.use('/api/academics', academicsRoutes);
app.use('/api/admissions', admissionsRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/dashboard', dashboardRoutes);

// 404 & Error Handling
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const warmPublicCaches = async () => {
  try {
    const [settings, about, academics, admissions] = await Promise.all([
      cmsService.getSingletonContent('SiteSetting').catch(() => null),
      cmsService.getSingletonContent('AboutContent').catch(() => null),
      cmsService.getSingletonContent('AcademicContent').catch(() => null),
      cmsService.getSingletonContent('AdmissionContent').catch(() => null),
    ]);
    await Promise.all([
      settings ? cacheService.set('cache:settings:/api/settings', { success: true, data: settings }, 300) : null,
      about ? cacheService.set('cache:about:/api/about', { success: true, data: about }, 300) : null,
      academics ? cacheService.set('cache:academics:/api/academics', { success: true, data: academics }, 300) : null,
      admissions ? cacheService.set('cache:admissions:/api/admissions', { success: true, data: admissions }, 300) : null,
    ]);
  } catch {
    // Non-fatal cache warmup
  }
};

const startServer = async () => {
  try {
    await connectDB();
    warmPublicCaches();
    const server = app.listen(PORT, () => {
      console.log(`School CMS API listening on port ${PORT}`);
    });

    const shutdown = (signal) => {
      console.log(`${signal} received: closing HTTP server and MongoDB connection`);
      server.close(async () => {
        await cacheService.close().catch(() => { });
        await mongoose.connection.close().catch(() => { });
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
};

if (require.main === module) {
  registerProcessHandlers();
  startServer();
}

module.exports = app;
