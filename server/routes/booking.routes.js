const express = require('express');
const router = express.Router();
const BookingController = require('../controllers/booking.controller');

// Store passenger details
router.post('/store-passenger-details', BookingController.storePassengerDetails);

// Store booking details (fare)
router.post('/store-booking-details', BookingController.storeBookingDetails);

// Store user booking details
router.post('/store-user-booking', BookingController.storeUserBooking);

// Fetch passenger details
router.get('/fetch-passenger-details', BookingController.fetchPassengerDetails);

// Fetch booking fare
router.get('/fetch-booking-fare', BookingController.fetchBookingFare);

// Fetch user booking
router.get('/fetch-user-booking', BookingController.fetchUserBooking);

// Get all user bookings with full details
router.get('/user-bookings', BookingController.getUserBookings);

// Delete booking record (for completed journeys)
router.delete('/delete/:bookingId', BookingController.deleteBooking);

module.exports = router;

