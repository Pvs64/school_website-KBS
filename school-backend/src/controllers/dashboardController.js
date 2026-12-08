const Teacher = require('../models/Teacher');
const Leadership = require('../models/Leadership');
const GalleryAlbum = require('../models/GalleryAlbum');
const Event = require('../models/Event');
const Announcement = require('../models/Announcement');
const ContactMessage = require('../models/ContactMessage');
const AdmissionEnquiry = require('../models/AdmissionEnquiry');
const ActivityLog = require('../models/ActivityLog');
const { asyncHandler } = require('../middleware/errorMiddleware');

const getDashboardOverview = asyncHandler(async (req, res) => {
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
    ActivityLog.find().sort({ createdAt: -1 }).limit(15).lean(),
  ]);

  res.json({
    success: true,
    data: {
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
    },
  });
});

const getActivityLogs = asyncHandler(async (req, res) => {
  const { page = 1, limit = 30 } = req.query;
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 30));

  const [logs, total] = await Promise.all([
    ActivityLog.find()
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean(),
    ActivityLog.countDocuments(),
  ]);

  res.json({
    success: true,
    count: logs.length,
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum) || 1,
    data: logs,
  });
});

module.exports = {
  getDashboardOverview,
  getActivityLogs,
};
