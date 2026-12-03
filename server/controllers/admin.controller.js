const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const Admin = require('../models/admin.model');
const pool = require('../config/db');

const JWT_SECRET = 'your_jwt_secret_key'; // Should match the one in auth.controller.js

class AdminController {
    // Admin Login
    static async login(req, res) {
        try {
            const { username, email, password } = req.body;
            
            if (!email || !password) {
                return res.status(400).json({ 
                    success: false,
                    message: 'Email and password are required' 
                });
            }

            // Find admin by email
            const admin = await Admin.findByEmail(email);
            if (!admin) {
                return res.status(401).json({ 
                    success: false,
                    message: 'Invalid credentials' 
                });
            }

            // Verify password
            const isMatch = await bcrypt.compare(password, admin.password_hash);
            if (!isMatch) {
                return res.status(401).json({ 
                    success: false,
                    message: 'Invalid credentials' 
                });
            }

            // Generate JWT token
            const token = jwt.sign(
                { adminId: admin.id, email: admin.email, role: 'admin' },
                JWT_SECRET,
                { expiresIn: '24h' }
            );

            res.json({
                success: true,
                message: 'Admin login successful',
                admin: {
                    id: admin.id,
                    username: admin.username,
                    email: admin.email,
                    role: admin.role
                },
                token
            });
        } catch (error) {
            console.error('Admin login error:', error);
            res.status(500).json({ 
                success: false,
                message: 'Error during admin login',
                error: error.message 
            });
        }
    }

    // Get all registered users with statistics
    static async getAllUsers(req, res) {
        try {
            // Get all users
            const [users] = await pool.execute(`
                SELECT 
                    id, 
                    username, 
                    email, 
                    created_at as registrationDate
                FROM register 
                ORDER BY created_at DESC
            `);

            // Get booking counts for each user
            const usersWithStats = await Promise.all(
                users.map(async (user) => {
                    // Count total bookings
                    const [bookingCount] = await pool.execute(`
                        SELECT COUNT(*) as count 
                        FROM userBooking 
                        WHERE email = ?
                    `, [user.email]);

                    // Get last activity
                    const [lastActivity] = await pool.execute(`
                        SELECT created_at 
                        FROM user_activity_log 
                        WHERE email = ? 
                        ORDER BY created_at DESC 
                        LIMIT 1
                    `, [user.email]);

                    return {
                        ...user,
                        totalBookings: bookingCount[0]?.count || 0,
                        lastActivity: lastActivity[0]?.created_at || user.registrationDate
                    };
                })
            );

            res.json({
                success: true,
                users: usersWithStats,
                total: usersWithStats.length
            });
        } catch (error) {
            console.error('Error fetching users:', error);
            res.status(500).json({ 
                success: false,
                message: 'Error fetching users',
                error: error.message 
            });
        }
    }

    // Get user activity for a specific user
    static async getUserActivity(req, res) {
        try {
            const { userId } = req.params;
            const { email } = req.query;

            if (!userId && !email) {
                return res.status(400).json({ 
                    success: false,
                    message: 'User ID or email is required' 
                });
            }

            let query, params;
            if (userId) {
                query = `
                    SELECT * FROM user_activity_log 
                    WHERE user_id = ? 
                    ORDER BY created_at DESC
                    LIMIT 100
                `;
                params = [userId];
            } else {
                query = `
                    SELECT * FROM user_activity_log 
                    WHERE email = ? 
                    ORDER BY created_at DESC
                    LIMIT 100
                `;
                params = [email];
            }

            const [activities] = await pool.execute(query, params);

            // Get user info
            let userInfo = null;
            if (userId) {
                const [user] = await pool.execute(
                    'SELECT id, username, email FROM register WHERE id = ?',
                    [userId]
                );
                userInfo = user[0];
            } else if (email) {
                const [user] = await pool.execute(
                    'SELECT id, username, email FROM register WHERE email = ?',
                    [email]
                );
                userInfo = user[0];
            }

            res.json({
                success: true,
                user: userInfo,
                activities: activities,
                total: activities.length
            });
        } catch (error) {
            console.error('Error fetching user activity:', error);
            res.status(500).json({ 
                success: false,
                message: 'Error fetching user activity',
                error: error.message 
            });
        }
    }

