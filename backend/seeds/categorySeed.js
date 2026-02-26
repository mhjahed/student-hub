const mongoose = require('mongoose');
const colors = require('colors');
const dotenv = require('dotenv');

// Load env vars
dotenv.config();

// Connect to database
mongoose.connect(process.env.MONGO_URI);

// Define schema inline
const expenseCategorySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  slug: { type: String, unique: true },
  icon: { type: String, required: true },
  color: { type: String, required: true },
  description: { type: String, default: null },
  subcategories: [{ name: String, icon: String }],
  isDefault: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  sortOrder: { type: Number, default: 0 }
}, { timestamps: true });

const ExpenseCategory = mongoose.models.ExpenseCategory || mongoose.model('ExpenseCategory', expenseCategorySchema);

// Create slug from name
const createSlug = (name) => {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
};

// Category data
const categories = [
  {
    name: 'Housing',
    slug: 'housing',
    icon: 'home',
    color: '#4CAF50',
    description: 'Rent, utilities, and housing-related expenses',
    subcategories: [
      { name: 'Rent', icon: 'key' },
      { name: 'Utilities', icon: 'bolt' },
      { name: 'Internet', icon: 'wifi' },
      { name: 'Maintenance', icon: 'tools' },
      { name: 'Insurance', icon: 'shield' }
    ],
    isDefault: true,
    sortOrder: 1
  },
  {
    name: 'Food & Groceries',
    slug: 'food-groceries',
    icon: 'utensils',
    color: '#FF9800',
    description: 'Food, groceries, and dining expenses',
    subcategories: [
      { name: 'Groceries', icon: 'shopping-cart' },
      { name: 'Dining Out', icon: 'utensils' },
      { name: 'Coffee & Snacks', icon: 'coffee' },
      { name: 'Food Delivery', icon: 'motorcycle' }
    ],
    isDefault: true,
    sortOrder: 2
  },
  {
    name: 'Transportation',
    slug: 'transportation',
    icon: 'car',
    color: '#2196F3',
    description: 'Transportation and commuting costs',
    subcategories: [
      { name: 'Public Transit', icon: 'bus' },
      { name: 'Fuel', icon: 'gas-pump' },
      { name: 'Parking', icon: 'parking' },
      { name: 'Ride Share', icon: 'car' },
      { name: 'Maintenance', icon: 'wrench' }
    ],
    isDefault: true,
    sortOrder: 3
  },
  {
    name: 'Education',
    slug: 'education',
    icon: 'graduation-cap',
    color: '#9C27B0',
    description: 'Tuition, books, and educational materials',
    subcategories: [
      { name: 'Tuition Fees', icon: 'university' },
      { name: 'Books', icon: 'book' },
      { name: 'Supplies', icon: 'pencil' },
      { name: 'Software', icon: 'laptop' },
      { name: 'Online Courses', icon: 'video' }
    ],
    isDefault: true,
    sortOrder: 4
  },
  {
    name: 'Healthcare',
    slug: 'healthcare',
    icon: 'heartbeat',
    color: '#F44336',
    description: 'Medical and health-related expenses',
    subcategories: [
      { name: 'Insurance', icon: 'file-medical' },
      { name: 'Doctor Visits', icon: 'user-md' },
      { name: 'Medication', icon: 'pills' },
      { name: 'Dental', icon: 'tooth' },
      { name: 'Vision', icon: 'eye' }
    ],
    isDefault: true,
    sortOrder: 5
  },
  {
    name: 'Entertainment',
    slug: 'entertainment',
    icon: 'film',
    color: '#E91E63',
    description: 'Movies, games, and leisure activities',
    subcategories: [
      { name: 'Movies', icon: 'film' },
      { name: 'Games', icon: 'gamepad' },
      { name: 'Streaming', icon: 'tv' },
      { name: 'Events', icon: 'ticket' },
      { name: 'Hobbies', icon: 'palette' }
    ],
    isDefault: true,
    sortOrder: 6
  },
  {
    name: 'Shopping',
    slug: 'shopping',
    icon: 'shopping-bag',
    color: '#00BCD4',
    description: 'Clothing, electronics, and personal items',
    subcategories: [
      { name: 'Clothing', icon: 'tshirt' },
      { name: 'Electronics', icon: 'mobile' },
      { name: 'Home Items', icon: 'couch' },
      { name: 'Personal Care', icon: 'spray-can' }
    ],
    isDefault: true,
    sortOrder: 7
  },
  {
    name: 'Communication',
    slug: 'communication',
    icon: 'phone',
    color: '#607D8B',
    description: 'Phone, internet, and communication services',
    subcategories: [
      { name: 'Phone Bill', icon: 'mobile' },
      { name: 'Internet', icon: 'wifi' },
      { name: 'Subscriptions', icon: 'credit-card' }
    ],
    isDefault: true,
    sortOrder: 8
  },
  {
    name: 'Travel',
    slug: 'travel',
    icon: 'plane',
    color: '#795548',
    description: 'Trips, vacations, and travel expenses',
    subcategories: [
      { name: 'Flights', icon: 'plane' },
      { name: 'Hotels', icon: 'hotel' },
      { name: 'Vacation', icon: 'umbrella-beach' },
      { name: 'Weekend Trips', icon: 'car' }
    ],
    isDefault: true,
    sortOrder: 9
  },
  {
    name: 'Personal',
    slug: 'personal',
    icon: 'user',
    color: '#009688',
    description: 'Personal care and wellness expenses',
    subcategories: [
      { name: 'Gym', icon: 'dumbbell' },
      { name: 'Haircut', icon: 'cut' },
      { name: 'Laundry', icon: 'tint' },
      { name: 'Other', icon: 'ellipsis-h' }
    ],
    isDefault: true,
    sortOrder: 10
  },
  {
    name: 'Savings',
    slug: 'savings',
    icon: 'piggy-bank',
    color: '#8BC34A',
    description: 'Savings and investments',
    subcategories: [
      { name: 'Emergency Fund', icon: 'shield' },
      { name: 'Goals', icon: 'bullseye' },
      { name: 'Investment', icon: 'chart-line' }
    ],
    isDefault: true,
    sortOrder: 11
  },
  {
    name: 'Other',
    slug: 'other',
    icon: 'ellipsis-h',
    color: '#9E9E9E',
    description: 'Miscellaneous and uncategorized expenses',
    subcategories: [
      { name: 'Miscellaneous', icon: 'question' },
      { name: 'Gifts', icon: 'gift' },
      { name: 'Donations', icon: 'heart' }
    ],
    isDefault: true,
    sortOrder: 12
  }
];

// Import data
const importData = async () => {
  try {
    // Drop the collection completely to remove old indexes
    await mongoose.connection.collection('expensecategories').drop().catch(() => {
      console.log('Collection does not exist, creating fresh...'.yellow);
    });

    // Insert new data
    await ExpenseCategory.insertMany(categories);
    console.log('✅ Categories imported successfully'.green.bold);

    process.exit(0);
  } catch (error) {
    console.error(`❌ Error: ${error.message}`.red);
    process.exit(1);
  }
};

// Handle database connection
mongoose.connection.on('connected', () => {
  console.log('📦 Connected to MongoDB'.green);
  importData();
});

mongoose.connection.on('error', (err) => {
  console.error(`❌ MongoDB connection error: ${err}`.red);
  process.exit(1);
});