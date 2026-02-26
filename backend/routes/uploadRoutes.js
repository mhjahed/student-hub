const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { uploadLimiter } = require('../middlewares/rateLimitMiddleware');

router.use(protect);
router.use(uploadLimiter);

router.post('/profile', (req, res) => {
  res.json({ message: 'Upload profile image - Coming soon' });
});

router.post('/document', (req, res) => {
  res.json({ message: 'Upload document - Coming soon' });
});

router.post('/blog-image', (req, res) => {
  res.json({ message: 'Upload blog image - Coming soon' });
});

module.exports = router;