const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const connectDB = require('../config/db');
const User = require('../models/User');
const Teacher = require('../models/Teacher');
const Leadership = require('../models/Leadership');
const GalleryAlbum = require('../models/GalleryAlbum');
const Event = require('../models/Event');
const Announcement = require('../models/Announcement');
const SiteSetting = require('../models/SiteSetting');
const AboutContent = require('../models/AboutContent');
const Committee = require('../models/Committee');
const AcademicContent = require('../models/AcademicContent');
const AdmissionContent = require('../models/AdmissionContent');
const ContactMessage = require('../models/ContactMessage');
const AdmissionEnquiry = require('../models/AdmissionEnquiry');

const {
  seedSiteSettings,
  seedAboutContent,
  seedLeadership,
  seedCommittees,
  seedAcademicContent,
  seedAdmissionContent,
  seedEvents,
} = require('./seedData');

const {
  seedAnnouncements,
  seedTeachers,
  seedGalleryAlbums,
  seedContactMessages,
  seedAdmissionEnquiries,
} = require('./seedLegacyData');

const runSeed = async () => {
  await connectDB();

  // 1. Seed initial Admin user from environment variables
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminName = process.env.ADMIN_NAME || 'Administrator';

  if (adminEmail && adminPassword) {
    const existingAdmin = await User.findOne({ email: adminEmail.toLowerCase() });
    if (!existingAdmin) {
      const passwordHash = await User.hashPassword(adminPassword);
      await User.create({
        name: adminName,
        email: adminEmail.toLowerCase(),
        passwordHash,
        role: 'admin',
        isActive: true,
      });
      console.log(`Seeded initial admin user: ${adminEmail}`);
    } else {
      console.log(`Admin user already exists: ${adminEmail}`);
    }
  } else {
    console.warn('ADMIN_EMAIL or ADMIN_PASSWORD not set in .env; skipped admin creation.');
  }

  // 2. Singleton CMS Documents
  if (!(await SiteSetting.findOne({ key: 'main' }))) {
    await SiteSetting.create(seedSiteSettings);
    console.log('Seeded SiteSetting (main)');
  }
  if (!(await AboutContent.findOne({ key: 'main' }))) {
    await AboutContent.create(seedAboutContent);
    console.log('Seeded AboutContent (main)');
  }
  if (!(await AcademicContent.findOne({ key: 'main' }))) {
    await AcademicContent.create(seedAcademicContent);
    console.log('Seeded AcademicContent (main)');
  }
  if (!(await AdmissionContent.findOne({ key: 'main' }))) {
    await AdmissionContent.create(seedAdmissionContent);
    console.log('Seeded AdmissionContent (main)');
  }

  // 3. Collections
  if ((await Leadership.countDocuments()) === 0) {
    await Leadership.insertMany(seedLeadership);
    console.log(`Seeded ${seedLeadership.length} Leadership profiles`);
  }
  if ((await Committee.countDocuments()) === 0) {
    await Committee.insertMany(seedCommittees);
    console.log(`Seeded ${seedCommittees.length} Committees`);
  }
  if ((await Announcement.countDocuments()) === 0) {
    await Announcement.insertMany(seedAnnouncements);
    console.log(`Seeded ${seedAnnouncements.length} Announcements`);
  }
  if ((await Teacher.countDocuments()) === 0) {
    await Teacher.insertMany(seedTeachers);
    console.log(`Seeded ${seedTeachers.length} Teachers`);
  }
  if ((await GalleryAlbum.countDocuments()) === 0) {
    await GalleryAlbum.insertMany(seedGalleryAlbums);
    console.log(`Seeded ${seedGalleryAlbums.length} Gallery Albums`);
  }
  if ((await ContactMessage.countDocuments()) === 0) {
    await ContactMessage.insertMany(seedContactMessages);
    console.log(`Seeded ${seedContactMessages.length} Contact Messages`);
  }
  if ((await AdmissionEnquiry.countDocuments()) === 0) {
    await AdmissionEnquiry.insertMany(seedAdmissionEnquiries);
    console.log(`Seeded ${seedAdmissionEnquiries.length} Admission Enquiries`);
  }

  // 4. Events linked to gallery albums
  if ((await Event.countDocuments()) === 0) {
    const albums = await GalleryAlbum.find({}, '_id slug').lean();
    const albumBySlug = new Map(albums.map((a) => [a.slug, a._id]));
    const docs = seedEvents.map(({ linkedAlbumSlug, ...ev }) => ({
      ...ev,
      galleryAlbumId: linkedAlbumSlug ? albumBySlug.get(linkedAlbumSlug) || null : null,
    }));
    await Event.insertMany(docs);
    console.log(`Seeded ${docs.length} Events`);
  }

  console.log('Database seed complete.');
  process.exit(0);
};

runSeed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
