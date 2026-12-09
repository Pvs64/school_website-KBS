const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const mongoose = require('mongoose');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const connectDB = require('../config/db');
const User = require('../models/User');
const Teacher = require('../models/Teacher');
const Leadership = require('../models/Leadership');
const Committee = require('../models/Committee');
const GalleryAlbum = require('../models/GalleryAlbum');
const Event = require('../models/Event');
const Announcement = require('../models/Announcement');
const SiteSetting = require('../models/SiteSetting');
const AboutContent = require('../models/AboutContent');
const AcademicContent = require('../models/AcademicContent');
const AdmissionContent = require('../models/AdmissionContent');
const ContactMessage = require('../models/ContactMessage');
const AdmissionEnquiry = require('../models/AdmissionEnquiry');
const ActivityLog = require('../models/ActivityLog');

const COLLECTIONS = [
  { name: 'users', Model: User, select: '-failedLoginAttempts -lockUntil' },
  { name: 'teachers', Model: Teacher },
  { name: 'leadership', Model: Leadership },
  { name: 'committees', Model: Committee },
  { name: 'galleryAlbums', Model: GalleryAlbum },
  { name: 'events', Model: Event },
  { name: 'announcements', Model: Announcement },
  { name: 'siteSettings', Model: SiteSetting },
  { name: 'aboutContents', Model: AboutContent },
  { name: 'academicContents', Model: AcademicContent },
  { name: 'admissionContents', Model: AdmissionContent },
  { name: 'contactMessages', Model: ContactMessage },
  { name: 'admissionEnquiries', Model: AdmissionEnquiry },
  { name: 'activityLogs', Model: ActivityLog },
];

const sha256 = (content) => crypto.createHash('sha256').update(content, 'utf8').digest('hex');

const runBackup = async () => {
  await connectDB();

  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupRoot = path.resolve(__dirname, '../../backups');
  const snapshotDir = path.join(backupRoot, `backup-${stamp}`);
  await fs.promises.mkdir(snapshotDir, { recursive: true });

  const manifest = {
    createdAt: new Date().toISOString(),
    database: mongoose.connection.name,
    collections: {},
    totalDocuments: 0,
  };

  try {
    for (const { name, Model, select } of COLLECTIONS) {
      let query = Model.find().sort({ _id: 1 });
      if (select) query = query.select(select);
      const docs = await query.lean();

      const serialized = JSON.stringify(docs, null, 2);
      const filename = `${name}.json`;
      await fs.promises.writeFile(path.join(snapshotDir, filename), serialized, 'utf8');

      manifest.collections[name] = {
        file: filename,
        count: docs.length,
        sha256: sha256(serialized),
        bytes: Buffer.byteLength(serialized, 'utf8'),
      };
      manifest.totalDocuments += docs.length;
    }

    await fs.promises.writeFile(
      path.join(snapshotDir, 'metadata.json'),
      JSON.stringify(manifest, null, 2),
      'utf8'
    );

    console.log(`Backup created successfully at: ${snapshotDir}`);
    console.log(`Total collections: ${COLLECTIONS.length}, total documents: ${manifest.totalDocuments}`);
  } finally {
    await mongoose.connection.close();
  }
};

runBackup().catch(async (err) => {
  console.error('Backup failed:', err.message);
  await mongoose.connection.close().catch(() => {});
  process.exit(1);
});
