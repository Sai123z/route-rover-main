const pool = require('./config/db');

async function checkBookings() {
    try {
        console.log('Checking current bookings in database...');

        const [bookings] = await pool.execute(`
            SELECT 
                ub.bookID,
                ub.email,
                ub.journeyDate,
                ub.cancellation_status,
                bf.trainNumber,
                bf.fare
            FROM userBooking ub
            LEFT JOIN bookingFare bf ON ub.bookID = bf.bookID
            ORDER BY ub.created_at DESC
        `);

        console.log('Found bookings:');
        bookings.forEach((booking, index) => {
            console.log(`${index + 1}. BookID: ${booking.bookID}, Email: ${booking.email}, Status: ${booking.cancellation_status || 'ACTIVE'}`);
        });

        console.log(`\nTotal bookings: ${bookings.length}`);
        
        process.exit(0);
    } catch (error) {
        console.error('Error checking bookings:', error);
        process.exit(1);
    }
}

checkBookings();