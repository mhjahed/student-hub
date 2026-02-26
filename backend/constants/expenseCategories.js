const EXPENSE_CATEGORIES = [
  {
    name: 'Housing',
    icon: 'home',
    color: '#4CAF50',
    subcategories: ['Rent', 'Utilities', 'Internet', 'Maintenance', 'Insurance']
  },
  {
    name: 'Food & Groceries',
    icon: 'utensils',
    color: '#FF9800',
    subcategories: ['Groceries', 'Dining Out', 'Coffee/Snacks', 'Delivery']
  },
  {
    name: 'Transportation',
    icon: 'car',
    color: '#2196F3',
    subcategories: ['Public Transit', 'Fuel', 'Parking', 'Ride Share', 'Maintenance']
  },
  {
    name: 'Education',
    icon: 'graduation-cap',
    color: '#9C27B0',
    subcategories: ['Tuition', 'Books', 'Supplies', 'Software', 'Courses']
  },
  {
    name: 'Healthcare',
    icon: 'heartbeat',
    color: '#F44336',
    subcategories: ['Insurance', 'Doctor Visits', 'Medication', 'Dental', 'Vision']
  },
  {
    name: 'Entertainment',
    icon: 'film',
    color: '#E91E63',
    subcategories: ['Movies', 'Games', 'Streaming', 'Events', 'Hobbies']
  },
  {
    name: 'Shopping',
    icon: 'shopping-bag',
    color: '#00BCD4',
    subcategories: ['Clothing', 'Electronics', 'Home Items', 'Personal Care']
  },
  {
    name: 'Communication',
    icon: 'phone',
    color: '#607D8B',
    subcategories: ['Phone Bill', 'Internet', 'Subscriptions']
  },
  {
    name: 'Travel',
    icon: 'plane',
    color: '#795548',
    subcategories: ['Flights', 'Hotels', 'Vacation', 'Weekend Trips']
  },
  {
    name: 'Personal',
    icon: 'user',
    color: '#009688',
    subcategories: ['Gym', 'Haircut', 'Laundry', 'Other']
  },
  {
    name: 'Savings',
    icon: 'piggy-bank',
    color: '#8BC34A',
    subcategories: ['Emergency Fund', 'Goals', 'Investment']
  },
  {
    name: 'Other',
    icon: 'ellipsis-h',
    color: '#9E9E9E',
    subcategories: ['Miscellaneous', 'Gifts', 'Donations']
  }
];

module.exports = { EXPENSE_CATEGORIES };