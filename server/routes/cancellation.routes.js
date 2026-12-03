const express = require('express');
const router = express.Router();
const CancellationController = require('../controllers/cancellation.controller');

// Get cancellation policy
router.get('/policy', CancellationController.getCancellationPolicy);

// Check cancellation eligibility for a booking
router.get('/eligibility/:bookID', CancellationController.checkCancellationEligibility);

// Cancel a booking
router.post('/cancel/:bookID', CancellationController.cancelBooking);

// Get cancellation history for a user
router.get('/history', CancellationController.getCancellationHistory);

module.exports = router;