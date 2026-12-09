const Teacher = require('../models/Teacher');
const Leadership = require('../models/Leadership');
const GalleryAlbum = require('../models/GalleryAlbum');
const Event = require('../models/Event');
const Announcement = require('../models/Announcement');
const ContactMessage = require('../models/ContactMessage');
const AdmissionEnquiry = require('../models/AdmissionEnquiry');
const ActivityLog = require('../models/ActivityLog');
const { parsePagination } = require('./mediaAssetService');

const getDashboardOverview = async () => {
  const [
    teachersCount,
    activeTeachersCount,
    leadershipCount,
    albumsCount,
    publishedAlbumsCount,
    eventsCount,
    upcomingEventsCount,
    announcementsCount,
    unreadMessagesCount,
    totalMessagesCount,
    pendingAdmissionsCount,
    totalAdmissionsCount,
    recentLogs,
  ] = await Promise.all([
    Teacher.countDocuments({ isArchived: false }),
    Teacher.countDocuments({ isActive: true, isArchived: false }),
    Leadership.countDocuments(),
    GalleryAlbum.countDocuments(),
    GalleryAlbum.countDocuments({ isPublished: true }),
    Event.countDocuments(),
    Event.countDocuments({ status: 'upcoming', isPublished: true }),
    Announcement.countDocuments({ isActive: true }),
    ContactMessage.countDocuments({ isRead: false }),
    ContactMessage.countDocuments(),
    AdmissionEnquiry.countDocuments({
      status: { $in: ['Under Review', 'Interview Scheduled', 'Pending Documents'] },
    }),
    AdmissionEnquiry.countDocuments(),
    ActivityLog.find().select('action resource resourceId adminEmail adminName summary createdAt').sort({ createdAt: -1 }).limit(15).lean(),
  ]);

  return {
    stats: {
      teachers: teachersCount,
      activeTeachers: activeTeachersCount,
      leadership: leadershipCount,
      galleryAlbums: albumsCount,
      publishedAlbums: publishedAlbumsCount,
      events: eventsCount,
      upcomingEvents: upcomingEventsCount,
      announcements: announcementsCount,
      unreadMessages: unreadMessagesCount,
      contactMessages: totalMessagesCount,
      pendingAdmissions: pendingAdmissionsCount,
      admissions: totalAdmissionsCount,
    },
    recentActivity: recentLogs,
  };
};

const listActivityLogs = async (query = {}) => {
  const { page, limit, skip } = parsePagination(query, 30, 100);

  const [items, total] = await Promise.all([
    ActivityLog.find().select('action resource resourceId adminEmail adminName summary createdAt').sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    ActivityLog.countDocuments(),
  ]);

  return { items, total, page, limit };
};

module.exports = {
  getDashboardOverview,
  listActivityLogs,
};
