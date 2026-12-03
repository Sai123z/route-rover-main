const pool = require('../config/db');

class PaymentController {
    // Process payment
    static async processPayment(req, res) {
        try {
            const { 
                bookID, 
                email, 
                paymentId, 
                paymentMethod, 
                amount, 
                status, 
                transactionDetails 
            } = req.body;
            
            if (!bookID || !email || !paymentId || !paymentMethod || !amount) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Missing required payment fields' 
                });
            }

            // Store payment details
            await pool.query(`
                INSERT INTO payments 
                (bookID, email, paymentId, paymentMethod, amount, status, transactionDetails, created_at) 
                VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
            `, [
                bookID, 
                email, 
                paymentId, 
                paymentMethod, 
                amount, 
                status || 'PENDING',
                JSON.stringify(transactionDetails || {})
            ]);

            // Update booking status to PAID if payment successful
            if (status === 'SUCCESS') {
                await pool.query(`
                    UPDATE bookingFare 
                    SET paymentStatus = 'PAID', paymentId = ? 
                    WHERE bookID = ?
                `, [paymentId, bookID]);
            }

            res.json({ 
                success: true,
                message: 'Payment processed successfully',
                paymentId: paymentId,
                status: status
            });

        } catch (error) {
            console.error('Error processing payment:', error);
            res.status(500).json({ 
                success: false, 
                message: 'Error processing payment',
                error: error.message 
            });
        }
    }

    // Get payment details
    static async getPaymentDetails(req, res) {
        try {
            const { bookID } = req.query;
            
            if (!bookID) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Book ID is required' 
                });
            }

            const [payment] = await pool.query(`
                SELECT paymentId, paymentMethod, amount, status, created_at, transactionDetails
                FROM payments 
                WHERE bookID = ?
                ORDER BY created_at DESC
                LIMIT 1
            `, [bookID]);

            if (!payment || payment.length === 0) {
                return res.status(404).json({ 
                    success: false, 
                    message: 'Payment not found' 
                });
            }

            // Parse transaction details
            let transactionDetails = {};
            try {
                transactionDetails = JSON.parse(payment[0].transactionDetails || '{}');
            } catch (parseError) {
                console.log('Error parsing transaction details:', parseError);
            }

            res.json({
                success: true,
                payment: {
                    ...payment[0],
                    transactionDetails
                }
            });

        } catch (error) {
            console.error('Error fetching payment details:', error);
            res.status(500).json({ 
                success: false, 
                message: 'Error fetching payment details',
                error: error.message 
            });
        }
    }

    // Get all payments for a user
    static async getUserPayments(req, res) {
        try {
            const { email } = req.query;
            
            if (!email) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Email is required' 
                });
            }

            const [payments] = await pool.query(`
                SELECT p.*, bf.trainNumber, bf.seatsBooked, bf.coach
                FROM payments p
                LEFT JOIN bookingFare bf ON p.bookID = bf.bookID
                WHERE p.email = ?
                ORDER BY p.created_at DESC
            `, [email]);

            res.json({
                success: true,
                payments: payments || []
            });

        } catch (error) {
            console.error('Error fetching user payments:', error);
            res.status(500).json({ 
                success: false, 
                message: 'Error fetching user payments',
                error: error.message 
            });
        }
    }

    // Verify payment status
    static async verifyPayment(req, res) {
        try {
            const { paymentId } = req.params;
            
            if (!paymentId) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Payment ID is required' 
                });
            }

            const [payment] = await pool.query(`
                SELECT * FROM payments 
                WHERE paymentId = ?
            `, [paymentId]);

            if (!payment || payment.length === 0) {
                return res.status(404).json({ 
                    success: false, 
                    message: 'Payment not found' 
                });
            }

            // In a real implementation, you would verify with the actual payment gateway
            // For demo purposes, we'll simulate verification
            const paymentData = payment[0];
            const isVerified = paymentData.status === 'SUCCESS';

            res.json({
                success: true,
                verified: isVerified,
                payment: paymentData
            });

        } catch (error) {
            console.error('Error verifying payment:', error);
            res.status(500).json({ 
                success: false, 
                message: 'Error verifying payment',
                error: error.message 
            });
        }
    }

    // Refund payment
    static async refundPayment(req, res) {
        try {
            const { paymentId, refundAmount, reason } = req.body;
            
            if (!paymentId || !refundAmount) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Payment ID and refund amount are required' 
                });
            }

            // Get original payment
            const [payment] = await pool.query(`
                SELECT * FROM payments 
                WHERE paymentId = ?
            `, [paymentId]);

            if (!payment || payment.length === 0) {
                return res.status(404).json({ 
                    success: false, 
                    message: 'Payment not found' 
                });
            }

            const originalPayment = payment[0];
            
            if (refundAmount > originalPayment.amount) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Refund amount cannot exceed original payment amount' 
                });
            }

            // Create refund record
            const refundId = `REF-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
            
            await pool.query(`
                INSERT INTO payments 
                (bookID, email, paymentId, paymentMethod, amount, status, transactionDetails, created_at) 
                VALUES (?, ?, ?, ?, ?, 'REFUNDED', ?, CURRENT_TIMESTAMP)
            `, [
                originalPayment.bookID,
                originalPayment.email,
                refundId,
                originalPayment.paymentMethod,
                -refundAmount, // Negative amount for refund
                JSON.stringify({ 
                    originalPaymentId: paymentId, 
                    refundReason: reason || 'User requested refund' 
                })
            ]);

            res.json({ 
                success: true,
                message: 'Refund processed successfully',
                refundId: refundId,
                refundAmount: refundAmount
            });

        } catch (error) {
            console.error('Error processing refund:', error);
            res.status(500).json({ 
                success: false, 
                message: 'Error processing refund',
                error: error.message 
            });
        }
    }
}

module.exports = PaymentController;