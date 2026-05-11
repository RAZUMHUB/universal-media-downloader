import mongoose from 'mongoose';

const downloadSchema = new mongoose.Schema({
  sessionId:  { type: String, index: true },
  url:        { type: String, required: true },
  platform:   { type: String },
  title:      { type: String },
  thumbnail:  { type: String },
  format:     { type: String },
  quality:    { type: String },
  filesize:   { type: Number },
  isFavorite: { type: Boolean, default: false },
  ip:         { type: String },
  createdAt:  { type: Date, default: Date.now },
});

downloadSchema.index({ sessionId: 1, createdAt: -1 });
downloadSchema.index({ sessionId: 1, isFavorite: 1 });
downloadSchema.index({ createdAt: 1 }, { expireAfterSeconds: 7776000 }); // 90-day TTL

export const Download = mongoose.model('Download', downloadSchema);
