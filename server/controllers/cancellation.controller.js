const pool = require('../config/db');

class CancellationController {
    // Get cancellation policy based on hours before departure
    static async getCancellationPolicy(req, res) {
        try {
            const [policies] = await pool.execute(`
                SELECT * FROM cancellation_policy 
                ORDER BY hours_before_departure DESC
            `);
            
            res.json({
                success: true,
                data: policies
            });
        } catch (error) {
            console.error('Error fetching cancellation policy:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching cancellation policy',
                error: error.message
            });
        }
    }

    // Check if booking is eligible for cancellation
    static async checkCancellationEligibility(req, res) {
        try {
            const { bookID } = req.params;
            
            if (!bookID) {
                return res.status(400).json({
                    success: false,
                    message: 'Booking ID is required'
                });
            }

            // Get booking details with train information
            const [bookingDetails] = await pool.execute(`
                SELECT 
                    ub.bookID,
                    ub.email,
                    ub.journeyDate,
                    ub.cancellation_status,
                    bf.trainNumber,
                    bf.fare,
                    t.departure_time,
                    t.train_name
                FROM userBooking ub
                JOIN bookingFare bf ON ub.bookID = bf.bookID
                JOIN trains t ON bf.trainNumber = t.train_number
                WHERE ub.bookID = ?
            `, [bookID]);

            if (!bookingDetails || bookingDetails.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Booking not found'
                });
            }

            const booking = bookingDetails[0];

            // Check if already cancelled
            if (booking.cancellation_status === 'CANCELLED') {
                return res.json({
                    success: false,
                    eligible: false,
                    message: 'Booking is already cancelled',
                    booking: booking
                });
            }

            // Calculate hours until departure
            const journeyDateTime = new Date(`${booking.journeyDate} ${booking.departure_time}`);
            const currentTime = new Date();
            const hoursUntilDeparture = (journeyDateTime - currentTime) / (1000 * 60 * 60);

            // Check if journey has already passed
            if (hoursUntilDeparture < 0) {
                return res.json({
                    success: false,
                    eligible: false,
                    message: 'Cannot cancel booking for past journeys',
                    booking: booking
                });
            }

            // Get applicable cancellation policy
            const [policies] = await pool.execute(`
                SELECT * FROM cancellation_policy 
                WHERE hours_before_departure <= ?
                ORDER BY hours_before_departure DESC
                LIMIT 1
            `, [hoursUntilDeparture]);

            let cancellationCharge = 100; // Default 100% if no policy found
            let refundPercentage = 0;
            let policyDescription = 'No refund available';

            if (policies && policies.length > 0) {
                const policy = policies[0];
                cancellationCharge = policy.cancellation_charge_percentage;
                refundPercentage = 100 - cancellationCharge;
                policyDescription = policy.description;
            }

            const originalFare = parseFloat(booking.fare);
            const chargeAmount = (originalFare * cancellationCharge) / 100;
            const refundAmount = originalFare - chargeAmount;

            res.json({
                success: true,
                eligible: true,
                booking: booking,
                cancellationDetails: {
                    hoursUntilDeparture: Math.round(hoursUntilDeparture * 100) / 100,
                    originalFare: originalFare,
                    cancellationCharge: cancellationCharge,
                    chargeAmount: Math.round(chargeAmount * 100) / 100,
                    refundAmount: Math.round(refundAmount * 100) / 100,
                    refundPercentage: refundPercentage,
                    policyDescription: policyDescription
                }
            });

        } catch (error) {
            console.error('Error checking cancellation eligibility:', error);
            res.status(500).json({
                success: false,
                message: 'Error checking cancellation eligibility',
                error: error.message
            });
        }
    }

    // Process booking cancellation
    static async cancelBooking(req, res) {
        try {
            const { bookID } = req.params;
            const { reason, cancelledBy } = req.body;
            
            if (!bookID) {
                return res.status(400).json({
                    success: false,
                    message: 'Booking ID is required'
                });
            }

            // First check eligibility again
            const eligibilityCheck = await CancellationController.checkEligibilityInternal(bookID);
            
            if (!eligibilityCheck.eligible) {
                return res.status(400).json({
                    success: false,
                    message: eligibilityCheck.message
                });
            }

            const { booking, cancellationDetails } = eligibilityCheck;

            // Update booking status to cancelled
            await pool.execute(`
                UPDATE userBooking 
                SET 
                    cancellation_status = 'CANCELLED',
                    cancellation_date = datetime('now'),
                    cancellation_reason = ?,
                    refund_amount = ?,
                    refund_status = 'PENDING'
                WHERE bookID = ?
            `, [reason, cancellationDetails.refundAmount, bookID]);

            // Restore seat availability - get passenger count by class
            const [passengerDetails] = await pool.execute(`
                SELECT pclass, COUNT(*) as passenger_count
                FROM passengerDetails 
                WHERE bookID = ?
                GROUP BY pclass
            `, [bookID]);

            for (const passenger of passengerDetails) {
                const classColumn = CancellationController.getClassColumn(passenger.pclass);
                if (classColumn) {
                    // Check if vacancy record exists for this train
                    const [existingVacancy] = await pool.execute(`
                        SELECT * FROM vacancy WHERE trainNumber = ?
                    `, [booking.trainNumber]);

                    if (existingVacancy.length === 0) {
                        // Create vacancy record if it doesn't exist
                        await pool.execute(`
                            INSERT INTO vacancy (trainNumber, class1A, class2A, class3A, sleeper, general)
                            VALUES (?, 0, 0, 0, 0, 0)
                        `, [booking.trainNumber]);
                    }

                    // Update vacancy (decrease booked seats)
                    await pool.execute(`
                        UPDATE vacancy 
                        SET ${classColumn} = ${classColumn} - ?
                        WHERE trainNumber = ?
                    `, [passenger.passenger_count, booking.trainNumber]);
                }
            }

            // Log the cancellation
            await pool.execute(`
                INSERT INTO cancellation_log 
                (bookID, email, original_fare, cancellation_charge, refund_amount, cancellation_reason, cancelled_by)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `, [
                bookID,
                booking.email,
                cancellationDetails.originalFare,
                cancellationDetails.chargeAmount,
                cancellationDetails.refundAmount,
                reason,
                cancelledBy || booking.email
            ]);

            // Generate refund transaction ID
            const refundTransactionId = `REF-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
            
            await pool.execute(`
                UPDATE userBooking 
                SET refund_transaction_id = ?
                WHERE bookID = ?
            `, [refundTransactionId, bookID]);

            res.json({
                success: true,
                message: 'Booking cancelled successfully',
                data: {
                    bookID: bookID,
                    cancellationDate: new Date().toISOString(),
                    refundAmount: cancellationDetails.refundAmount,
                    refundTransactionId: refundTransactionId,
                    refundStatus: 'PENDING'
                }
            });

        } catch (error) {
            console.error('Error cancelling booking:', error);
            res.status(500).json({
                success: false,
                message: 'Error cancelling booking',
                error: error.message
            });
        }
    }

    // Get cancellation history for a user
    static async getCancellationHistory(req, res) {
        try {
            const { email } = req.query;
            
            if (!email) {
                return res.status(400).json({
                    success: false,
                    message: 'Email is required'
                });
            }

            const [cancellations] = await pool.execute(`
                SELECT 
                    cl.*,
                    ub.journeyDate,
                    bf.trainNumber,
                    t.train_name,
                    t.source,
                    t.destination
                FROM cancellation_log cl
                JOIN userBooking ub ON cl.bookID = ub.bookID
                JOIN bookingFare bf ON cl.bookID = bf.bookID
                JOIN trains t ON bf.trainNumber = t.train_number
                WHERE cl.email = ?
                ORDER BY cl.cancelled_at DESC
            `, [email]);

            res.json({
                success: true,
                data: cancellations
            });

        } catch (error) {
            console.error('Error fetching cancellation history:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching cancellation history',
                error: error.message
            });
        }
    }

    // Internal method to check eligibility (used by cancel method)
    static async checkEligibilityInternal(bookID) {
        try {
            const [bookingDetails] = await pool.execute(`
                SELECT 
                    ub.bookID,
                    ub.email,
                    ub.journeyDate,
                    ub.cancellation_status,
                    bf.trainNumber,
                    bf.fare,
                    t.departure_time,
                    t.train_name
                FROM userBooking ub
                JOIN bookingFare bf ON ub.bookID = bf.bookID
                JOIN trains t ON bf.trainNumber = t.train_number
                WHERE ub.bookID = ?
            `, [bookID]);

            if (!bookingDetails || bookingDetails.length === 0) {
                return { eligible: false, message: 'Booking not found' };
            }

            const booking = bookingDetails[0];

            if (booking.cancellation_status === 'CANCELLED') {
                return { eligible: false, message: 'Booking is already cancelled' };
            }

            const journeyDateTime = new Date(`${booking.journeyDate} ${booking.departure_time}`);
            const currentTime = new Date();
            const hoursUntilDeparture = (journeyDateTime - currentTime) / (1000 * 60 * 60);

            if (hoursUntilDeparture < 0) {
                return { eligible: false, message: 'Cannot cancel booking for past journeys' };
            }

            const [policies] = await pool.execute(`
                SELECT * FROM cancellation_policy 
                WHERE hours_before_departure <= ?
                ORDER BY hours_before_departure DESC
                LIMIT 1
            `, [hoursUntilDeparture]);

            let cancellationCharge = 100;
            if (policies && policies.length > 0) {
                cancellationCharge = policies[0].cancellation_charge_percentage;
            }

            const originalFare = parseFloat(booking.fare);
            const chargeAmount = (originalFare * cancellationCharge) / 100;
            const refundAmount = originalFare - chargeAmount;

            return {
                eligible: true,
                booking: booking,
                cancellationDetails: {
                    originalFare: originalFare,
                    chargeAmount: Math.round(chargeAmount * 100) / 100,
                    refundAmount: Math.round(refundAmount * 100) / 100
                }
            };
        } catch (error) {
            console.error('Error in checkEligibilityInternal:', error);
            return { eligible: false, message: 'Error checking eligibility' };
        }
    }

    // Helper method to get database column name for class
    static getClassColumn(pclass) {
        const classMap = {
            '1A': 'class1A',
            '2A': 'class2A', 
            '3A': 'class3A',
            'SL': 'sleeper',
            'General': 'general'
        };
        return classMap[pclass] || null;
    }
}

module.exports = CancellationController;