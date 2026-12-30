// This defines what a saved "Resume" looks like in the database.
// You do NOT need to edit this file.

const mongoose = require('mongoose');

const educationSchema = new mongoose.Schema({
  degree: String,
  institution: String,
  year: String,
  percentage: String,
}, { _id: false });

const experienceSchema = new mongoose.Schema({
  company: String,
  role: String,
  duration: String,
  location: String,
  description: String,
}, { _id: false });

const projectSchema = new mongoose.Schema({
  title: String,
  description: String,
  link: String,       // live demo / preview link
  githubLink: String, // source code link
}, { _id: false });

// Certifications are now structured (name + issuer + date + link),
// not just plain lines of text — matches how real resumes list them.
const certificationSchema = new mongoose.Schema({
  name: String,
  issuer: String,
  date: String,
  link: String,
}, { _id: false });

// General-purpose links (Portfolio, Behance, personal site, etc.)
// separate from LinkedIn/GitHub which have their own dedicated fields.
const linkSchema = new mongoose.Schema({
  label: String,
  url: String,
}, { _id: false });

const resumeSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  title: { type: String, default: 'Untitled Resume' }, // lets a user save multiple resumes and tell them apart

  fullName: String,
  email: String,
  phone: String,
  linkedin: String,
  github: String,
  address: String,
  links: [linkSchema],

  jobCategory: String,   // e.g. "Software Engineer" - chosen from a dropdown
  resumeType: { type: String, enum: ['base', 'tailored'], default: 'base' },
  targetJobTitle: String, // only used when resumeType is "tailored"
  summary: String,

  education: [educationSchema],
  experience: [experienceSchema],
  projects: [projectSchema],
  skills: [String],
  certifications: [certificationSchema],

  template: { type: String, default: 'modern-ats' }, // which resume design the user picked
  designAccent: { type: String, default: '' }, // hex accent color override
  designFont: { type: String, default: '' },   // sans | serif | mono | classic

  rawText: String,        // plain resume text pasted in for AI analysis
  jobDescription: String, // job description pasted in for tailored ATS matching
  analysis: String,       // saved AI feedback
}, { timestamps: true });

module.exports = mongoose.model('Resume', resumeSchema);
