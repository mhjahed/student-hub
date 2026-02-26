const mongoose = require('mongoose');

const universitySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'University name is required'],
      trim: true
    },
    slug: {
      type: String,
      unique: true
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
    logo: {
      type: String,
      default: null
    },
    coverImage: {
      type: String,
      default: null
    },
    website: {
      type: String,
      trim: true
    },
    ranking: {
      world: { type: Number, default: null },
      national: { type: Number, default: null }
    },
    type: {
      type: String,
      enum: ['public', 'private', 'community'],
      default: 'public'
    },
    founded: {
      type: Number,
      default: null
    },
    tuitionFees: {
      undergraduate: {
        min: { type: Number, default: 0 },
        max: { type: Number, default: 0 },
        currency: { type: String, default: 'USD' }
      },
      graduate: {
        min: { type: Number, default: 0 },
        max: { type: Number, default: 0 },
        currency: { type: String, default: 'USD' }
      }
    },
    programs: [{
      name: String,
      level: {
        type: String,
        enum: ['undergraduate', 'graduate', 'doctorate', 'diploma', 'certificate']
      },
      duration: String,
      tuition: Number
    }],
    facilities: [{ type: String }],
    intakes: [{
      type: String,
      enum: ['fall', 'spring', 'summer', 'winter', 'rolling']
    }],
    applicationDeadlines: {
      fall: { type: Date, default: null },
      spring: { type: Date, default: null },
      summer: { type: Date, default: null }
    },
    requirements: {
      ielts: { type: Number, default: null },
      toefl: { type: Number, default: null },
      gpa: { type: Number, default: null },
      gre: { type: Number, default: null },
      gmat: { type: Number, default: null },
      other: [{ type: String }]
    },
    contact: {
      email: String,
      phone: String,
      address: String
    },
    socialLinks: {
      facebook: String,
      twitter: String,
      linkedin: String,
      instagram: String,
      youtube: String
    },
    stats: {
      totalStudents: { type: Number, default: 0 },
      internationalStudents: { type: Number, default: 0 },
      acceptanceRate: { type: Number, default: null },
      graduationRate: { type: Number, default: null }
    },
    isActive: {
      type: Boolean,
      default: true
    },
    isFeatured: {
      type: Boolean,
      default: false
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

// Create slug before saving
universitySchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') + '-' + Date.now();
  }
  next();
});

// Create and export the model
const University = mongoose.model('University', universitySchema);

module.exports = University;