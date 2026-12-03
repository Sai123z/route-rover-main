const axios = require('axios');

async function testCurrentBookings() {
    try {
        const response = await axios.get('http://localhost:5000/api/bookings/user-bookings?email=sai%40gmail.com');
        
        console.log(`Total bookings: ${response.data.length}`);
        
        const completedBookings = response.data.filter(booking => {
            if (booking.cancellation_status === 'CANCELLED') return false;
            
            const today = new Date();
            const journey = new Date(booking.journeyDate);
            
            today.setHours(0, 0, 0, 0);
            journey.setHours(0, 0, 0, 0);
            
            return journey < today;
        });
        
        console.log(`Completed bookings available for deletion: ${completedBookings.length}`);
        
        if (completedBookings.length > 0) {
            console.log('\nCompleted bookings:');
            completedBookings.forEach(booking => {
                console.log(`- ${booking.bookID}: ${booking.journeyDate} (${booking.train_name || booking.trainNumber})`);
            });
        }
        
    } catch (error) {
        console.error('Error:', error.message);
    }
}

testCurrentBookings();