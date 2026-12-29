// This defines what a "User" looks like in the database.
// You do NOT need to edit this file.

const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 254 },
  password: { type: String, required: true }, // stored as a hashed value, never plain text

  // "Master profile" — saved once, reused as a quick reference when building
  // any resume. Optional fields, all default to empty.
  phone: { type: String, default: '' },
  address: { type: String, default: '' },
  linkedin: { type: String, default: '' },
  github: { type: String, default: '' },
  portfolio: { type: String, default: '' },
  industry: { type: String, default: '' },
  masterQualifications: { type: String, default: '' }, // free-text: degrees, past jobs, achievements, skills
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
