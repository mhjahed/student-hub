const express = require('express');
const router = express.Router();

const {
  getSavedItems,
  saveItem,
  unsaveItem,
  checkSaved,
  updateNotes
} = require('../controllers/savedItemController');

const { protect } = require('../middlewares/authMiddleware');

router.use(protect);

router.get('/', getSavedItems);
router.post('/', saveItem);
router.get('/check/:itemType/:itemId', checkSaved);
router.put('/:id', updateNotes);
router.delete('/:itemType/:itemId', unsaveItem);

module.exports = router;