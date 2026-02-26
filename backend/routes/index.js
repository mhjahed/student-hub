const express = require('express');
const router = express.Router();

// Import route files
const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const countryRoutes = require('./countryRoutes');
const expenseRoutes = require('./expenseRoutes');
const blogRoutes = require('./blogRoutes');
const universityRoutes = require('./universityRoutes');
const scholarshipRoutes = require('./scholarshipRoutes');
const jobRoutes = require('./jobRoutes');
const chatRoutes = require('./chatRoutes');
const notificationRoutes = require('./notificationRoutes');
const savedRoutes = require('./savedRoutes');
const adminRoutes = require('./adminRoutes');
const superAdminRoutes = require('./superAdminRoutes');
const reportRoutes = require('./reportRoutes');
const analyticsRoutes = require('./analyticsRoutes');
const uploadRoutes = require('./uploadRoutes');

// Mount routes
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/countries', countryRoutes);
router.use('/expenses', expenseRoutes);
router.use('/blogs', blogRoutes);
router.use('/universities', universityRoutes);
router.use('/scholarships', scholarshipRoutes);
router.use('/jobs', jobRoutes);
router.use('/chat', chatRoutes);
router.use('/notifications', notificationRoutes);
router.use('/saved', savedRoutes);
router.use('/admin', adminRoutes);
router.use('/superadmin', superAdminRoutes);
router.use('/reports', reportRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/upload', uploadRoutes);

module.exports = router;