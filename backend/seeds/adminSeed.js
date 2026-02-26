const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const colors = require('colors');
const dotenv = require('dotenv');

// Load env vars
dotenv.config();

// Connect to database
mongoose.connect(process.env.MONGO_URI);

// Define schemas inline to avoid model issues
const userSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,
  email: { type: String, unique: true, lowercase: true },
  password: String,
  role: { type: String, enum: ['student', 'admin', 'superadmin'], default: 'student' },
  country: { type: mongoose.Schema.Types.ObjectId, ref: 'Country' },
  assignedCountry: { type: mongoose.Schema.Types.ObjectId, ref: 'Country' },
  isEmailVerified: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  isBanned: { type: Boolean, default: false },
  preferences: {
    currency: { type: String, default: 'USD' },
    language: { type: String, default: 'en' },
    theme: { type: String, default: 'system' }
  }
}, { timestamps: true });

const countrySchema = new mongoose.Schema({
  name: String,
  code: String,
  admin: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  isActive: { type: Boolean, default: true }
});

// Get or create models
const User = mongoose.models.User || mongoose.model('User', userSchema);
const Country = mongoose.models.Country || mongoose.model('Country', countrySchema);

// Hash password function
const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(12);
  return await bcrypt.hash(password, salt);
};

// Create Super Admin
const createSuperAdmin = async () => {
  try {
    // Check if super admin exists
    const existingAdmin = await User.findOne({ role: 'superadmin' });
    if (existingAdmin) {
      console.log('\n⚠️  Super Admin already exists'.yellow);
      console.log(`   Email: ${existingAdmin.email}`.cyan);
      process.exit(0);
    }

    // Hash password
    const hashedPassword = await hashPassword('Admin@123456');

    // Create super admin
    const superAdmin = await User.create({
      firstName: 'Super',
      lastName: 'Admin',
      email: 'superadmin@globalstudent.com',
      password: hashedPassword,
      role: 'superadmin',
      isEmailVerified: true,
      isActive: true
    });

    console.log('\n✅ Super Admin Created Successfully!'.green.bold);
    console.log('═'.repeat(50).cyan);
    console.log(`   📧 Email: ${'superadmin@globalstudent.com'.yellow}`);
    console.log(`   🔑 Password: ${'Admin@123456'.yellow}`);
    console.log('═'.repeat(50).cyan);
    console.log('\n⚠️  Please change the password after first login!\n'.red);

    process.exit(0);
  } catch (error) {
    console.error(`\n❌ Error: ${error.message}`.red);
    process.exit(1);
  }
};

// Create Country Admins
const createCountryAdmins = async () => {
  try {
    const countries = await Country.find({ isActive: true });

    if (countries.length === 0) {
      console.log('\n⚠️  No countries found. Please run country seed first.'.yellow);
      process.exit(0);
    }

    console.log('\n🌍 Creating Country Admins...\n'.cyan);

    for (const country of countries) {
      // Check if admin exists for this country
      const existingAdmin = await User.findOne({ 
        role: 'admin', 
        assignedCountry: country._id 
      });

      if (!existingAdmin) {
        // Hash password
        const hashedPassword = await hashPassword('Admin@123456');

        const admin = await User.create({
          firstName: country.name,
          lastName: 'Admin',
          email: `admin.${country.code.toLowerCase()}@globalstudent.com`,
          password: hashedPassword,
          role: 'admin',
          assignedCountry: country._id,
          isEmailVerified: true,
          isActive: true
        });

        // Update country with admin
        await Country.findByIdAndUpdate(country._id, { admin: admin._id });

        console.log(`   ✅ Admin created for ${country.name}`.green);
        console.log(`      📧 Email: admin.${country.code.toLowerCase()}@globalstudent.com`.gray);
      } else {
        console.log(`   ⚠️  Admin already exists for ${country.name}`.yellow);
      }
    }

    console.log('\n✅ Country Admins Setup Complete!'.green.bold);
    console.log('\n📋 All admin accounts use password: Admin@123456'.cyan);
    process.exit(0);
  } catch (error) {
    console.error(`\n❌ Error: ${error.message}`.red);
    process.exit(1);
  }
};

// Handle database connection
mongoose.connection.on('connected', () => {
  console.log('📦 Connected to MongoDB'.green);
  
  // Check command line args
  if (process.argv[2] === '-c') {
    createCountryAdmins();
  } else {
    createSuperAdmin();
  }
});

mongoose.connection.on('error', (err) => {
  console.error(`❌ MongoDB connection error: ${err}`.red);
  process.exit(1);
});