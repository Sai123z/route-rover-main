const pool = require('./config/db');

async function createMoreSampleBookings() {
    try {
        console.log('Creating additional sample bookings with various statuses...');

        // Sample booking data with different statuses and dates
        const additionalBookings = [
            // Expired bookings (past dates)
            {
                bookID: 'BK006',
                email: 'user6@example.com',
                journeyDate: '2024-12-15', // Past date - expired
                trainNumber: '12302',
                seatsBooked: 1,
                coach: '1A',
                fare: 3500.00,
                from_station: 'Mumbai',
                to_station: 'Delhi',
                cancellation_status: 'ACTIVE'
            },
            {
                bookID: 'BK007',
                email: 'user7@example.com',
                journeyDate: '2024-11-20', // Past date - expired
                trainNumber: '12310',
                seatsBooked: 2,
                coach: '2A',
                fare: 2650.00,
                from_station: 'Bangalore',
                to_station: 'Delhi',
                cancellation_status: 'ACTIVE'
            },
            // Cancelled bookings
            {
                bookID: 'BK008',
                email: 'user8@example.com',
                journeyDate: '2025-02-15',
                trainNumber: '12951',
                seatsBooked: 1,
                coach: '3A',
                fare: 1520.00,
                from_station: 'Mumbai',
                to_station: 'Delhi',
                cancellation_status: 'CANCELLED'
            },
            {
                bookID: 'BK009',
                email: 'user9@example.com',
                journeyDate: '2025-03-01',
                trainNumber: '12127',
                seatsBooked: 2,
                coach: 'SL',
                fare: 450.00,
                from_station: 'Mumbai',
                to_station: 'Pune',
                cancellation_status: 'CANCELLED'
            },
            // Refunded booking
            {
                bookID: 'BK010',
                email: 'user10@example.com',
                journeyDate: '2025-01-30',
                trainNumber: '12603',
                seatsBooked: 1,
                coach: '2A',
                fare: 2000.00,
                from_station: 'Chennai',
                to_station: 'Hyderabad',
                cancellation_status: 'REFUNDED'
            },
            // More active bookings
            {
                bookID: 'BK011',
                email: 'user11@example.com',
                journeyDate: '2025-02-20',
                trainNumber: '12785',
                seatsBooked: 3,
                coach: 'GN',
                fare: 150.00,
                from_station: 'Chennai',
                to_station: 'Tirupati',
                cancellation_status: 'ACTIVE'
            },
            {
                bookID: 'BK012',
                email: 'user12@example.com',
                journeyDate: '2025-03-10',
                trainNumber: '11029',
                seatsBooked: 1,
                coach: '3A',
                fare: 870.00,
                from_station: 'Mumbai',
                to_station: 'Miraj',
                cancellation_status: 'ACTIVE'
            }
        ];

        // Insert additional sample users first
        const additionalUsers = [
            { email: 'user6@example.com', username: 'user6', password_hash: '$2a$10$example6' },
            { email: 'user7@example.com', username: 'user7', password_hash: '$2a$10$example7' },
            { email: 'user8@example.com', username: 'user8', password_hash: '$2a$10$example8' },
            { email: 'user9@example.com', username: 'user9', password_hash: '$2a$10$example9' },
            { email: 'user10@example.com', username: 'user10', password_hash: '$2a$10$example10' },
            { email: 'user11@example.com', username: 'user11', password_hash: '$2a$10$example11' },
            { email: 'user12@example.com', username: 'user12', password_hash: '$2a$10$example12' }
        ];

        for (const user of additionalUsers) {
            try {
                await pool.execute(
                    'INSERT OR IGNORE INTO register (email, username, password_hash) VALUES (?, ?, ?)',
                    [user.email, user.username, user.password_hash]
                );
            } catch (err) {
                console.log(`User ${user.email} may already exist`);
            }
        }

        // Insert additional sample bookings
        for (const booking of additionalBookings) {
            try {
                // Insert into userBooking
                await pool.execute(
                    'INSERT OR IGNORE INTO userBooking (bookID, email, journeyDate, seatsBooked, cancellation_status, cancellation_date, refund_amount) VALUES (?, ?, ?, ?, ?, ?, ?)',
                    [
                        booking.bookID, 
                        booking.email, 
                        booking.journeyDate, 
                        booking.seatsBooked, 
                        booking.cancellation_status,
                        booking.cancellation_status === 'CANCELLED' ? new Date().toISOString() : null,
                        booking.cancellation_status === 'REFUNDED' ? booking.fare * 0.8 : 0 // 80% refund
                    ]
                );

                // Insert into bookingFare
                await pool.execute(
                    'INSERT OR IGNORE INTO bookingFare (bookID, email, trainNumber, seatsBooked, coach, fare, from_station, to_station) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                    [booking.bookID, booking.email, booking.trainNumber, booking.seatsBooked, booking.coach, booking.fare, booking.from_station, booking.to_station]
                );

                console.log(`Created booking ${booking.bookID} (${booking.cancellation_status})`);
            } catch (err) {
                console.log(`Booking ${booking.bookID} may already exist:`, err.message);
            }
        }

        console.log('Additional sample bookings created successfully!');
        console.log('Summary:');
        console.log('- 2 Expired bookings (past journey dates)');
        console.log('- 2 Cancelled bookings');
        console.log('- 1 Refunded booking');
        console.log('- 2 Active bookings');
        
        process.exit(0);
    } catch (error) {
        console.error('Error creating additional sample bookings:', error);
        process.exit(1);
    }
}

createMoreSampleBookings();