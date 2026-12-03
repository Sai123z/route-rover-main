const axios = require('axios');

async function testDeleteBooking() {
    try {
        console.log('Testing admin delete booking functionality...');

        // Step 1: Login as admin
        console.log('1. Logging in as admin...');
        const loginResponse = await axios.post('http://localhost:5000/api/admin/login', {
            email: 'admin@routerover.com',
            password: 'admin123'
        });

        if (!loginResponse.data.success) {
            console.error('Admin login failed:', loginResponse.data.message);
            return;
        }

        const token = loginResponse.data.token;
        console.log('✓ Admin login successful');

        // Step 2: Get all bookings to find one to delete
        console.log('2. Fetching all bookings...');
        const bookingsResponse = await axios.get('http://localhost:5000/api/admin/bookings', {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        if (!bookingsResponse.data.success || bookingsResponse.data.bookings.length === 0) {
            console.log('No bookings found to delete');
            return;
        }

        const bookingToDelete = bookingsResponse.data.bookings[0];
        console.log('✓ Found booking to delete:', bookingToDelete.bookID);

        // Step 3: Test delete booking
        console.log('3. Testing delete booking...');
        const deleteResponse = await axios.delete(`http://localhost:5000/api/admin/bookings/${bookingToDelete.bookID}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        console.log('✓ Delete response:', {
            success: deleteResponse.data.success,
            message: deleteResponse.data.message,
            deletedBooking: deleteResponse.data.deletedBooking
        });

        // Step 4: Verify booking was deleted
        console.log('4. Verifying deletion...');
        const verifyResponse = await axios.get('http://localhost:5000/api/admin/bookings', {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        const remainingBookings = verifyResponse.data.bookings.filter(b => b.bookID === bookingToDelete.bookID);
        if (remainingBookings.length === 0) {
            console.log('✅ Booking successfully deleted!');
        } else {
            console.log('❌ Booking still exists after deletion');
        }

        console.log(`Total bookings after deletion: ${verifyResponse.data.bookings.length}`);

    } catch (error) {
        console.error('❌ Error testing delete booking:', {
            message: error.message,
            response: error.response?.data,
            status: error.response?.status
        });
    }
}

testDeleteBooking();