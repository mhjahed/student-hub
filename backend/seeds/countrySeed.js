const mongoose = require('mongoose');
const colors = require('colors');
const dotenv = require('dotenv');

// Load env vars
dotenv.config();

// Import model
const Country = require('../models/Country');

// Connect to database
mongoose.connect(process.env.MONGO_URI);

// Country data
const countries = [
  {
    name: 'United States',
    code: 'USA',
    currency: 'USD',
    currencySymbol: '$',
    flag: '🇺🇸',
    timezone: 'America/New_York',
    languages: ['English'],
    capital: 'Washington, D.C.',
    region: 'North America',
    description: 'The United States is home to many world-renowned universities and offers diverse educational opportunities across all fields of study.',
    highlights: [
      'Home to Ivy League universities',
      'Optional Practical Training (OPT) for graduates',
      'Diverse campus life',
      'Research opportunities',
      'Strong job market'
    ],
    averageLivingCost: {
      monthly: 2500,
      currency: 'USD'
    },
    popularCities: [
      { name: 'New York', averageCost: 3500 },
      { name: 'Los Angeles', averageCost: 2800 },
      { name: 'Chicago', averageCost: 2200 },
      { name: 'Boston', averageCost: 3000 },
      { name: 'San Francisco', averageCost: 3800 }
    ],
    isActive: true,
    sortOrder: 1
  },
  {
    name: 'Canada',
    code: 'CAN',
    currency: 'CAD',
    currencySymbol: 'C$',
    flag: '🇨🇦',
    timezone: 'America/Toronto',
    languages: ['English', 'French'],
    capital: 'Ottawa',
    region: 'North America',
    description: 'Canada offers high-quality education with a welcoming multicultural environment and excellent post-graduation work opportunities.',
    highlights: [
      'Post-Graduation Work Permit (PGWP)',
      'Path to permanent residency',
      'Safe and welcoming environment',
      'Affordable tuition compared to US',
      'Bilingual opportunities'
    ],
    averageLivingCost: {
      monthly: 2000,
      currency: 'CAD'
    },
    popularCities: [
      { name: 'Toronto', averageCost: 2500 },
      { name: 'Vancouver', averageCost: 2400 },
      { name: 'Montreal', averageCost: 1800 },
      { name: 'Calgary', averageCost: 1700 },
      { name: 'Ottawa', averageCost: 1900 }
    ],
    isActive: true,
    sortOrder: 2
  },
  {
    name: 'United Kingdom',
    code: 'GBR',
    currency: 'GBP',
    currencySymbol: '£',
    flag: '🇬🇧',
    timezone: 'Europe/London',
    languages: ['English'],
    capital: 'London',
    region: 'Europe',
    description: 'The UK is home to some of the oldest and most prestigious universities in the world, offering rich academic traditions and cultural experiences.',
    highlights: [
      'World-renowned universities (Oxford, Cambridge)',
      'Shorter degree programs',
      'Graduate Route visa (2 years)',
      'Rich history and culture',
      'Gateway to Europe'
    ],
    averageLivingCost: {
      monthly: 1800,
      currency: 'GBP'
    },
    popularCities: [
      { name: 'London', averageCost: 2500 },
      { name: 'Manchester', averageCost: 1500 },
      { name: 'Edinburgh', averageCost: 1600 },
      { name: 'Birmingham', averageCost: 1400 },
      { name: 'Bristol', averageCost: 1550 }
    ],
    isActive: true,
    sortOrder: 3
  },
  {
    name: 'Ireland',
    code: 'IRL',
    currency: 'EUR',
    currencySymbol: '€',
    flag: '🇮🇪',
    timezone: 'Europe/Dublin',
    languages: ['English', 'Irish'],
    capital: 'Dublin',
    region: 'Europe',
    description: 'Ireland offers excellent education with a friendly atmosphere, strong tech industry presence, and beautiful landscapes.',
    highlights: [
      'English-speaking country',
      'Strong tech industry (Google, Facebook HQ)',
      'Stay back option for graduates',
      'Friendly and welcoming culture',
      'EU member state benefits'
    ],
    averageLivingCost: {
      monthly: 1600,
      currency: 'EUR'
    },
    popularCities: [
      { name: 'Dublin', averageCost: 2000 },
      { name: 'Cork', averageCost: 1400 },
      { name: 'Galway', averageCost: 1300 },
      { name: 'Limerick', averageCost: 1200 }
    ],
    isActive: true,
    sortOrder: 4
  },
  {
    name: 'Australia',
    code: 'AUS',
    currency: 'AUD',
    currencySymbol: 'A$',
    flag: '🇦🇺',
    timezone: 'Australia/Sydney',
    languages: ['English'],
    capital: 'Canberra',
    region: 'Oceania',
    description: 'Australia provides world-class education with a relaxed lifestyle, beautiful weather, and strong support for international students.',
    highlights: [
      'High quality of life',
      'Post-study work visa',
      'Part-time work rights',
      'Beautiful weather and landscapes',
      'Multicultural society'
    ],
    averageLivingCost: {
      monthly: 2200,
      currency: 'AUD'
    },
    popularCities: [
      { name: 'Sydney', averageCost: 2800 },
      { name: 'Melbourne', averageCost: 2500 },
      { name: 'Brisbane', averageCost: 2000 },
      { name: 'Perth', averageCost: 1900 },
      { name: 'Adelaide', averageCost: 1700 }
    ],
    isActive: true,
    sortOrder: 5
  },
  {
    name: 'Denmark',
    code: 'DNK',
    currency: 'DKK',
    currencySymbol: 'kr',
    flag: '🇩🇰',
    timezone: 'Europe/Copenhagen',
    languages: ['Danish', 'English'],
    capital: 'Copenhagen',
    region: 'Europe',
    description: 'Denmark offers innovative education with a focus on creativity and critical thinking, in one of the happiest countries in the world.',
    highlights: [
      'Free education for EU students',
      'High English proficiency',
      'Innovation and design focus',
      'Work-life balance culture',
      'Safe and clean environment'
    ],
    averageLivingCost: {
      monthly: 1400,
      currency: 'EUR'
    },
    popularCities: [
      { name: 'Copenhagen', averageCost: 1600 },
      { name: 'Aarhus', averageCost: 1200 },
      { name: 'Odense', averageCost: 1100 }
    ],
    isActive: true,
    sortOrder: 6
  },
  {
    name: 'Sweden',
    code: 'SWE',
    currency: 'SEK',
    currencySymbol: 'kr',
    flag: '🇸🇪',
    timezone: 'Europe/Stockholm',
    languages: ['Swedish', 'English'],
    capital: 'Stockholm',
    region: 'Europe',
    description: 'Sweden provides high-quality, research-focused education with a strong emphasis on innovation and sustainability.',
    highlights: [
      'Free education for EU students',
      'Strong research environment',
      'Innovation hub (Spotify, IKEA)',
      'High English proficiency',
      'Beautiful nature and quality of life'
    ],
    averageLivingCost: {
      monthly: 1300,
      currency: 'EUR'
    },
    popularCities: [
      { name: 'Stockholm', averageCost: 1500 },
      { name: 'Gothenburg', averageCost: 1200 },
      { name: 'Malmö', averageCost: 1100 },
      { name: 'Uppsala', averageCost: 1150 }
    ],
    isActive: true,
    sortOrder: 7
  }
];

// Import data
const importData = async () => {
  try {
    // Clear existing data
    await Country.deleteMany();
    console.log('Existing countries deleted'.red);

    // Insert new data
    await Country.insertMany(countries);
    console.log('Countries imported successfully'.green.bold);

    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`.red);
    process.exit(1);
  }
};

// Delete data
const deleteData = async () => {
  try {
    await Country.deleteMany();
    console.log('Countries deleted'.red.bold);
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`.red);
    process.exit(1);
  }
};

// Check command line args
if (process.argv[2] === '-d') {
  deleteData();
} else {
  importData();
}