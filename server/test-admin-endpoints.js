const axios = require('axios');

async function testAdminEndpoints() {
    try {
        console.log('Testing admin endpoints...');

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

        // Step 2: Test active bookings endpoint
        console.log('2. Testing active bookings endpoint...');
        const activeBookingsResponse = await axios.get('http://localhost:5000/api/admin/active-bookings', {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        console.log('✓ Active bookings response:', {
            success: activeBookingsResponse.data.success,
            bookingsCount: activeBookingsResponse.data.bookings?.length || 0,
            stats: activeBookingsResponse.data.stats
        });

        // Step 3: Test dashboard stats endpoint
        console.log('3. Testing dashboard stats endpoint...');
        const statsResponse = await axios.get('http://localhost:5000/api/admin/stats', {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        console.log('✓ Dashboard stats response:', {
            success: statsResponse.data.success,
            stats: statsResponse.data.stats
        });

        console.log('\n✅ All admin endpoints are working correctly!');
    } catch (error) {
        console.error('❌ Error testing admin endpoints:', {
            message: error.message,
            response: error.response?.data,
            status: error.response?.status
        });
    }
}

testAdminEndpoints();