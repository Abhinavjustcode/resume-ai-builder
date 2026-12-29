// Handles: creating, listing, loading, updating, and deleting a user's
// saved resumes. A user can now have MULTIPLE saved resumes (e.g. one
// base resume + several tailored versions for different jobs).
// You do NOT need to edit this file.

const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const Resume = require('../models/Resume');

// GET /api/resume/list -> lightweight list of all of the user's resumes
// (used by the Profile page). Must be defined before the /:id route below.
router.get('/list', auth, async (req, res) => {
  try {
    const resumes = await Resume.find({ user: req.userId })
      .select('title fullName template resumeType targetJobTitle updatedAt')
      .sort({ updatedAt: -1 });
    res.json(resumes);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// POST /api/resume -> create a brand new resume for the logged-in user
router.post('/', auth, async (req, res) => {
  try {
    const resume = await Resume.create({ ...req.body, user: req.userId });
    res.json(resume);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/resume/:id -> get one specific resume (only if it belongs to this user)
router.get('/:id', auth, async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, user: req.userId });
    if (!resume) return res.status(404).json({ message: 'Resume not found' });
    res.json(resume);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT /api/resume/:id -> update one specific resume (only if it belongs to this user)
router.put('/:id', auth, async (req, res) => {
  try {
    const resume = await Resume.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      { $set: req.body },
      { new: true }
    );
    if (!resume) return res.status(404).json({ message: 'Resume not found' });
    res.json(resume);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// DELETE /api/resume/:id -> delete one specific resume (only if it belongs to this user)
router.delete('/:id', auth, async (req, res) => {
  try {
    const result = await Resume.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!result) return res.status(404).json({ message: 'Resume not found' });
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