    // Get all bookings across all users
    static async getAllBookings(req, res) {
        try {
            const [bookings] = await pool.execute(`
                SELECT 
                    ub.id,
                    ub.bookID,
                    ub.email,
                    ub.journeyDate,
                    ub.cancellation_status,
                    ub.created_at as bookingDate,
                    bf.trainNumber,
                    bf.seatsBooked,
                    bf.coach,
                    bf.fare,
                    t.train_name,
                    t.source as origin,
                    t.destination
                FROM userBooking ub
                LEFT JOIN bookingFare bf ON ub.bookID = bf.bookID
                LEFT JOIN trains t ON bf.trainNumber = t.train_number
                ORDER BY ub.created_at DESC
                LIMIT 500
            `);

            res.json({
                success: true,
                bookings: bookings,
                total: bookings.length
            });
        } catch (error) {
            console.error('Error fetching bookings:', error);
            res.status(500).json({ 
                success: false,
                message: 'Error fetching bookings',
                error: error.message 
            });
        }
    }

    // Get all train data
    static async getAllTrains(req, res) {
        try {
            const [trains] = await pool.execute(`
                SELECT 
                    id,
                    train_number,
                    train_name,
                    source as origin,
                    destination,
                    departure_time,
                    arrival_time,
                    first_ac,
                    second_ac,
                    third_ac,
                    sleeper,
                    general,
                    fare_1ac,
                    fare_2ac,
                    fare_3ac,
                    fare_sl,
                    fare_general,
                    created_at,
                    updated_at
                FROM trains
                ORDER BY train_number
            `);

            res.json({
                success: true,
                trains: trains,
                total: trains.length
            });
        } catch (error) {
            console.error('Error fetching trains:', error);
            res.status(500).json({ 
                success: false,
                message: 'Error fetching trains',
                error: error.message 
            });
        }
    }

    // Get dashboard statistics
    static async getDashboardStats(req, res) {
        try {
            console.log('Fetching dashboard statistics...');

            // Total users
            const [userCount] = await pool.execute('SELECT COUNT(*) as count FROM register');
            const totalUsers = userCount[0]?.count || 0;
            console.log('Total users:', totalUsers);

            // Total bookings
            const [bookingCount] = await pool.execute('SELECT COUNT(*) as count FROM userBooking');
            const totalBookings = bookingCount[0]?.count || 0;
            console.log('Total bookings:', totalBookings);

            // Active bookings (not cancelled and future dates)
            const [activeBookingCount] = await pool.execute(`
                SELECT COUNT(*) as count 
                FROM userBooking 
                WHERE (cancellation_status != 'CANCELLED' OR cancellation_status IS NULL)
                AND DATE(journeyDate) >= DATE('now')
            `);
            const activeBookings = activeBookingCount[0]?.count || 0;
            console.log('Active bookings:', activeBookings);

            // Total trains
            const [trainCount] = await pool.execute('SELECT COUNT(*) as count FROM trains');
            const totalTrains = trainCount[0]?.count || 0;
            console.log('Total trains:', totalTrains);

            // Total revenue (sum of all booking fares)
            const [revenueData] = await pool.execute('SELECT SUM(fare) as total FROM bookingFare');
            const totalRevenue = parseFloat(revenueData[0]?.total || 0);
            console.log('Total revenue:', totalRevenue);

            // Recent registrations (last 7 days)
            const [recentUsers] = await pool.execute(`
                SELECT COUNT(*) as count 
                FROM register 
                WHERE DATETIME(created_at) >= DATETIME('now', '-7 days')
            `);
            const recentRegistrations = recentUsers[0]?.count || 0;
            console.log('Recent registrations (7 days):', recentRegistrations);

            // Recent bookings (last 24 hours)
            const [recentBookings] = await pool.execute(`
                SELECT COUNT(*) as count 
                FROM userBooking 
                WHERE DATETIME(created_at) >= DATETIME('now', '-1 day')
            `);
            const recentBookings24h = recentBookings[0]?.count || 0;
            console.log('Recent bookings (24h):', recentBookings24h);

            // Additional statistics for better insights
            const [cancelledBookings] = await pool.execute(`
                SELECT COUNT(*) as count 
                FROM userBooking 
                WHERE cancellation_status = 'CANCELLED'
            `);
            const totalCancelledBookings = cancelledBookings[0]?.count || 0;

            const [completedBookings] = await pool.execute(`
                SELECT COUNT(*) as count 
                FROM userBooking 
                WHERE DATE(journeyDate) < DATE('now') AND (cancellation_status != 'CANCELLED' OR cancellation_status IS NULL)
            `);
            const totalCompletedBookings = completedBookings[0]?.count || 0;

            // Average booking value
            const [avgBookingValue] = await pool.execute('SELECT AVG(fare) as average FROM bookingFare');
            const averageBookingValue = parseFloat(avgBookingValue[0]?.average || 0);

            const stats = {
                totalUsers,
                totalBookings,
                activeBookings,
                totalTrains,
                totalRevenue,
                recentRegistrations,
                recentBookings24h,
                totalCancelledBookings,
                totalCompletedBookings,
                averageBookingValue
            };

            console.log('Final stats:', stats);

            res.json({
                success: true,
                stats: stats
            });
        } catch (error) {
            console.error('Error fetching dashboard stats:', error);
            res.status(500).json({ 
                success: false,
                message: 'Error fetching dashboard statistics',
                error: error.message 
            });
        }
    }

