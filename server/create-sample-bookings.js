const pool = require('./config/db');

async function createSampleBookings() {
    try {
        console.log('Creating sample bookings...');

        // Sample booking data
        const sampleBookings = [
            {
                bookID: 'BK001',
                email: 'user1@example.com',
                journeyDate: '2025-01-15',
                trainNumber: '12301',
                seatsBooked: 2,
                coach: '2A',
                fare: 2200.00,
                from_station: 'Delhi',
                to_station: 'Mumbai'
            },
            {
                bookID: 'BK002',
                email: 'user2@example.com',
                journeyDate: '2025-01-20',
                trainNumber: '12309',
                seatsBooked: 1,
                coach: '3A',
                fare: 1750.00,
                from_station: 'Delhi',
                to_station: 'Bangalore'
            },
            {
                bookID: 'BK003',
                email: 'user3@example.com',
                journeyDate: '2025-01-25',
                trainNumber: '12127',
                seatsBooked: 3,
                coach: 'SL',
                fare: 450.00,
                from_station: 'Mumbai',
                to_station: 'Pune'
            },
            {
                bookID: 'BK004',
                email: 'user4@example.com',
                journeyDate: '2025-02-01',
                trainNumber: '12603',
                seatsBooked: 2,
                coach: '2A',
                fare: 2000.00,
                from_station: 'Chennai',
                to_station: 'Hyderabad'
            },
            {
                bookID: 'BK005',
                email: 'user5@example.com',
                journeyDate: '2025-02-10',
                trainNumber: '12785',
                seatsBooked: 1,
                coach: 'GN',
                fare: 150.00,
                from_station: 'Chennai',
                to_station: 'Tirupati'
            }
        ];

        // Insert sample users first
        const sampleUsers = [
            { email: 'user1@example.com', username: 'user1', password_hash: '$2a$10$example1' },
            { email: 'user2@example.com', username: 'user2', password_hash: '$2a$10$example2' },
            { email: 'user3@example.com', username: 'user3', password_hash: '$2a$10$example3' },
            { email: 'user4@example.com', username: 'user4', password_hash: '$2a$10$example4' },
            { email: 'user5@example.com', username: 'user5', password_hash: '$2a$10$example5' }
        ];

        for (const user of sampleUsers) {
            try {
                await pool.execute(
                    'INSERT OR IGNORE INTO register (email, username, password_hash) VALUES (?, ?, ?)',
                    [user.email, user.username, user.password_hash]
                );
            } catch (err) {
                console.log(`User ${user.email} may already exist`);
            }
        }

        // Insert sample bookings
        for (const booking of sampleBookings) {
            try {
                // Insert into userBooking
                await pool.execute(
                    'INSERT OR IGNORE INTO userBooking (bookID, email, journeyDate, seatsBooked, cancellation_status) VALUES (?, ?, ?, ?, ?)',
                    [booking.bookID, booking.email, booking.journeyDate, booking.seatsBooked, 'ACTIVE']
                );

                // Insert into bookingFare
                await pool.execute(
                    'INSERT OR IGNORE INTO bookingFare (bookID, email, trainNumber, seatsBooked, coach, fare, from_station, to_station) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                    [booking.bookID, booking.email, booking.trainNumber, booking.seatsBooked, booking.coach, booking.fare, booking.from_station, booking.to_station]
                );

                console.log(`Created booking ${booking.bookID}`);
            } catch (err) {
                console.log(`Booking ${booking.bookID} may already exist:`, err.message);
            }
        }

        console.log('Sample bookings created successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Error creating sample bookings:', error);
        process.exit(1);
    }
}

createSampleBookings();