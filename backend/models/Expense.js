const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
      index: true
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ExpenseCategory',
      required: [true, 'Category is required']
    },
    subcategory: {
      type: String,
      trim: true,
      default: null
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be at least 0.01']
    },
    currency: {
      type: String,
      required: true,
      uppercase: true,
      default: 'USD'
    },
    convertedAmount: {
      type: Number,
      default: null
    },
    baseCurrency: {
      type: String,
      default: 'USD'
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters']
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: null
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
      default: Date.now
    },
    paymentMethod: {
      type: String,
      enum: ['cash', 'credit_card', 'debit_card', 'bank_transfer', 'mobile_payment', 'other'],
      default: 'cash'
    },
    isRecurring: {
      type: Boolean,
      default: false
    },
    recurringFrequency: {
      type: String,
      enum: ['daily', 'weekly', 'biweekly', 'monthly', 'yearly'],
      default: null
    },
    tags: [{
      type: String,
      trim: true
    }],
    attachments: [{
      filename: String,
      url: String,
      uploadedAt: {
        type: Date,
        default: Date.now
      }
    }],
    location: {
      type: String,
      trim: true,
      default: null
    },
    notes: {
      type: String,
      maxlength: 1000,
      default: null
    },
    country: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Country',
      required: true
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Indexes for better query performance
expenseSchema.index({ user: 1, date: -1 });
expenseSchema.index({ user: 1, category: 1 });
expenseSchema.index({ user: 1, createdAt: -1 });
expenseSchema.index({ country: 1, date: -1 });
expenseSchema.index({ date: 1 });

// Virtual for formatted amount
expenseSchema.virtual('formattedAmount').get(function () {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: this.currency
  }).format(this.amount);
});

// Static method: Get total expenses by user
expenseSchema.statics.getTotalByUser = async function (userId, startDate, endDate) {
  const match = { user: new mongoose.Types.ObjectId(userId) };
  
  if (startDate && endDate) {
    match.date = { $gte: new Date(startDate), $lte: new Date(endDate) };
  }

  const result = await this.aggregate([
    { $match: match },
    {
      $group: {
        _id: null,
        total: { $sum: '$amount' },
        count: { $sum: 1 },
        avgAmount: { $avg: '$amount' }
      }
    }
  ]);

  return result[0] || { total: 0, count: 0, avgAmount: 0 };
};

// Static method: Get expenses by category
expenseSchema.statics.getByCategory = async function (userId, startDate, endDate) {
  const match = { user: new mongoose.Types.ObjectId(userId) };
  
  if (startDate && endDate) {
    match.date = { $gte: new Date(startDate), $lte: new Date(endDate) };
  }

  return this.aggregate([
    { $match: match },
    {
      $group: {
        _id: '$category',
        total: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    },
    {
      $lookup: {
        from: 'expensecategories',
        localField: '_id',
        foreignField: '_id',
        as: 'categoryInfo'
      }
    },
    { $unwind: '$categoryInfo' },
    {
      $project: {
        category: '$categoryInfo.name',
        icon: '$categoryInfo.icon',
        color: '$categoryInfo.color',
        total: 1,
        count: 1
      }
    },
    { $sort: { total: -1 } }
  ]);
};

// Static method: Get monthly summary
expenseSchema.statics.getMonthlySummary = async function (userId, year) {
  return this.aggregate([
    {
      $match: {
        user: new mongoose.Types.ObjectId(userId),
        date: {
          $gte: new Date(`${year}-01-01`),
          $lte: new Date(`${year}-12-31`)
        }
      }
    },
    {
      $group: {
        _id: { month: { $month: '$date' } },
        total: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id.month': 1 } },
    {
      $project: {
        month: '$_id.month',
        total: 1,
        count: 1,
        _id: 0
      }
    }
  ]);
};

// Static method: Get country average
expenseSchema.statics.getCountryAverage = async function (countryId) {
  const result = await this.aggregate([
    { $match: { country: new mongoose.Types.ObjectId(countryId) } },
    {
      $group: {
        _id: '$user',
        userTotal: { $sum: '$amount' }
      }
    },
    {
      $group: {
        _id: null,
        averagePerUser: { $avg: '$userTotal' },
        totalUsers: { $sum: 1 },
        totalExpenses: { $sum: '$userTotal' }
      }
    }
  ]);

  return result[0] || { averagePerUser: 0, totalUsers: 0, totalExpenses: 0 };
};

const Expense = mongoose.model('Expense', expenseSchema);

module.exports = Expense;