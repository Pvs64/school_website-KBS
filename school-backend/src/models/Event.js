const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      maxlength: 160,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    eventDate: {
      type: Date,
      required: [true, 'Event date is required'],
    },
    endDate: {
      type: Date,
    },
    timeLabel: {
      type: String,
      trim: true,
      default: '',
    },
    venue: {
      type: String,
      trim: true,
      default: '',
    },
    category: {
      type: String,
      enum: ['Academic', 'Holiday', 'PTM', 'Competition', 'Celebration', 'Ceremony', 'Observation', 'Sports', 'Cultural', 'Other'],
      default: 'Academic',
    },
    coverImage: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    registrationInfo: {
      type: String,
      trim: true,
      default: '',
    },
    externalLink: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['upcoming', 'completed', 'cancelled'],
      default: 'upcoming',
    },
    highlight: {
      type: Boolean,
      default: false,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    galleryAlbumId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'GalleryAlbum',
      default: null,
    },
  },
  { timestamps: true }
);

eventSchema.index({ isPublished: 1, eventDate: -1 });
eventSchema.index({ isPublished: 1, status: 1, eventDate: -1 });
eventSchema.index({ isPublished: 1, category: 1, eventDate: -1 });
eventSchema.index({ galleryAlbumId: 1 });

module.exports = mongoose.model('Event', eventSchema);
