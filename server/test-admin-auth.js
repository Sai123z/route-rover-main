const axios = require('axios');

async function testAdminAuth() {
    try {
        console.log('Testing admin authentication...');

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
        console.log('✓ Admin login successful, token:', token.substring(0, 20) + '...');

        // Step 2: Test the test route
        console.log('2. Testing admin test route...');
        const testResponse = await axios.get('http://localhost:5000/api/admin/test', {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        console.log('✓ Test route response:', testResponse.data);

        // Step 3: Test bookings endpoint
        console.log('3. Testing bookings endpoint...');
        const bookingsResponse = await axios.get('http://localhost:5000/api/admin/bookings', {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        console.log('✓ Bookings response:', {
            success: bookingsResponse.data.success,
            count: bookingsResponse.data.bookings?.length || 0
        });

        if (bookingsResponse.data.bookings && bookingsResponse.data.bookings.length > 0) {
            const testBookingId = bookingsResponse.data.bookings[0].bookID;
            console.log('4. Testing DELETE request for booking:', testBookingId);
            
            try {
                const deleteResponse = await axios.delete(`http://localhost:5000/api/admin/bookings/${testBookingId}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });
                console.log('✓ Delete response:', deleteResponse.data);
            } catch (deleteError) {
                console.error('❌ Delete error:', {
                    message: deleteError.message,
                    status: deleteError.response?.status,
                    data: deleteError.response?.data
                });
            }
        }

    } catch (error) {
        console.error('❌ Error testing admin auth:', {
            message: error.message,
            response: error.response?.data,
            status: error.response?.status
        });
    }
}

testAdminAuth();