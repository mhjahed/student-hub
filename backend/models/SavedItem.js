const mongoose = require('mongoose');

const savedItemSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    itemType: {
      type: String,
      enum: ['blog', 'university', 'scholarship', 'job'],
      required: true
    },
    itemId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      refPath: 'itemModel'
    },
    itemModel: {
      type: String,
      required: true,
      enum: ['Blog', 'University', 'Scholarship', 'Job']
    },
    notes: {
      type: String,
      maxlength: 500,
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Compound index to prevent duplicates
savedItemSchema.index({ user: 1, itemType: 1, itemId: 1 }, { unique: true });

const SavedItem = mongoose.model('SavedItem', savedItemSchema);

module.exports = SavedItem;