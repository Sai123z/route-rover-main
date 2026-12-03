const express = require('express');
const PaymentController = require('../controllers/payment.controller');

const router = express.Router();

// Payment routes
router.post('/process-payment', PaymentController.processPayment);
router.get('/payment-details', PaymentController.getPaymentDetails);
router.get('/user-payments', PaymentController.getUserPayments);
router.get('/verify/:paymentId', PaymentController.verifyPayment);
router.post('/refund', PaymentController.refundPayment);

module.exports = router;