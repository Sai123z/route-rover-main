const pool = require('./config/db');

async function createTestBookingsForCancellation() {
    try {
        console.log('Creating test bookings for cancellation policy testing...');

        const now = new Date();
        
        // Test booking data with different time scenarios
        const testBookings = [
            // Booking 1: Can be cancelled (3 days from now)
            {
                bookID: 'TEST001',
                email: 'testuser1@example.com',
                journeyDate: new Date(now.getTime() + (3 * 24 * 60 * 60 * 1000)).toISOString().split('T')[0], // 3 days from now
                trainNumber: '12301',
                seatsBooked: 1,
                coach: '2A',
                fare: 2200.00,
                from_station: 'Delhi',
                to_station: 'Mumbai'
            },
            // Booking 2: Can be cancelled (2 days from now)
            {
                bookID: 'TEST002',
                email: 'testuser1@example.com',
                journeyDate: new Date(now.getTime() + (2 * 24 * 60 * 60 * 1000)).toISOString().split('T')[0], // 2 days from now
                trainNumber: '12309',
                seatsBooked: 2,
                coach: '3A',
                fare: 1750.00,
                from_station: 'Delhi',
                to_station: 'Bangalore'
            },
            // Booking 3: Cannot be cancelled (20 hours from now - within 24 hours)
            {
                bookID: 'TEST003',
                email: 'testuser1@example.com',
                journeyDate: new Date(now.getTime() + (20 * 60 * 60 * 1000)).toISOString().split('T')[0], // 20 hours from now
                trainNumber: '12127',
                seatsBooked: 1,
                coach: 'SL',
                fare: 450.00,
                from_station: 'Mumbai',
                to_station: 'Pune'
            },
            // Booking 4: Cannot be cancelled (12 hours from now - within 24 hours)
            {
                bookID: 'TEST004',
                email: 'testuser1@example.com',
                journeyDate: new Date(now.getTime() + (12 * 60 * 60 * 1000)).toISOString().split('T')[0], // 12 hours from now
                trainNumber: '12603',
                seatsBooked: 1,
                coach: '2A',
                fare: 2000.00,
                from_station: 'Chennai',
                to_station: 'Hyderabad'
            },
            // Booking 5: Can be cancelled (exactly 25 hours from now - just over 24 hours)
            {
                bookID: 'TEST005',
                email: 'testuser1@example.com',
                journeyDate: new Date(now.getTime() + (25 * 60 * 60 * 1000)).toISOString().split('T')[0], // 25 hours from now
                trainNumber: '12785',
                seatsBooked: 1,
                coach: 'GN',
                fare: 150.00,
                from_station: 'Chennai',
                to_station: 'Tirupati'
            }
        ];

        // Insert test user first
        const testUser = { 
            email: 'testuser1@example.com', 
            username: 'testuser1', 
            password_hash: '$2a$10$testuser1hash' 
        };

        try {
            await pool.execute(
                'INSERT OR IGNORE INTO register (email, username, password_hash) VALUES (?, ?, ?)',
                [testUser.email, testUser.username, testUser.password_hash]
            );
            console.log('Test user created/verified');
        } catch (err) {
            console.log('Test user may already exist');
        }

        // Insert test bookings
        for (const booking of testBookings) {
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

                // Calculate hours from now
                const journeyDate = new Date(booking.journeyDate);
                const hoursFromNow = (journeyDate.getTime() - now.getTime()) / (1000 * 60 * 60);
                const canCancel = hoursFromNow > 24;

                console.log(`Created booking ${booking.bookID}:`);
                console.log(`  Journey: ${booking.journeyDate}`);
                console.log(`  Hours from now: ${hoursFromNow.toFixed(1)}`);
                console.log(`  Can cancel: ${canCancel ? 'YES' : 'NO'}`);
                console.log('');
            } catch (err) {
                console.log(`Booking ${booking.bookID} may already exist:`, err.message);
            }
        }

        console.log('Test bookings created successfully!');
        console.log('\nSummary:');
        console.log('- TEST001: 3 days away (CAN CANCEL)');
        console.log('- TEST002: 2 days away (CAN CANCEL)');
        console.log('- TEST003: 20 hours away (CANNOT CANCEL)');
        console.log('- TEST004: 12 hours away (CANNOT CANCEL)');
        console.log('- TEST005: 25 hours away (CAN CANCEL)');
        console.log('\nLogin with: testuser1@example.com to test the cancellation policy');
        
        process.exit(0);
    } catch (error) {
        console.error('Error creating test bookings:', error);
        process.exit(1);
    }
}

createTestBookingsForCancellation();