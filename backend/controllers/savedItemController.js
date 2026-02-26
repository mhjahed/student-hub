const SavedItem = require('../models/SavedItem');
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const { asyncHandler } = require('../middlewares/errorMiddleware');

// Model map
const modelMap = {
  blog: 'Blog',
  university: 'University',
  scholarship: 'Scholarship',
  job: 'Job'
};

// @desc    Get user's saved items
// @route   GET /api/v1/saved
// @access  Private
const getSavedItems = asyncHandler(async (req, res, next) => {
  const { type } = req.query;

  const query = { user: req.user.id };
  if (type && modelMap[type]) {
    query.itemType = type;
  }

  const savedItems = await SavedItem.find(query)
    .populate({
      path: 'itemId',
      select: 'title name slug featuredImage logo amount deadline company city country',
      populate: { path: 'country', select: 'name code flag' }
    })
    .sort('-createdAt');

  // Filter out items where the referenced document no longer exists
  const validItems = savedItems.filter(item => item.itemId);

  ApiResponse.success(res, 'Saved items retrieved', { savedItems: validItems });
});

// @desc    Save an item
// @route   POST /api/v1/saved
// @access  Private
const saveItem = asyncHandler(async (req, res, next) => {
  const { itemType, itemId, notes } = req.body;

  if (!itemType || !itemId) {
    return next(new ApiError('Item type and ID are required', 400));
  }

  if (!modelMap[itemType]) {
    return next(new ApiError('Invalid item type', 400));
  }

  // Check if item exists
  const Model = require(`../models/${modelMap[itemType]}`);
  const item = await Model.findById(itemId);

  if (!item) {
    return next(new ApiError('Item not found', 404));
  }

  // Check if already saved
  const existing = await SavedItem.findOne({
    user: req.user.id,
    itemType,
    itemId
  });

  if (existing) {
    return next(new ApiError('Item already saved', 400));
  }

  const savedItem = await SavedItem.create({
    user: req.user.id,
    itemType,
    itemId,
    itemModel: modelMap[itemType],
    notes
  });

  ApiResponse.created(res, 'Item saved successfully', { savedItem });
});

// @desc    Unsave an item
// @route   DELETE /api/v1/saved/:itemType/:itemId
// @access  Private
const unsaveItem = asyncHandler(async (req, res, next) => {
  const { itemType, itemId } = req.params;

  const savedItem = await SavedItem.findOne({
    user: req.user.id,
    itemType,
    itemId
  });

  if (!savedItem) {
    return next(new ApiError('Saved item not found', 404));
  }

  await savedItem.deleteOne();

  ApiResponse.success(res, 'Item removed from saved');
});

// @desc    Check if item is saved
// @route   GET /api/v1/saved/check/:itemType/:itemId
// @access  Private
const checkSaved = asyncHandler(async (req, res, next) => {
  const { itemType, itemId } = req.params;

  const savedItem = await SavedItem.findOne({
    user: req.user.id,
    itemType,
    itemId
  });

  ApiResponse.success(res, 'Check complete', { isSaved: !!savedItem });
});

// @desc    Update saved item notes
// @route   PUT /api/v1/saved/:id
// @access  Private
const updateNotes = asyncHandler(async (req, res, next) => {
  const { notes } = req.body;

  const savedItem = await SavedItem.findOne({
    _id: req.params.id,
    user: req.user.id
  });

  if (!savedItem) {
    return next(new ApiError('Saved item not found', 404));
  }

  savedItem.notes = notes;
  await savedItem.save();

  ApiResponse.success(res, 'Notes updated', { savedItem });
});

module.exports = {
  getSavedItems,
  saveItem,
  unsaveItem,
  checkSaved,
  updateNotes
};