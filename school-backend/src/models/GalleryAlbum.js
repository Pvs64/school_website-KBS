const mongoose = require('mongoose');

const photoItemSchema = new mongoose.Schema({
  url: { type: String, required: true },
  publicId: { type: String, default: '' },
  caption: { type: String, trim: true, default: '' },
  order: { type: Number, default: 0 },
  uploadedAt: { type: Date, default: Date.now },
});

const galleryAlbumSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Album title is required'],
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
    category: {
      type: String,
      trim: true,
      default: 'Campus',
    },
    eventDate: {
      type: Date,
      required: [true, 'Event date is required'],
      default: Date.now,
    },
    location: {
      type: String,
      trim: true,
      default: '',
    },
    coverImage: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    photos: {
      type: [photoItemSchema],
      default: [],
    },
    tags: {
      type: [String],
      default: [],
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

galleryAlbumSchema.index({ isPublished: 1, eventDate: -1, createdAt: -1 });
galleryAlbumSchema.index({ isPublished: 1, category: 1, eventDate: -1 });

module.exports = mongoose.model('GalleryAlbum', galleryAlbumSchema);
