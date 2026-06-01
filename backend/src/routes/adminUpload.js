const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');
const { upload, isConfigured } = require('../services/s3');

router.post('/upload', requireAuth, upload.single('image'), (req, res) => {
  if (!isConfigured()) {
    return res.status(503).json({ error: 'S3 is not configured. Set AWS env vars to enable uploads.' });
  }
  if (!req.file) {
    return res.status(400).json({ error: 'No file received or file type not allowed.' });
  }
  const url = req.file.location || `${process.env.S3_BASE_URL}/${req.file.key}`;
  res.json({ url });
});

module.exports = router;
