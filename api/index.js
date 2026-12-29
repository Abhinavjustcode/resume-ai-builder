// Vercel serverless entrypoint. The Express app itself lives in
// backend/server.js so local development and production run the same code.
module.exports = require('../backend/server');
