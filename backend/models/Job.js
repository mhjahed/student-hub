const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true
    },
    slug: {
      type: String,
      unique: true
    },
    company: {
      name: { type: String, required: true },
      logo: { type: String, default: null },
      website: { type: String, default: null },
      description: { type: String, default: null }
    },
    country: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Country',
      required: true
    },
    city: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true
    },
    requirements: [{ type: String }],
    responsibilities: [{ type: String }],
    type: {
      type: String,
      enum: ['full-time', 'part-time', 'internship', 'contract', 'freelance', 'remote'],
      default: 'part-time'
    },
    category: {
      type: String,
      enum: ['retail', 'hospitality', 'technology', 'healthcare', 'education', 'finance', 'marketing', 'engineering', 'admin', 'other'],
      default: 'other'
    },
    salary: {
      min: { type: Number, default: null },
      max: { type: Number, default: null },
      currency: { type: String, default: 'USD' },
      period: {
        type: String,
        enum: ['hourly', 'daily', 'weekly', 'monthly', 'yearly'],
        default: 'hourly'
      },
      isNegotiable: { type: Boolean, default: false }
    },
    workHours: {
      min: { type: Number, default: null },
      max: { type: Number, default: null },
      flexibility: {
        type: String,
        enum: ['fixed', 'flexible', 'shifts'],
        default: 'flexible'
      }
    },
    benefits: [{ type: String }],
    applicationMethod: {
      type: {
        type: String,
        enum: ['email', 'website', 'inPerson', 'platform'],
        default: 'website'
      },
      link: { type: String },
      email: { type: String },
      instructions: { type: String }
    },
    deadline: {
      type: Date,
      default: null
    },
    startDate: {
      type: Date,
      default: null
    },
    isStudentFriendly: {
      type: Boolean,
      default: true
    },
    visaSponsorship: {
      type: Boolean,
      default: false
    },
    experienceLevel: {
      type: String,
      enum: ['no-experience', 'entry', 'intermediate', 'senior'],
      default: 'no-experience'
    },
    status: {
      type: String,
      enum: ['active', 'closed', 'filled'],
      default: 'active'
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
    applications: {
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

jobSchema.pre('save', function (next) {
  if (this.isModified('title') || this.isModified('company.name')) {
    this.slug = `${this.title}-at-${this.company.name}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') + '-' + Date.now();
  }
  next();
});

jobSchema.virtual('salaryDisplay').get(function () {
  if (!this.salary.min && !this.salary.max) return 'Negotiable';
  if (this.salary.min && this.salary.max) {
    return `${this.salary.currency} ${this.salary.min} - ${this.salary.max} / ${this.salary.period}`;
  }
  return `${this.salary.currency} ${this.salary.min || this.salary.max} / ${this.salary.period}`;
});

const Job = mongoose.model('Job', jobSchema);

module.exports = Job;