    // Get active bookings details
    static async getActiveBookings(req, res) {
        try {
            console.log('Fetching active bookings...');
            
            const [activeBookings] = await pool.execute(`
                SELECT 
                    ub.bookID,
                    ub.email,
                    ub.journeyDate,
                    ub.created_at,
                    ub.cancellation_status,
                    bf.trainNumber,
                    bf.seatsBooked,
                    bf.fare,
                    bf.coach,
                    t.train_name,
                    t.source,
                    t.destination,
                    t.departure_time,
                    t.arrival_time
                FROM userBooking ub
                LEFT JOIN bookingFare bf ON ub.bookID = bf.bookID
                LEFT JOIN trains t ON bf.trainNumber = t.train_number
                WHERE (ub.cancellation_status IS NULL OR ub.cancellation_status != 'CANCELLED')
                AND DATE(ub.journeyDate) >= DATE('now')
                ORDER BY ub.journeyDate ASC, ub.created_at DESC
            `);

            console.log('Active bookings found:', activeBookings.length);

            const [stats] = await pool.execute(`
                SELECT 
                    COUNT(*) as total,
                    COALESCE(SUM(bf.fare), 0) as totalRevenue
                FROM userBooking ub
                LEFT JOIN bookingFare bf ON ub.bookID = bf.bookID
                WHERE (ub.cancellation_status IS NULL OR ub.cancellation_status != 'CANCELLED')
                AND DATE(ub.journeyDate) >= DATE('now')
            `);

            console.log('Active bookings stats:', stats[0]);

            res.json({
                success: true,
                bookings: activeBookings || [],
                stats: stats[0] || { total: 0, totalRevenue: 0 }
            });
        } catch (error) {
            console.error('Error fetching active bookings:', error);
            res.status(500).json({ 
                success: false,
                message: 'Error fetching active bookings',
                error: error.message 
            });
        }
    }

    // Get recent registrations
    static async getRecentRegistrations(req, res) {
        try {
            console.log('Fetching recent registrations...');
            
            const [recentUsers] = await pool.execute(`
                SELECT 
                    id,
                    username,
                    email,
                    created_at
                FROM register
                WHERE DATETIME(created_at) >= DATETIME('now', '-7 days')
                ORDER BY created_at DESC
            `);

            console.log('Recent users found:', recentUsers.length);

            const [stats] = await pool.execute(`
                SELECT 
                    (SELECT COUNT(*) FROM register) as total,
                    (SELECT COUNT(*) FROM register WHERE DATETIME(created_at) >= DATETIME('now', '-7 days')) as last7Days,
                    (SELECT COUNT(*) FROM register WHERE DATETIME(created_at) >= DATETIME('now', '-1 day')) as last24Hours
            `);

            console.log('Registration stats:', stats[0]);

            res.json({
                success: true,
                users: recentUsers || [],
                stats: stats[0] || { total: 0, last7Days: 0, last24Hours: 0 }
            });
        } catch (error) {
            console.error('Error fetching recent registrations:', error);
            res.status(500).json({ 
                success: false,
                message: 'Error fetching recent registrations',
                error: error.message 
            });
        }
    }

