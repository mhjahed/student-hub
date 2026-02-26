const mongoose = require('mongoose');

const countrySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Country name is required'],
      unique: true,
      trim: true
    },
    code: {
      type: String,
      required: [true, 'Country code is required'],
      unique: true,
      uppercase: true,
      trim: true,
      minlength: 2,
      maxlength: 3
    },
    currency: {
      type: String,
      required: [true, 'Currency code is required'],
      uppercase: true,
      trim: true
    },
    currencySymbol: {
      type: String,
      required: [true, 'Currency symbol is required'],
      trim: true
    },
    flag: {
      type: String,
      required: true
    },
    flagImage: {
      type: String,
      default: null
    },
    timezone: {
      type: String,
      required: true
    },
    languages: [{
      type: String,
      trim: true
    }],
    capital: {
      type: String,
      trim: true,
      default: null
    },
    region: {
      type: String,
      enum: ['North America', 'Europe', 'Oceania', 'Asia', 'Africa', 'South America'],
      required: true
    },
    description: {
      type: String,
      maxlength: 1000,
      default: null
    },
    highlights: [{
      type: String
    }],
    averageLivingCost: {
      monthly: {
        type: Number,
        default: 0
      },
      currency: {
        type: String,
        default: 'USD'
      }
    },
    popularCities: [{
      name: String,
      averageCost: Number
    }],
    educationSystem: {
      type: String,
      maxlength: 2000,
      default: null
    },
    workPermitInfo: {
      type: String,
      maxlength: 2000,
      default: null
    },
    visaRequirements: {
      type: String,
      maxlength: 2000,
      default: null
    },
    isActive: {
      type: Boolean,
      default: true
    },
    sortOrder: {
      type: Number,
      default: 0
    },
    statistics: {
      totalStudents: {
        type: Number,
        default: 0
      },
      totalUniversities: {
        type: Number,
        default: 0
      },
      totalScholarships: {
        type: Number,
        default: 0
      },
      totalJobs: {
        type: Number,
        default: 0
      }
    },
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Virtual to get student count
countrySchema.virtual('students', {
  ref: 'User',
  localField: '_id',
  foreignField: 'country',
  count: true
});

// Update student count
countrySchema.methods.updateStudentCount = async function () {
  const User = mongoose.model('User');
  const count = await User.countDocuments({ country: this._id, role: 'student' });
  this.statistics.totalStudents = count;
  await this.save();
};

const Country = mongoose.model('Country', countrySchema);

module.exports = Country;