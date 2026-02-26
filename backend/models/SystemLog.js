const mongoose = require('mongoose');

const systemLogSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['info', 'warning', 'error', 'security'],
      default: 'info'
    },
    action: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    ip: String,
    userAgent: String,
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  {
    timestamps: true
  }
);

// Indexes
systemLogSchema.index({ type: 1 });
systemLogSchema.index({ createdAt: -1 });
systemLogSchema.index({ user: 1 });

const SystemLog = mongoose.model('SystemLog', systemLogSchema);

module.exports = SystemLog;