// Main Express app. Locally it also serves the frontend, so one command
// starts everything. On Vercel, api/index.js exports this app as a
// serverless function instead of calling app.listen().

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const resumeRoutes = require('./routes/resumeRoutes');
const aiRoutes = require('./routes/aiRoutes');

const app = express();
app.use(cors());
app.use(express.json());

// Reuse one Mongoose connection across warm serverless invocations.
let mongoosePromise = null;
function connectDB() {
  if (mongoose.connection.readyState === 1) return Promise.resolve(mongoose.connection);
  if (!mongoosePromise) {
    mongoosePromise = mongoose.connect(process.env.MONGO_URI)
      .then(() => { console.log('✅ MongoDB connected'); return mongoose.connection; })
      .catch((err) => { mongoosePromise = null; throw err; });
  }
  return mongoosePromise;
}

// Await the database before API routes so a Vercel cold start cannot race it.
app.use('/api', async (req, res, next) => {
  if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    return res.status(500).json({ message: 'Server is not configured yet. Set MONGO_URI and JWT_SECRET in backend/.env locally, or in Vercel Project Settings → Environment Variables when deployed.' });
  }
  try { await connectDB(); return next(); } catch (err) {
    console.error('❌ MongoDB connection error:', err.message);
    return res.status(500).json({ message: 'Database connection failed. Check MONGO_URI and allow access from anywhere (0.0.0.0/0) in MongoDB Atlas → Network Access for Vercel.' });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/ai', aiRoutes);

const frontendPath = path.join(__dirname, '../frontend');
app.use(express.static(frontendPath));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  res.sendFile(path.join(frontendPath, 'index.html'));
});

// Only listen when run directly (local development).
if (require.main === module) {
  if (!process.env.MONGO_URI) { console.error('❌ MONGO_URI is missing. Copy backend/.env.example to backend/.env and fill it in.'); process.exit(1); }
  if (!process.env.JWT_SECRET) { console.error('❌ JWT_SECRET is missing from backend/.env.'); process.exit(1); }
  connectDB().catch((err) => console.error('❌ MongoDB connection error:', err.message));
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => console.log(`🚀 Server running — open http://localhost:${PORT} in your browser`));
}

module.exports = app;
module.exports.connectDB = connectDB;
