const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/authMiddleware');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const clean = (v, max = 300) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const normalizeEmail = (v) => clean(v, 254).toLowerCase();

function signToken(user) {
  return jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
}
function publicUser(user) {
  return { id: user._id, name: user.name, email: user.email };
}
function serverError(res, err) {
  console.error('Auth error:', err.message);
  return res.status(500).json({ message: 'Server error. Please try again.' });
}

router.post('/signup', async (req, res) => {
  try {
    const name = clean(req.body?.name, 100);
    const email = normalizeEmail(req.body?.email);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password are all required.' });
    if (!EMAIL_RE.test(email)) return res.status(400).json({ message: 'Please enter a valid email address.' });
    if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    if (password.length > 128) return res.status(400).json({ message: 'Password is too long.' });

    const existingUser = await User.findOne({ email }).collation({ locale: 'en', strength: 2 });
    if (existingUser) return res.status(409).json({ message: 'An account with this email already exists. Try logging in.' });

    const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
    return res.status(201).json({ token: signToken(user), user: publicUser(user) });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'An account with this email already exists. Try logging in.' });
    return serverError(res, err);
  }
});

router.post('/login', async (req, res) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required.' });
    const user = await User.findOne({ email }).collation({ locale: 'en', strength: 2 });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    return res.json({ token: signToken(user), user: publicUser(user) });
  } catch (err) { return serverError(res, err); }
});

router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found.' });
    return res.json(user);
  } catch (err) { return serverError(res, err); }
});

router.put('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    const fields = {
      name: 100, phone: 40, address: 200, linkedin: 300, github: 300,
      portfolio: 300, industry: 120, masterQualifications: 8000,
    };
    for (const [field, max] of Object.entries(fields)) {
      if (req.body?.[field] !== undefined) user[field] = clean(req.body[field], max);
    }
    if (!user.name) return res.status(400).json({ message: 'Name cannot be empty.' });

    const { currentPassword, newPassword } = req.body || {};
    if (newPassword) {
      if (typeof newPassword !== 'string' || newPassword.length < 6) {
        return res.status(400).json({ message: 'New password must be at least 6 characters.' });
      }
      if (!currentPassword || !(await bcrypt.compare(currentPassword, user.password))) {
        return res.status(400).json({ message: 'Current password is incorrect.' });
      }
      user.password = await bcrypt.hash(newPassword, 10);
    }
    await user.save();
    return res.json({
      id: user._id, name: user.name, email: user.email, phone: user.phone,
      address: user.address, linkedin: user.linkedin, github: user.github,
      portfolio: user.portfolio, industry: user.industry,
      masterQualifications: user.masterQualifications,
    });
  } catch (err) { return serverError(res, err); }
});

module.exports = router;
