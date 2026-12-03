const pool = require('./config/db');

async function simpleTest() {
    try {
        console.log('=== SIMPLE DATABASE TEST ===');
        
        // Check bookings
        const [bookings] = await pool.execute('SELECT bookID, email FROM userBooking LIMIT 5');
        console.log('Sample bookings:');
        bookings.forEach(booking => {
            console.log(`- BookID: "${booking.bookID}", Email: "${booking.email}"`);
        });
        
        if (bookings.length > 0) {
            const testBookingId = bookings[0].bookID;
            console.log(`\nTesting deletion of booking: "${testBookingId}"`);
            
            // Test if booking exists
            const [existing] = await pool.execute('SELECT * FROM userBooking WHERE bookID = ?', [testBookingId]);
            console.log('Booking exists:', existing.length > 0);
            
            if (existing.length > 0) {
                console.log('Booking details:', existing[0]);
                
                // Try to delete (but don't actually delete, just test the query)
                console.log('Testing delete query...');
                const [result] = await pool.execute('SELECT COUNT(*) as count FROM userBooking WHERE bookID = ?', [testBookingId]);
                console.log('Query result:', result[0]);
            }
        }
        
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

simpleTest();