    // Get recent bookings
    static async getRecentBookings(req, res) {
        try {
            console.log('Fetching recent bookings...');
            
            const [recentBookings] = await pool.execute(`
                SELECT 
                    ub.bookID,
                    ub.email,
                    ub.journeyDate,
                    ub.created_at,
                    ub.cancellation_status,
                    bf.trainNumber,
                    bf.seatsBooked,
                    bf.fare,
                    bf.coach,
                    t.train_name,
                    t.source,
                    t.destination
                FROM userBooking ub
                LEFT JOIN bookingFare bf ON ub.bookID = bf.bookID
                LEFT JOIN trains t ON bf.trainNumber = t.train_number
                WHERE DATETIME(ub.created_at) >= DATETIME('now', '-1 day')
                ORDER BY ub.created_at DESC
            `);

            console.log('Recent bookings found:', recentBookings.length);

            const [stats] = await pool.execute(`
                SELECT 
                    COUNT(*) as last24Hours,
                    COALESCE(SUM(bf.fare), 0) as totalRevenue
                FROM userBooking ub
                LEFT JOIN bookingFare bf ON ub.bookID = bf.bookID
                WHERE DATETIME(ub.created_at) >= DATETIME('now', '-1 day')
            `);

            console.log('Recent bookings stats:', stats[0]);

            res.json({
                success: true,
                bookings: recentBookings || [],
                stats: stats[0] || { last24Hours: 0, totalRevenue: 0 }
            });
        } catch (error) {
            console.error('Error fetching recent bookings:', error);
            res.status(500).json({ 
                success: false,
                message: 'Error fetching recent bookings',
                error: error.message 
            });
        }
    }

    // Get revenue details
    static async getRevenueDetails(req, res) {
        try {
            console.log('Fetching revenue details...');
            
            const [revenueBookings] = await pool.execute(`
                SELECT 
                    ub.bookID,
                    ub.email,
                    ub.journeyDate,
                    ub.created_at,
                    ub.cancellation_status,
                    bf.trainNumber,
                    bf.seatsBooked,
                    bf.fare,
                    t.train_name
                FROM userBooking ub
                LEFT JOIN bookingFare bf ON ub.bookID = bf.bookID
                LEFT JOIN trains t ON bf.trainNumber = t.train_number
                WHERE bf.fare IS NOT NULL AND bf.fare > 0
                ORDER BY bf.fare DESC, ub.created_at DESC
            `);

            console.log('Revenue bookings found:', revenueBookings.length);

            const [stats] = await pool.execute(`
                SELECT 
                    COALESCE(SUM(bf.fare), 0) as totalRevenue,
                    COUNT(*) as totalBookings,
                    COALESCE(AVG(bf.fare), 0) as averageFare,
                    (SELECT COALESCE(SUM(bf2.fare), 0) FROM userBooking ub2 
                     LEFT JOIN bookingFare bf2 ON ub2.bookID = bf2.bookID 
                     WHERE DATETIME(ub2.created_at) >= DATETIME('now', 'start of month')) as monthlyRevenue,
                    (SELECT COALESCE(SUM(bf3.fare), 0) FROM userBooking ub3 
                     LEFT JOIN bookingFare bf3 ON ub3.bookID = bf3.bookID 
                     WHERE DATETIME(ub3.created_at) >= DATETIME('now', '-7 days')) as weeklyRevenue,
                    (SELECT COALESCE(SUM(bf4.fare), 0) FROM userBooking ub4 
                     LEFT JOIN bookingFare bf4 ON ub4.bookID = bf4.bookID 
                     WHERE DATETIME(ub4.created_at) >= DATETIME('now', '-1 day')) as dailyRevenue
                FROM userBooking ub
                LEFT JOIN bookingFare bf ON ub.bookID = bf.bookID
                WHERE bf.fare IS NOT NULL AND bf.fare > 0
            `);

            console.log('Revenue stats:', stats[0]);

            res.json({
                success: true,
                bookings: revenueBookings || [],
                stats: stats[0] || { 
                    totalRevenue: 0, 
                    totalBookings: 0, 
                    averageFare: 0,
                    monthlyRevenue: 0,
                    weeklyRevenue: 0,
                    dailyRevenue: 0
                }
            });
        } catch (error) {
            console.error('Error fetching revenue details:', error);
            res.status(500).json({ 
                success: false,
                message: 'Error fetching revenue details',
                error: error.message 
            });
        }
    }

