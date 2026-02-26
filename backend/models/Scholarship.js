const mongoose = require('mongoose');

const scholarshipSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Scholarship title is required'],
      trim: true
    },
    slug: {
      type: String,
      unique: true
    },
    description: {
      type: String,
      required: true
    },
    country: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Country',
      required: true
    },
    university: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'University',
      default: null
    },
    provider: {
      type: String,
      required: true,
      trim: true
    },
    amount: {
      value: { type: Number, default: 0 },
      currency: { type: String, default: 'USD' },
      type: {
        type: String,
        enum: ['full', 'partial', 'tuition', 'living', 'travel', 'mixed'],
        default: 'partial'
      },
      description: String
    },
    coverage: [{
      type: String,
      enum: ['tuition', 'accommodation', 'living_expenses', 'travel', 'books', 'insurance', 'other']
    }],
    eligibility: {
      nationality: [{ type: String }],
      minGPA: { type: Number, default: null },
      academicLevel: [{
        type: String,
        enum: ['undergraduate', 'graduate', 'doctorate', 'postdoc', 'any']
      }],
      fieldOfStudy: [{ type: String }],
      ageLimit: {
        min: { type: Number, default: null },
        max: { type: Number, default: null }
      },
      otherRequirements: [{ type: String }]
    },
    applicationProcess: {
      steps: [{ type: String }],
      documents: [{ type: String }],
      link: { type: String }
    },
    deadline: {
      type: Date,
      required: true
    },
    startDate: {
      type: Date,
      default: null
    },
    duration: {
      type: String,
      default: null
    },
    numberOfAwards: {
      type: Number,
      default: null
    },
    isRenewable: {
      type: Boolean,
      default: false
    },
    renewalCriteria: {
      type: String,
      default: null
    },
    contact: {
      email: String,
      website: String,
      phone: String
    },
    status: {
      type: String,
      enum: ['open', 'closed', 'upcoming'],
      default: 'open'
    },
    isActive: {
      type: Boolean,
      default: true
    },
    isFeatured: {
      type: Boolean,
      default: false
    },
    views: {
      type: Number,
      default: 0
    },
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

scholarshipSchema.pre('save', function (next) {
  if (this.isModified('title')) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') + '-' + Date.now();
  }
  
  if (this.deadline) {
    const now = new Date();
    if (this.deadline < now) {
      this.status = 'closed';
    }
  }
  
  next();
});

scholarshipSchema.virtual('daysUntilDeadline').get(function () {
  if (!this.deadline) return null;
  const now = new Date();
  const diff = this.deadline - now;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
});

const Scholarship = mongoose.model('Scholarship', scholarshipSchema);

module.exports = Scholarship;