// Main Express app. Locally it also serves the frontend; on Vercel,
// api/index.js exports this app as a serverless function.
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const resumeRoutes = require('./routes/resumeRoutes');
const aiRoutes = require('./routes/aiRoutes');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  app.use("/api/latex",require("./routes/latex"));
res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});
app.use(cors());
app.use(express.json({ limit: '1mb' }));

let mongoosePromise = null;
function connectDB() {
  if (mongoose.connection.readyState === 1) return Promise.resolve(mongoose.connection);
  if (!mongoosePromise) {
    mongoosePromise = mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
      maxPoolSize: 5,
    }).then(() => { console.log('✅ MongoDB connected'); return mongoose.connection; })
      .catch((err) => { mongoosePromise = null; throw err; });
  }
  return mongoosePromise;
}

// Health check never depends on the database, so uptime checks stay honest
// about the app itself and can still report database state separately.
app.get('/api/health', async (req, res) => {
  let database = 'not-configured';
  if (process.env.MONGO_URI) {
    try { await connectDB(); database = 'connected'; } catch { database = 'unavailable'; }
  }
  res.json({
    ok: true,
    service: 'resume-ai-builder',
    database,
    aiConfigured: Boolean(process.env.GROQ_API_KEY),
    time: new Date().toISOString(),
  });
});

// Only account/resume routes need MongoDB. AI chat/analysis must keep
// working (with fallbacks) even if the database is briefly unavailable.
async function requireDatabase(req, res, next) {
  if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    return res.status(500).json({ message: 'Server is not configured yet. Set MONGO_URI and JWT_SECRET in backend/.env locally, or in Vercel Project Settings → Environment Variables when deployed.' });
  }
  try { await connectDB(); return next(); } catch (err) {
    console.error('❌ MongoDB connection error:', err.message);
    return res.status(503).json({ message: 'Database is temporarily unavailable. Please try again in a moment.' });
  }
}

app.use('/api/auth', requireDatabase, authRoutes);
app.use('/api/resume', requireDatabase, resumeRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api', (req, res) => res.status(404).json({ message: 'API route not found' }));

const frontendPath = path.join(__dirname, '../frontend');
app.use(express.static(frontendPath, {
  maxAge: process.env.NODE_ENV === 'production' ? '1h' : 0,
  setHeaders(res, filePath) {
    if (filePath.endsWith('.html')) res.setHeader('Cache-Control', 'no-cache');
  },
}));
app.get('*', (req, res) => res.sendFile(path.join(frontendPath, 'index.html')));

// JSON body-parser / payload errors should be JSON, not Express HTML.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === 'entity.too.large') return res.status(413).json({ message: 'Request is too large. Please shorten the text and try again.' });
  if (err instanceof SyntaxError) return res.status(400).json({ message: 'Invalid JSON in request.' });
  console.error(err);
  return res.status(500).json({ message: 'Server error. Please try again.' });
});

if (require.main === module) {
  if (!process.env.MONGO_URI) { console.error('❌ MONGO_URI is missing. Copy backend/.env.example to backend/.env and fill it in.'); process.exit(1); }
  if (!process.env.JWT_SECRET) { console.error('❌ JWT_SECRET is missing from backend/.env.'); process.exit(1); }
  connectDB().catch((err) => console.error('❌ MongoDB connection error:', err.message));
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => console.log(`🚀 Server running — open http://localhost:${PORT} in your browser`));
}

module.exports = app;
module.exports.connectDB = connectDB;
