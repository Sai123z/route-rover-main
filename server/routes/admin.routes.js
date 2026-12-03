const express = require('express');
const router = express.Router();
const AdminController = require('../controllers/admin.controller');
const adminAuth = require('../middleware/adminAuth');

// Admin login (public route)
router.post('/login', AdminController.login);

// Protected admin routes (require authentication)
router.get('/users', adminAuth, AdminController.getAllUsers);
router.get('/users/:userId/activity', adminAuth, AdminController.getUserActivity);
router.get('/bookings', adminAuth, AdminController.getAllBookings);
router.get('/trains', adminAuth, AdminController.getAllTrains);
router.get('/stats', adminAuth, AdminController.getDashboardStats);

// New detailed statistics routes
router.get('/active-bookings', adminAuth, AdminController.getActiveBookings);
router.get('/recent-registrations', adminAuth, AdminController.getRecentRegistrations);
router.get('/recent-bookings', adminAuth, AdminController.getRecentBookings);
router.get('/revenue-details', adminAuth, AdminController.getRevenueDetails);
router.get('/cancelled-bookings', adminAuth, AdminController.getCancelledBookings);

// Admin booking management
router.delete('/bookings/:bookingId', (req, res, next) => {
    console.log('DELETE request received for booking:', req.params.bookingId);
    console.log('Request headers:', req.headers);
    next();
}, adminAuth, AdminController.deleteBooking);

// Refund management
router.get('/refunds/stats', adminAuth, AdminController.getRefundStats);
router.post('/refunds/process/:bookingId', adminAuth, AdminController.processRefundManually);

// Test route to verify admin routes are working
router.get('/test', adminAuth, (req, res) => {
    res.json({ success: true, message: 'Admin routes are working', timestamp: new Date().toISOString() });
});

module.exports = router;

