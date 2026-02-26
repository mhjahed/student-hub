const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

router.use(protect);

router.post('/', (req, res) => {
  res.json({ message: 'Submit report - Coming soon' });
});

router.get('/', authorize('admin', 'superadmin'), (req, res) => {
  res.json({ message: 'Get reports - Coming soon' });
});

router.put('/:id/resolve', authorize('admin', 'superadmin'), (req, res) => {
  res.json({ message: 'Resolve report - Coming soon' });
});

module.exports = router;