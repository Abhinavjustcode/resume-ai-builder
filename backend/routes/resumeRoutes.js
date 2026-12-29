const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const Resume = require('../models/Resume');

const STRING_FIELDS = {
  title: 160, fullName: 120, email: 254, phone: 40, linkedin: 300, github: 300,
  address: 200, jobCategory: 120, targetJobTitle: 160, summary: 4000,
  template: 60, designAccent: 20, designFont: 20, rawText: 30000, jobDescription: 30000, analysis: 30000,
};
const ARRAY_FIELDS = {
  links: ['label', 'url'],
  education: ['degree', 'institution', 'year', 'percentage'],
  experience: ['company', 'role', 'duration', 'location', 'description'],
  projects: ['title', 'description', 'link', 'githubLink'],
  certifications: ['name', 'issuer', 'date', 'link'],
};
const clean = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

// Allowlist + cap every field. This prevents mass-assignment (e.g. changing
// a resume's owner) and oversized documents.
function sanitizeResume(body = {}) {
  const out = {};
  for (const [field, max] of Object.entries(STRING_FIELDS)) {
    if (body[field] !== undefined) out[field] = clean(body[field], max);
  }
  if (body.resumeType !== undefined) {
    out.resumeType = body.resumeType === 'tailored' ? 'tailored' : 'base';
  }
  if (Array.isArray(body.skills)) {
    const seen = new Set();
    out.skills = body.skills.map((s) => clean(s, 80)).filter((s) => {
      const key = s.toLowerCase();
      if (!s || seen.has(key)) return false;
      seen.add(key); return true;
    }).slice(0, 60);
  }
  for (const [field, keys] of Object.entries(ARRAY_FIELDS)) {
    if (!Array.isArray(body[field])) continue;
    out[field] = body[field].slice(0, 30).map((item) => {
      const row = {};
      for (const key of keys) row[key] = clean(item?.[key], key === 'description' ? 4000 : 500);
      return row;
    });
  }
  if (out.title === '') out.title = 'Untitled Resume';
  return out;
}

function validId(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(404).json({ message: 'Resume not found.' });
    return false;
  }
  return true;
}
function serverError(res, err) {
  console.error('Resume error:', err.message);
  return res.status(500).json({ message: 'Server error. Please try again.' });
}

router.get('/list', auth, async (req, res) => {
  try {
    const resumes = await Resume.find({ user: req.userId })
      .select('title fullName template resumeType targetJobTitle updatedAt')
      .sort({ updatedAt: -1 }).limit(100);
    return res.json(resumes);
  } catch (err) { return serverError(res, err); }
});

router.post('/', auth, async (req, res) => {
  try {
    const resume = await Resume.create({ ...sanitizeResume(req.body), user: req.userId });
    return res.status(201).json(resume);
  } catch (err) { return serverError(res, err); }
});

router.get('/:id', auth, async (req, res) => {
  if (!validId(req, res)) return undefined;
  try {
    const resume = await Resume.findOne({ _id: req.params.id, user: req.userId });
    if (!resume) return res.status(404).json({ message: 'Resume not found.' });
    return res.json(resume);
  } catch (err) { return serverError(res, err); }
});

router.put('/:id', auth, async (req, res) => {
  if (!validId(req, res)) return undefined;
  try {
    const resume = await Resume.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      { $set: sanitizeResume(req.body) },
      { new: true, runValidators: true },
    );
    if (!resume) return res.status(404).json({ message: 'Resume not found.' });
    return res.json(resume);
  } catch (err) { return serverError(res, err); }
});

router.delete('/:id', auth, async (req, res) => {
  if (!validId(req, res)) return undefined;
  try {
    const result = await Resume.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!result) return res.status(404).json({ message: 'Resume not found.' });
    return res.json({ deleted: true });
  } catch (err) { return serverError(res, err); }
});

module.exports = router;