    // Get cancelled bookings
    static async getCancelledBookings(req, res) {
        try {
            console.log('Fetching cancelled bookings...');
            
            const [cancelledBookings] = await pool.execute(`
                SELECT 
                    ub.bookID,
                    ub.email,
                    ub.journeyDate,
                    ub.created_at,
                    ub.cancellation_status,
                    ub.cancellation_date,
                    ub.cancellation_reason,
                    ub.refund_amount,
                    ub.refund_status,
                    ub.refund_transaction_id,
                    bf.trainNumber,
                    bf.seatsBooked,
                    bf.fare,
                    bf.coach,
                    t.train_name,
                    t.source,
                    t.destination
                FROM userBooking ub
                LEFT JOIN bookingFare bf ON ub.bookID = bf.bookID
                LEFT JOIN trains t ON bf.trainNumber = t.train_number
                WHERE ub.cancellation_status = 'CANCELLED'
                ORDER BY ub.cancellation_date DESC, ub.created_at DESC
            `);

            console.log('Cancelled bookings found:', cancelledBookings.length);

            const [stats] = await pool.execute(`
                SELECT 
                    COUNT(*) as total,
                    COALESCE(SUM(ub.refund_amount), 0) as totalRefunded,
                    (SELECT COUNT(*) FROM userBooking WHERE cancellation_status = 'CANCELLED' 
                     AND DATETIME(cancellation_date) >= DATETIME('now', '-7 days')) as recentCancellations,
                    (SELECT 
                        CASE 
                            WHEN COUNT(*) > 0 THEN 
                                (COUNT(CASE WHEN cancellation_status = 'CANCELLED' THEN 1 END) * 100.0 / COUNT(*))
                            ELSE 0 
                        END
                     FROM userBooking) as cancellationRate
                FROM userBooking ub
                WHERE ub.cancellation_status = 'CANCELLED'
            `);

            console.log('Cancellation stats:', stats[0]);

            res.json({
                success: true,
                bookings: cancelledBookings || [],
                stats: stats[0] || { 
                    total: 0, 
                    totalRefunded: 0, 
                    cancellationRate: 0,
                    recentCancellations: 0
                }
            });
        } catch (error) {
            console.error('Error fetching cancelled bookings:', error);
            res.status(500).json({ 
                success: false,
                message: 'Error fetching cancelled bookings',
                error: error.message 
            });
        }
    }

