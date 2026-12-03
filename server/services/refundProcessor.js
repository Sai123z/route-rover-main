const pool = require('../config/db');

class RefundProcessor {
    // Process pending refunds automatically (called by scheduler)
    static async processPendingRefunds() {
        try {
            console.log('Processing pending refunds...');
            
            // Get all pending refunds that are older than 5 hours
            const [pendingRefunds] = await pool.execute(`
                SELECT 
                    ub.bookID,
                    ub.email,
                    ub.refund_amount,
                    ub.refund_transaction_id,
                    ub.cancellation_date,
                    bf.trainNumber,
                    t.train_name
                FROM userBooking ub
                LEFT JOIN bookingFare bf ON ub.bookID = bf.bookID
                LEFT JOIN trains t ON bf.trainNumber = t.train_number
                WHERE ub.refund_status = 'PENDING'
                AND ub.cancellation_date IS NOT NULL
                AND DATETIME(ub.cancellation_date) <= DATETIME('now', '-5 hours')
            `);

            console.log(`Found ${pendingRefunds.length} pending refunds to process`);

            let processedCount = 0;
            let failedCount = 0;

            for (const refund of pendingRefunds) {
                try {
                    // Simulate refund processing (in real system, this would call payment gateway)
                    const success = await this.processRefundToPaymentGateway(refund);
                    
                    if (success) {
                        // Update refund status to PROCESSED
                        await pool.execute(`
                            UPDATE userBooking 
                            SET 
                                refund_status = 'PROCESSED',
                                refund_processed_date = DATETIME('now')
                            WHERE bookID = ?
                        `, [refund.bookID]);

                        // Log successful refund processing
                        await pool.execute(`
                            INSERT INTO refund_log 
                            (bookID, email, refund_amount, transaction_id, status, processed_date, notes)
                            VALUES (?, ?, ?, ?, ?, DATETIME('now'), ?)
                        `, [
                            refund.bookID,
                            refund.email,
                            refund.refund_amount,
                            refund.refund_transaction_id,
                            'SUCCESS',
                            `Automatic refund processed for booking ${refund.bookID}`
                        ]);

                        processedCount++;
                        console.log(`✅ Processed refund for booking ${refund.bookID}: ₹${refund.refund_amount}`);
                    } else {
                        // Mark as failed
                        await pool.execute(`
                            UPDATE userBooking 
                            SET refund_status = 'FAILED'
                            WHERE bookID = ?
                        `, [refund.bookID]);

                        failedCount++;
                        console.log(`❌ Failed to process refund for booking ${refund.bookID}`);
                    }
                } catch (error) {
                    console.error(`Error processing refund for booking ${refund.bookID}:`, error);
                    failedCount++;
                }
            }

            console.log(`Refund processing completed: ${processedCount} successful, ${failedCount} failed`);
            
            return {
                total: pendingRefunds.length,
                processed: processedCount,
                failed: failedCount
            };

        } catch (error) {
            console.error('Error in processPendingRefunds:', error);
            throw error;
        }
    }

    // Simulate payment gateway refund processing
    static async processRefundToPaymentGateway(refund) {
        try {
            // Simulate API call delay
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // Simulate 95% success rate
            const success = Math.random() > 0.05;
            
            if (success) {
                console.log(`Payment gateway: Refund of ₹${refund.refund_amount} processed for ${refund.refund_transaction_id}`);
                return true;
            } else {
                console.log(`Payment gateway: Refund failed for ${refund.refund_transaction_id}`);
                return false;
            }
        } catch (error) {
            console.error('Payment gateway error:', error);
            return false;
        }
    }

    // Get refund statistics
    static async getRefundStats() {
        try {
            const [stats] = await pool.execute(`
                SELECT 
                    COUNT(*) as totalRefunds,
                    SUM(CASE WHEN refund_status = 'PENDING' THEN 1 ELSE 0 END) as pendingRefunds,
                    SUM(CASE WHEN refund_status = 'PROCESSED' THEN 1 ELSE 0 END) as processedRefunds,
                    SUM(CASE WHEN refund_status = 'FAILED' THEN 1 ELSE 0 END) as failedRefunds,
                    SUM(CASE WHEN refund_status = 'PROCESSED' THEN refund_amount ELSE 0 END) as totalRefundAmount,
                    SUM(CASE WHEN refund_status = 'PENDING' THEN refund_amount ELSE 0 END) as pendingRefundAmount
                FROM userBooking 
                WHERE cancellation_status = 'CANCELLED'
                AND refund_amount > 0
            `);

            return stats[0] || {
                totalRefunds: 0,
                pendingRefunds: 0,
                processedRefunds: 0,
                failedRefunds: 0,
                totalRefundAmount: 0,
                pendingRefundAmount: 0
            };
        } catch (error) {
            console.error('Error getting refund stats:', error);
            throw error;
        }
    }

    // Manual refund processing (for admin)
    static async processRefundManually(bookID, adminEmail) {
        try {
            // Get refund details
            const [refundDetails] = await pool.execute(`
                SELECT 
                    bookID, email, refund_amount, refund_transaction_id, refund_status
                FROM userBooking 
                WHERE bookID = ? AND cancellation_status = 'CANCELLED'
            `, [bookID]);

            if (!refundDetails || refundDetails.length === 0) {
                throw new Error('Refund not found or booking not cancelled');
            }

            const refund = refundDetails[0];

            if (refund.refund_status === 'PROCESSED') {
                throw new Error('Refund already processed');
            }

            // Process the refund
            const success = await this.processRefundToPaymentGateway(refund);

            if (success) {
                // Update status
                await pool.execute(`
                    UPDATE userBooking 
                    SET 
                        refund_status = 'PROCESSED',
                        refund_processed_date = DATETIME('now')
                    WHERE bookID = ?
                `, [bookID]);

                // Log manual processing
                await pool.execute(`
                    INSERT INTO refund_log 
                    (bookID, email, refund_amount, transaction_id, status, processed_date, notes, processed_by)
                    VALUES (?, ?, ?, ?, ?, DATETIME('now'), ?, ?)
                `, [
                    refund.bookID,
                    refund.email,
                    refund.refund_amount,
                    refund.refund_transaction_id,
                    'SUCCESS',
                    `Manual refund processed by admin`,
                    adminEmail
                ]);

                return {
                    success: true,
                    message: 'Refund processed successfully',
                    refundAmount: refund.refund_amount,
                    transactionId: refund.refund_transaction_id
                };
            } else {
                await pool.execute(`
                    UPDATE userBooking 
                    SET refund_status = 'FAILED'
                    WHERE bookID = ?
                `, [bookID]);

                throw new Error('Payment gateway failed to process refund');
            }
        } catch (error) {
            console.error('Error in manual refund processing:', error);
            throw error;
        }
    }
}

module.exports = RefundProcessor;