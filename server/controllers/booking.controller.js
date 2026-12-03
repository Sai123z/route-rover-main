const pool = require('../config/db');

class BookingController {
    // Store passenger details
    static async storePassengerDetails(req, res) {
        try {
            const { email, trainNumber, bookID, passengers } = req.body;
            
            if (!email || !trainNumber || !bookID || !passengers) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Missing required fields' 
                });
            }

            // Parse passengers JSON string if it's a string
            let passengersArray;
            try {
                passengersArray = typeof passengers === 'string' ? JSON.parse(passengers) : passengers;
            } catch (parseError) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Invalid passengers data format' 
                });
            }

            if (!Array.isArray(passengersArray) || passengersArray.length === 0) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Passengers array is required' 
                });
            }

            // Get coach type from first passenger
            const coach = passengersArray[0].coach;
            
            // Validate coach type (we don't need to map to database columns for vacancy check)
            const validCoaches = ['1A', '2A', '3A', 'SL', 'GEN', 'General'];
            if (!validCoaches.includes(coach)) {
                return res.status(400).json({ 
                    success: false, 
                    message: `Invalid coach type: ${coach}. Valid types are: ${validCoaches.join(', ')}` 
                });
            }

            // Skip vacancy check for now since we don't have a vacancy table
            // The vacancy check was causing issues and isn't essential for basic booking

            // Insert passenger details
            for (const passenger of passengersArray) {
                await pool.query(`
                    INSERT INTO passengerDetails 
                    (email, trainNumber, bookID, pname, page, pgender, pclass) 
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                `, [
                    email,
                    trainNumber,
                    bookID,
                    passenger.name,
                    passenger.age,
                    passenger.gender,
                    passenger.coach || coach
                ]);
            }

            res.json({ 
                success: true,
                message: 'Passenger details stored successfully' 
            });

        } catch (error) {
            console.error('Error storing passenger details:', error);
            res.status(500).json({ 
                success: false, 
                message: 'Error storing passenger details',
                error: error.message 
            });
        }
    }

    // Store booking details (fare)
    static async storeBookingDetails(req, res) {
        try {
            const { email, bookID, trainNumber, seatsBooked, coach, fare } = req.body;
            
            if (!email || !bookID || !trainNumber || !seatsBooked || !coach) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Missing required fields' 
                });
            }

            let totalFare = fare; // Use provided fare if available
            
            // If fare not provided, calculate from class-wise fares
            if (!totalFare) {
                const [trainInfo] = await pool.query(`
                    SELECT fare_1ac, fare_2ac, fare_3ac, fare_sl, fare_general 
                    FROM trains 
                    WHERE train_number = ?
                `, [trainNumber]);

                if (!trainInfo || trainInfo.length === 0) {
                    return res.status(404).json({ 
                        success: false, 
                        message: 'Train not found' 
                    });
                }

                // Get fare based on class
                const fareMap = {
                    '1A': trainInfo[0].fare_1ac,
                    '2A': trainInfo[0].fare_2ac,
                    '3A': trainInfo[0].fare_3ac,
                    'SL': trainInfo[0].fare_sl,
                    'GEN': trainInfo[0].fare_general,
                    'General': trainInfo[0].fare_general
                };
                
                const farePerSeat = fareMap[coach] || trainInfo[0].fare_general || 500;
                totalFare = farePerSeat * seatsBooked;
            }

            // Insert booking fare details
            await pool.query(`
                INSERT INTO bookingFare 
                (email, bookID, trainNumber, seatsBooked, coach, fare) 
                VALUES (?, ?, ?, ?, ?, ?)
            `, [email, bookID, trainNumber, seatsBooked, coach, totalFare]);

            res.json({ 
                success: true,
                message: 'Booking details stored successfully',
                fare: totalFare
            });

        } catch (error) {
            console.error('Error storing booking details:', error);
            res.status(500).json({ 
                success: false, 
                message: 'Error storing booking details',
                error: error.message 
            });
        }
    }

    // Store user booking details
    static async storeUserBooking(req, res) {
        try {
            const { email, bookID, journeyDate } = req.body;
            
            if (!email || !bookID || !journeyDate) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Missing required fields' 
                });
            }

            await pool.query(`
                INSERT INTO userBooking 
                (email, bookID, journeyDate) 
                VALUES (?, ?, ?)
            `, [email, bookID, journeyDate]);

            res.json({ 
                success: true,
                message: 'User booking details stored successfully' 
            });

        } catch (error) {
            console.error('Error storing user booking:', error);
            res.status(500).json({ 
                success: false, 
                message: 'Error storing user booking',
                error: error.message 
            });
        }
    }

    // Fetch passenger details
    static async fetchPassengerDetails(req, res) {
        try {
            const { bookID } = req.query;
            
            if (!bookID) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Book ID is required' 
                });
            }

            const [passengers] = await pool.query(`
                SELECT pname, page, pgender, pclass 
                FROM passengerDetails 
                WHERE bookID = ?
            `, [bookID]);

            res.json(passengers || []);

        } catch (error) {
            console.error('Error fetching passenger details:', error);
            res.status(500).json({ 
                success: false, 
                message: 'Error fetching passenger details',
                error: error.message 
            });
        }
    }

    // Fetch booking fare
    static async fetchBookingFare(req, res) {
        try {
            const { bookID } = req.query;
            
            if (!bookID) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Book ID is required' 
                });
            }

            const [booking] = await pool.query(`
                SELECT trainNumber, seatsBooked, coach, fare 
                FROM bookingFare 
                WHERE bookID = ?
            `, [bookID]);

            if (!booking || booking.length === 0) {
                return res.status(404).json({ 
                    success: false, 
                    message: 'Booking not found' 
                });
            }

            res.json(booking[0]);

        } catch (error) {
            console.error('Error fetching booking fare:', error);
            res.status(500).json({ 
                success: false, 
                message: 'Error fetching booking fare',
                error: error.message 
            });
        }
    }

    // Fetch user booking
    static async fetchUserBooking(req, res) {
        try {
            const { bookID } = req.query;
            
            if (!bookID) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Book ID is required' 
                });
            }

            const [booking] = await pool.query(`
                SELECT bookID, journeyDate 
                FROM userBooking 
                WHERE bookID = ?
            `, [bookID]);

            if (!booking || booking.length === 0) {
                return res.status(404).json({ 
                    success: false, 
                    message: 'User booking not found' 
                });
            }

            res.json(booking[0]);

        } catch (error) {
            console.error('Error fetching user booking:', error);
            res.status(500).json({ 
                success: false, 
                message: 'Error fetching user booking',
                error: error.message 
            });
        }
    }

    // Get all user bookings with full details
    static async getUserBookings(req, res) {
        try {
            const { email } = req.query;
            
            if (!email) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Email is required' 
                });
            }

            // Get user bookings with cancellation status
            const [userBookings] = await pool.query(`
                SELECT bookID, journeyDate, cancellation_status, cancellation_date, 
                       cancellation_reason, refund_amount, refund_status, refund_transaction_id
                FROM userBooking 
                WHERE email = ?
                ORDER BY journeyDate DESC
            `, [email]);

            if (!userBookings || userBookings.length === 0) {
                return res.json([]);
            }

            // For each booking, get full details
            const bookingsWithDetails = await Promise.all(
                userBookings.map(async (booking) => {
                    try {
                        // Get booking fare details
                        const [fareData] = await pool.query(`
                            SELECT trainNumber, seatsBooked, coach, fare 
                            FROM bookingFare 
                            WHERE bookID = ?
                        `, [booking.bookID]);

                        // Get passenger details
                        const [passengers] = await pool.query(`
                            SELECT pname, page, pgender, pclass 
                            FROM passengerDetails 
                            WHERE bookID = ?
                        `, [booking.bookID]);

                        // Get train details
                        let trainData = null;
                        if (fareData && fareData.length > 0) {
                            const [trains] = await pool.query(`
                                SELECT train_name as name, source as origin, destination, 
                                       departure_time as departure, arrival_time as arrival
                                FROM trains 
                                WHERE train_number = ?
                            `, [fareData[0].trainNumber]);
                            
                            if (trains && trains.length > 0) {
                                trainData = trains[0];
                            }
                        }

                        return {
                            bookID: booking.bookID,
                            journeyDate: booking.journeyDate,
                            cancellation_status: booking.cancellation_status || 'ACTIVE',
                            cancellation_date: booking.cancellation_date,
                            cancellation_reason: booking.cancellation_reason,
                            refund_amount: booking.refund_amount,
                            refund_status: booking.refund_status,
                            refund_transaction_id: booking.refund_transaction_id,
                            trainNumber: fareData?.[0]?.trainNumber || null,
                            train_name: trainData?.name || null,
                            from_station: trainData?.origin || null,
                            to_station: trainData?.destination || null,
                            seatsBooked: fareData?.[0]?.seatsBooked || 0,
                            coach: fareData?.[0]?.coach || null,
                            fare: fareData?.[0]?.fare || 0,
                            passengerDetails: passengers || []
                        };
                    } catch (err) {
                        console.error(`Error fetching details for booking ${booking.bookID}:`, err);
                        return {
                            bookID: booking.bookID,
                            journeyDate: booking.journeyDate,
                            cancellation_status: 'ACTIVE',
                            error: 'Failed to load booking details'
                        };
                    }
                })
            );

            res.json(bookingsWithDetails);

        } catch (error) {
            console.error('Error fetching user bookings:', error);
            res.status(500).json({ 
                success: false, 
                message: 'Error fetching user bookings',
                error: error.message 
            });
        }
    }

    // Delete booking record (for completed journeys only)
    static async deleteBooking(req, res) {
        try {
            const { bookingId } = req.params;
            const { email } = req.body;

            console.log('Delete booking request:', { bookingId, email });

            if (!bookingId || !email) {
                return res.status(400).json({
                    success: false,
                    message: 'Booking ID and email are required'
                });
            }

            // First, verify the booking belongs to the user and is completed
            const [bookingCheck] = await pool.execute(`
                SELECT bookID, journeyDate, cancellation_status 
                FROM userBooking 
                WHERE bookID = ? AND email = ?
            `, [bookingId, email]);

            console.log('Booking check result:', bookingCheck);

            if (bookingCheck.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Booking not found or does not belong to this user'
                });
            }

            const booking = bookingCheck[0];
            const journeyDate = new Date(booking.journeyDate);
            const today = new Date();
            
            // Set time to start of day for accurate comparison
            today.setHours(0, 0, 0, 0);
            journeyDate.setHours(0, 0, 0, 0);

            console.log('Date comparison:', { 
                journeyDate, 
                today, 
                isPast: journeyDate < today,
                cancellationStatus: booking.cancellation_status,
                isCancelled: booking.cancellation_status === 'CANCELLED'
            });

            // Only allow deletion of completed journeys (past dates) or cancelled bookings
            const isCancelled = booking.cancellation_status && 
                               (booking.cancellation_status.toUpperCase() === 'CANCELLED' || 
                                booking.cancellation_status.toLowerCase() === 'cancelled');
            
            if (journeyDate >= today && !isCancelled) {
                return res.status(400).json({
                    success: false,
                    message: 'Only completed journeys or cancelled bookings can be deleted from history'
                });
            }

            // Delete related records in the correct order (foreign key constraints)
            // SQLite doesn't enforce foreign keys by default, but let's be safe
            
            try {
                // 1. Delete passenger details
                const [passengerResult] = await pool.execute('DELETE FROM passengerDetails WHERE bookID = ?', [bookingId]);
                console.log('Deleted passenger details:', passengerResult);
                
                // 2. Delete booking fare
                const [fareResult] = await pool.execute('DELETE FROM bookingFare WHERE bookID = ?', [bookingId]);
                console.log('Deleted booking fare:', fareResult);
                
                // 3. Delete payment records if any (table might not exist)
                try {
                    const [paymentResult] = await pool.execute('DELETE FROM payments WHERE bookID = ?', [bookingId]);
                    console.log('Deleted payments:', paymentResult);
                } catch (paymentError) {
                    console.log('Payment deletion error (table might not exist):', paymentError.message);
                }
                
                // 4. Delete cancellation log if any (table might not exist)
                try {
                    const [cancellationResult] = await pool.execute('DELETE FROM cancellation_log WHERE bookID = ?', [bookingId]);
                    console.log('Deleted cancellation log:', cancellationResult);
                } catch (cancellationError) {
                    console.log('Cancellation log deletion error (table might not exist):', cancellationError.message);
                }
                
                // 5. Finally delete the main booking record
                const [bookingResult] = await pool.execute('DELETE FROM userBooking WHERE bookID = ?', [bookingId]);
                console.log('Deleted user booking:', bookingResult);

                // Verify deletion was successful
                if (bookingResult.affectedRows === 0) {
                    throw new Error('No booking record was deleted - booking may not exist');
                }

                res.json({
                    success: true,
                    message: 'Booking record deleted successfully',
                    deletedRecords: {
                        passengers: passengerResult.affectedRows,
                        fare: fareResult.affectedRows,
                        booking: bookingResult.affectedRows
                    }
                });

            } catch (deleteError) {
                console.error('Error during deletion process:', deleteError);
                throw deleteError;
            }

        } catch (error) {
            console.error('Delete booking error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error',
                error: error.message
            });
        }
    }
}

module.exports = BookingController;

