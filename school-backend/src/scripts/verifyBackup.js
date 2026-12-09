const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const mongoose = require('mongoose');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const connectDB = require('../config/db');
const Teacher = require('../models/Teacher');
const GalleryAlbum = require('../models/GalleryAlbum');
const Event = require('../models/Event');
const Announcement = require('../models/Announcement');

const sha256 = (content) => crypto.createHash('sha256').update(content, 'utf8').digest('hex');

const resolveLatestSnapshot = async (backupRoot) => {
  if (!fs.existsSync(backupRoot)) {
    throw new Error(`No backups directory found at ${backupRoot}. Run "npm run backup" first.`);
  }
  const entries = await fs.promises.readdir(backupRoot, { withFileTypes: true });
  const dirs = entries
    .filter((d) => d.isDirectory() && d.name.startsWith('backup-'))
    .map((d) => d.name)
    .sort()
    .reverse();

  if (dirs.length === 0) {
    throw new Error('No backup snapshots found. Run "npm run backup" first.');
  }
  return path.join(backupRoot, dirs[0]);
};

const verifyBackup = async () => {
  const backupRoot = path.resolve(__dirname, '../../backups');
  const snapshotDir = process.argv[2]
    ? path.resolve(process.argv[2])
    : await resolveLatestSnapshot(backupRoot);

  const manifestPath = path.join(snapshotDir, 'metadata.json');
  if (!fs.existsSync(manifestPath)) {
    throw new Error(`Missing metadata.json in ${snapshotDir}`);
  }

  const manifest = JSON.parse(await fs.promises.readFile(manifestPath, 'utf8'));
  const report = [];

  for (const [collection, meta] of Object.entries(manifest.collections || {})) {
    const filePath = path.join(snapshotDir, meta.file);
    if (!fs.existsSync(filePath)) {
      throw new Error(`Missing backup file for collection ${collection}: ${meta.file}`);
    }

    const content = await fs.promises.readFile(filePath, 'utf8');
    const actualHash = sha256(content);
    if (actualHash !== meta.sha256) {
      throw new Error(`Checksum mismatch on ${meta.file}: expected ${meta.sha256}, got ${actualHash}`);
    }

    const parsed = JSON.parse(content);
    if (!Array.isArray(parsed) || parsed.length !== meta.count) {
      throw new Error(`Record count mismatch on ${meta.file}: expected ${meta.count}`);
    }

    report.push({
      collection,
      count: parsed.length,
      checksumMatch: true,
    });
  }

  if (process.env.MONGODB_URI) {
    await connectDB();
    try {
      const [teachersCount, albumsCount, eventsCount, announcementsCount] = await Promise.all([
        Teacher.countDocuments(),
        GalleryAlbum.countDocuments(),
        Event.countDocuments(),
        Announcement.countDocuments(),
      ]);
      const liveCounts = [
        ['teachers', teachersCount],
        ['galleryAlbums', albumsCount],
        ['events', eventsCount],
        ['announcements', announcementsCount],
      ];
      for (const [name, liveCount] of liveCounts) {
        const backedCount = manifest.collections[name]?.count;
        if (backedCount !== liveCount) {
          console.warn(
            `Warning: live count for ${name} (${liveCount}) differs from snapshot (${backedCount})`
          );
        }
      }
    } finally {
      await mongoose.connection.close();
    }
  }

  console.log(`Verified backup snapshot: ${snapshotDir}`);
  console.table(report);
  console.log('ALL BACKUP INTEGRITY CHECKS PASSED!');
};

verifyBackup().catch(async (err) => {
  console.error('Backup verification failed:', err.message);
  await mongoose.connection.close().catch(() => {});
  process.exit(1);
});
