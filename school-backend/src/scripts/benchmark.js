const path = require('path');
const http = require('http');
const { performance } = require('perf_hooks');
const mongoose = require('mongoose');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const app = require('../../app');
const connectDB = require('../config/db');
const Teacher = require('../models/Teacher');
const Leadership = require('../models/Leadership');
const Committee = require('../models/Committee');
const GalleryAlbum = require('../models/GalleryAlbum');
const Event = require('../models/Event');
const Announcement = require('../models/Announcement');
const ContactMessage = require('../models/ContactMessage');
const AdmissionEnquiry = require('../models/AdmissionEnquiry');
const ActivityLog = require('../models/ActivityLog');

const extractStageNames = (plan, stages = []) => {
  if (!plan || typeof plan !== 'object') return stages;
  if (plan.stage) stages.push(plan.stage);
  if (plan.inputStage) extractStageNames(plan.inputStage, stages);
  if (Array.isArray(plan.inputStages)) {
    plan.inputStages.forEach((child) => extractStageNames(child, stages));
  }
  return stages;
};

const analyzeQuery = async (label, queryBuilder) => {
  const explained = await queryBuilder.explain('executionStats');
  const stats = explained.executionStats || {};
  const winningPlan = explained.queryPlanner?.winningPlan || {};
  const stages = extractStageNames(winningPlan);

  return {
    query: label,
    stages: stages.join(' -> '),
    usesIndex: stages.includes('IXSCAN') || stages.includes('COUNT_SCAN'),
    docsExamined: stats.totalDocsExamined ?? 0,
    keysExamined: stats.totalKeysExamined ?? 0,
    returned: stats.nReturned ?? 0,
    execMs: stats.executionTimeMillis ?? 0,
  };
};

const fetchTiming = (baseUrl, endpoint) =>
  new Promise((resolve, reject) => {
    const start = performance.now();
    http
      .get(`${baseUrl}${endpoint}`, (res) => {
        res.resume();
        res.on('end', () => {
          resolve({
            statusCode: res.statusCode,
            ms: Number((performance.now() - start).toFixed(2)),
          });
        });
      })
      .on('error', reject);
  });

const benchmarkEndpoint = async (baseUrl, endpoint, iterations = 10) => {
  // Warm up connection and model hydration
  await fetchTiming(baseUrl, endpoint);

  const timings = [];
  let statusCode = 200;
  for (let i = 0; i < iterations; i += 1) {
    const res = await fetchTiming(baseUrl, endpoint);
    statusCode = res.statusCode;
    timings.push(res.ms);
  }

  timings.sort((a, b) => a - b);
  const avg = timings.reduce((sum, val) => sum + val, 0) / timings.length;
  const p95Index = Math.min(timings.length - 1, Math.floor(timings.length * 0.95));

  return {
    endpoint,
    status: statusCode,
    minMs: timings[0].toFixed(2),
    avgMs: avg.toFixed(2),
    p95Ms: timings[p95Index].toFixed(2),
    maxMs: timings[timings.length - 1].toFixed(2),
  };
};

const run = async () => {
  await connectDB();

  console.log('\n1. Syncing MongoDB indexes across collections...');
  const indexedModels = [
    Teacher,
    Leadership,
    Committee,
    GalleryAlbum,
    Event,
    Announcement,
    ContactMessage,
    AdmissionEnquiry,
    ActivityLog,
  ];
  await Promise.all(indexedModels.map((Model) => Model.createIndexes()));
  console.log(`Synced indexes on ${indexedModels.length} collections.`);

  console.log('\n2. Explaining critical MongoDB queries (executionStats):');
  const now = new Date();
  const explainResults = await Promise.all([
    analyzeQuery(
      'Teachers public list',
      Teacher.find({ isActive: true, isArchived: false })
        .select('name designation section experience displayOrder')
        .sort({ displayOrder: 1, name: 1 })
    ),
    analyzeQuery(
      'Gallery published latest-first',
      GalleryAlbum.find({ isPublished: true })
        .select('title slug eventDate category coverImage')
        .sort({ eventDate: -1, createdAt: -1 })
    ),
    analyzeQuery(
      'Events published descending',
      Event.find({ isPublished: true }).select('title slug eventDate status').sort({ eventDate: -1 })
    ),
    analyzeQuery(
      'Announcements published active',
      Announcement.find({
        status: 'published',
        isActive: true,
        $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }],
      })
        .select('title type category publishedAt isFeatured')
        .sort({ isFeatured: -1, publishedAt: -1, createdAt: -1 })
    ),
    analyzeQuery(
      'Contact unread messages',
      ContactMessage.find({ isRead: false }).select('name subject status createdAt').sort({ createdAt: -1 })
    ),
    analyzeQuery(
      'Activity logs recent',
      ActivityLog.find().select('action resource summary createdAt').sort({ createdAt: -1 }).limit(15)
    ),
  ]);
  console.table(explainResults);

  console.log('\n3. Benchmarking HTTP API endpoints (10 iterations each after warm-up):');
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const endpoints = [
      '/api/health',
      '/api/settings',
      '/api/about',
      '/api/teachers',
      '/api/leadership',
      '/api/gallery',
      '/api/events',
      '/api/announcements',
    ];
    const results = [];
    for (const ep of endpoints) {
      results.push(await benchmarkEndpoint(baseUrl, ep, 10));
    }
    console.table(results);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await mongoose.connection.close();
  }
};

run().catch(async (err) => {
  console.error('Benchmark failed:', err);
  await mongoose.connection.close().catch(() => {});
  process.exit(1);
});