    // Admin delete booking (permanent deletion)
    static async deleteBooking(req, res) {
        try {
            const { bookingId } = req.params;
            
            console.log('Admin delete booking request:', { bookingId });

            if (!bookingId) {
                console.log('Error: No booking ID provided');
                return res.status(400).json({
                    success: false,
                    message: 'Booking ID is required'
                });
            }

            // Check if booking exists
            console.log('Checking if booking exists:', bookingId);
            const [existingBooking] = await pool.execute(
                'SELECT * FROM userBooking WHERE bookID = ?',
                [bookingId]
            );

            console.log('Existing booking query result:', existingBooking);

            if (existingBooking.length === 0) {
                console.log('Error: Booking not found:', bookingId);
                return res.status(404).json({
                    success: false,
                    message: 'Booking not found'
                });
            }

            const booking = existingBooking[0];
            console.log('Found booking to delete:', booking);

            // Delete all related records
            try {
                console.log('Starting deletion process for booking:', bookingId);
                
                // 1. Delete passenger details
                console.log('Deleting passenger details...');
                const [passengerResult] = await pool.execute('DELETE FROM passengerDetails WHERE bookID = ?', [bookingId]);
                console.log('Passenger details deletion result:', passengerResult);
                
                // 2. Delete booking fare
                console.log('Deleting booking fare...');
                const [fareResult] = await pool.execute('DELETE FROM bookingFare WHERE bookID = ?', [bookingId]);
                console.log('Booking fare deletion result:', fareResult);
                
                // 3. Delete payment records if any
                try {
                    console.log('Deleting payment records...');
                    const [paymentResult] = await pool.execute('DELETE FROM payments WHERE bookID = ?', [bookingId]);
                    console.log('Payment records deletion result:', paymentResult);
                } catch (paymentError) {
                    console.log('No payment records to delete or table does not exist:', paymentError.message);
                }
                
                // 4. Delete cancellation log if any
                try {
                    console.log('Deleting cancellation log...');
                    const [cancellationResult] = await pool.execute('DELETE FROM cancellation_log WHERE bookID = ?', [bookingId]);
                    console.log('Cancellation log deletion result:', cancellationResult);
                } catch (cancellationError) {
                    console.log('No cancellation log to delete or table does not exist:', cancellationError.message);
                }

                // 5. Delete refund log if any
                try {
                    console.log('Deleting refund log...');
                    const [refundLogResult] = await pool.execute('DELETE FROM refund_log WHERE bookID = ?', [bookingId]);
                    console.log('Refund log deletion result:', refundLogResult);
                } catch (refundError) {
                    console.log('No refund log to delete or table does not exist:', refundError.message);
                }
                
                // 6. Finally delete the main booking record
                console.log('Deleting main booking record...');
                const [bookingResult] = await pool.execute('DELETE FROM userBooking WHERE bookID = ?', [bookingId]);
                console.log('Main booking deletion result:', bookingResult);

                if (bookingResult.affectedRows === 0) {
                    console.log('Error: No booking record was deleted');
                    throw new Error('No booking record was deleted - booking may not exist');
                }

                console.log('Admin successfully deleted booking:', bookingId);

                res.json({
                    success: true,
                    message: 'Booking deleted successfully',
                    deletedBooking: {
                        bookID: bookingId,
                        email: booking.email,
                        journeyDate: booking.journeyDate
                    }
                });

            } catch (deleteError) {
                console.error('Error during booking deletion:', deleteError);
                throw deleteError;
            }

        } catch (error) {
            console.error('Admin delete booking error:', error);
            res.status(500).json({
                success: false,
                message: 'Error deleting booking',
                error: error.message
            });
        }
    }

    // Get refund statistics and management
    static async getRefundStats(req, res) {
        try {
            console.log('Fetching refund statistics...');
            
            const RefundProcessor = require('../services/refundProcessor');
            const stats = await RefundProcessor.getRefundStats();

            // Get detailed refund breakdown
            const [refundBreakdown] = await pool.execute(`
                SELECT 
                    refund_status,
                    COUNT(*) as count,
                    SUM(refund_amount) as totalAmount
                FROM userBooking 
                WHERE cancellation_status = 'CANCELLED' AND refund_amount > 0
                GROUP BY refund_status
            `);

            // Get recent refund activity
            const [recentRefunds] = await pool.execute(`
                SELECT 
                    rl.*,
                    ub.journeyDate,
                    bf.trainNumber,
                    t.train_name
                FROM refund_log rl
                LEFT JOIN userBooking ub ON rl.bookID = ub.bookID
                LEFT JOIN bookingFare bf ON rl.bookID = bf.bookID
                LEFT JOIN trains t ON bf.trainNumber = t.train_number
                ORDER BY rl.processed_date DESC
                LIMIT 10
            `);

            res.json({
                success: true,
                stats: stats,
                breakdown: refundBreakdown || [],
                recentActivity: recentRefunds || []
            });
        } catch (error) {
            console.error('Error fetching refund stats:', error);
            res.status(500).json({ 
                success: false,
                message: 'Error fetching refund statistics',
                error: error.message 
            });
        }
    }

    // Process refund manually
    static async processRefundManually(req, res) {
        try {
            const { bookingId } = req.params;
            const adminEmail = req.admin?.email || 'admin';
            
            console.log('Manual refund processing request:', { bookingId, adminEmail });

            const RefundProcessor = require('../services/refundProcessor');
            const result = await RefundProcessor.processRefundManually(bookingId, adminEmail);

            res.json({
                success: true,
                message: result.message,
                data: {
                    bookingId: bookingId,
                    refundAmount: result.refundAmount,
                    transactionId: result.transactionId
                }
            });
        } catch (error) {
            console.error('Error processing manual refund:', error);
            res.status(500).json({
                success: false,
                message: error.message || 'Error processing refund',
                error: error.message
            });
        }
    }
}

module.exports = AdminController;

