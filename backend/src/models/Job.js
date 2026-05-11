import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema({
  jobId:       { type: String, required: true, unique: true, index: true },
  status:      { type: String, enum: ['pending','processing','completed','failed'], default: 'pending' },
  progress:    { type: Number, default: 0 },
  url:         { type: String, required: true },
  format:      { type: String },
  quality:     { type: String },
  audioBitrate:{ type: Number },
  title:       { type: String },
  outputPath:  { type: String },
  filesize:    { type: Number },
  error:       { type: String },
  ip:          { type: String },
  createdAt:   { type: Date, default: Date.now },
  startedAt:   { type: Date },
  completedAt: { type: Date },
  failedAt:    { type: Date },
  expiresAt:   { type: Date, index: { expireAfterSeconds: 0 } },
  updatedAt:   { type: Date },
});

export const JobStatus = mongoose.model('JobStatus', jobSchema);
