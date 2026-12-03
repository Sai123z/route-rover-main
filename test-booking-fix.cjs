const axios = require('axios');

async function testBookingFix() {
    console.log('🧪 Testing Booking Fix for Coach Type Error...\n');
    
    const testCases = [
        { class: '1A', name: 'First AC' },
        { class: '2A', name: 'Second AC' },
        { class: '3A', name: 'Third AC' },
        { class: 'SL', name: 'Sleeper' },
        { class: 'GEN', name: 'General' }
    ];
    
    for (const testCase of testCases) {
        console.log(`🎫 Testing booking with class: ${testCase.class} (${testCase.name})`);
        
        try {
            // Test data
            const testEmail = 'test@example.com';
            const trainNumber = '12301';
            const selectedClass = testCase.class;
            const journeyDate = '2025-01-25';
            const passengers = [
                { name: 'Test User', age: 30, gender: 'male', coach: selectedClass }
            ];
            
            // Generate booking ID
            const bookID = `TEST-${testCase.class}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
            
            // Step 1: Store passenger details
            console.log('   📝 Storing passenger details...');
            const passengerResponse = await axios.post(
                'http://localhost:5000/api/bookings/store-passenger-details',
                {
                    email: testEmail,
                    trainNumber: trainNumber,
                    bookID: bookID,
                    passengers: JSON.stringify(passengers)
                }
            );
            
            if (!passengerResponse.data.success) {
                throw new Error('Passenger details failed: ' + passengerResponse.data.message);
            }
            console.log('   ✅ Passenger details stored successfully');
            
            // Step 2: Store booking details
            console.log('   💰 Storing booking details...');
            const bookingResponse = await axios.post(
                'http://localhost:5000/api/bookings/store-booking-details',
                {
                    email: testEmail,
                    bookID: bookID,
                    trainNumber: trainNumber,
                    seatsBooked: passengers.length,
                    coach: selectedClass,
                    fare: 1000 // Test fare
                }
            );
            
            if (!bookingResponse.data.success) {
                throw new Error('Booking details failed: ' + bookingResponse.data.message);
            }
            console.log('   ✅ Booking details stored successfully');
            
            // Step 3: Store user booking
            console.log('   📅 Storing user booking...');
            const userBookingResponse = await axios.post(
                'http://localhost:5000/api/bookings/store-user-booking',
                {
                    email: testEmail,
                    bookID: bookID,
                    journeyDate: journeyDate
                }
            );
            
            if (!userBookingResponse.data.success) {
                throw new Error('User booking failed: ' + userBookingResponse.data.message);
            }
            console.log('   ✅ User booking stored successfully');
            
            console.log(`   🎉 SUCCESS: Class ${testCase.class} booking completed!`);
            console.log(`   📋 Booking ID: ${bookID}\n`);
            
        } catch (error) {
            console.error(`   ❌ FAILED for class ${testCase.class}:`, error.message);
            if (error.response) {
                console.error('   Response status:', error.response.status);
                console.error('   Response data:', error.response.data);
            }
            console.log('');
        }
    }
    
    console.log('🏁 Booking fix test completed!');
}

testBookingFix();