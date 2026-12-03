const axios = require('axios');

async function testCompleteBookingFlow() {
    console.log('🧪 Testing Complete Booking Flow with Class-wise Fares...\n');
    
    try {
        // Test data
        const testEmail = 'test@example.com';
        const trainNumber = '12301';
        const selectedClass = '2A';
        const journeyDate = '2025-01-15';
        const passengers = [
            { name: 'John Doe', age: 30, gender: 'male', coach: selectedClass },
            { name: 'Jane Doe', age: 28, gender: 'female', coach: selectedClass }
        ];
        
        console.log('📋 Test Configuration:');
        console.log(`   Email: ${testEmail}`);
        console.log(`   Train: ${trainNumber}`);
        console.log(`   Class: ${selectedClass}`);
        console.log(`   Date: ${journeyDate}`);
        console.log(`   Passengers: ${passengers.length}`);
        console.log('');
        
        // Step 1: Get train information with class-wise fares
        console.log('🚂 Step 1: Fetching train information...');
        const trainResponse = await axios.get('http://localhost:5000/api/trains', {
            params: {
                searchOption: 'SEARCH by number',
                number: trainNumber
            }
        });
        
        if (!trainResponse.data.success || trainResponse.data.data.length === 0) {
            throw new Error('Train not found');
        }
        
        const train = trainResponse.data.data[0];
        console.log(`✅ Train found: ${train.name}`);
        
        if (!train.classes || !train.classes[selectedClass]) {
            throw new Error(`Class ${selectedClass} not available`);
        }
        
        const classInfo = train.classes[selectedClass];
        const farePerPassenger = classInfo.fare;
        const totalFare = farePerPassenger * passengers.length;
        
        console.log(`✅ Class ${selectedClass} (${classInfo.name}): ₹${farePerPassenger} per passenger`);
        console.log(`✅ Total calculated fare: ₹${totalFare} for ${passengers.length} passengers`);
        console.log('');
        
        // Step 2: Create booking
        console.log('🎫 Step 2: Creating booking...');
        const timestamp = new Date().getTime();
        const random = Math.floor(Math.random() * 1000);
        const bookID = `TEST-${timestamp}-${random}`;
        
        console.log(`📝 Generated booking ID: ${bookID}`);
        
        // Step 2a: Store passenger details
        console.log('👥 Step 2a: Storing passenger details...');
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
            throw new Error('Failed to store passenger details: ' + passengerResponse.data.message);
        }
        console.log('✅ Passenger details stored successfully');
        
        // Step 2b: Store booking details with calculated fare
        console.log('💰 Step 2b: Storing booking details with fare...');
        const bookingResponse = await axios.post(
            'http://localhost:5000/api/bookings/store-booking-details',
            {
                email: testEmail,
                bookID: bookID,
                trainNumber: trainNumber,
                seatsBooked: passengers.length,
                coach: selectedClass,
                fare: totalFare
            }
        );
        
        if (!bookingResponse.data.success) {
            throw new Error('Failed to store booking details: ' + bookingResponse.data.message);
        }
        console.log('✅ Booking details stored successfully');
        
        // Step 2c: Store user booking
        console.log('📅 Step 2c: Storing user booking...');
        const userBookingResponse = await axios.post(
            'http://localhost:5000/api/bookings/store-user-booking',
            {
                email: testEmail,
                bookID: bookID,
                journeyDate: journeyDate
            }
        );
        
        if (!userBookingResponse.data.success) {
            throw new Error('Failed to store user booking: ' + userBookingResponse.data.message);
        }
        console.log('✅ User booking stored successfully');
        console.log('');
        
        // Step 3: Verify booking by fetching details
        console.log('🔍 Step 3: Verifying booking details...');
        
        // Fetch passenger details
        const fetchedPassengers = await axios.get(
            `http://localhost:5000/api/bookings/fetch-passenger-details?bookID=${bookID}`
        );
        
        // Fetch booking fare
        const fetchedBookingFare = await axios.get(
            `http://localhost:5000/api/bookings/fetch-booking-fare?bookID=${bookID}`
        );
        
        // Fetch user booking
        const fetchedUserBooking = await axios.get(
            `http://localhost:5000/api/bookings/fetch-user-booking?bookID=${bookID}`
        );
        
        console.log('✅ Booking verification results:');
        console.log(`   Passengers: ${fetchedPassengers.data.length} stored`);
        console.log(`   Booking fare: ₹${fetchedBookingFare.data.fare}`);
        console.log(`   Coach: ${fetchedBookingFare.data.coach}`);
        console.log(`   Journey date: ${fetchedUserBooking.data.journeyDate}`);
        console.log('');
        
        // Step 4: Validate fare calculation
        console.log('💯 Step 4: Validating fare calculation...');
        const storedFare = parseFloat(fetchedBookingFare.data.fare);
        const expectedFare = farePerPassenger * passengers.length;
        
        if (Math.abs(storedFare - expectedFare) < 0.01) {
            console.log('✅ Fare calculation is correct!');
            console.log(`   Expected: ₹${expectedFare}`);
            console.log(`   Stored: ₹${storedFare}`);
        } else {
            console.log('❌ Fare calculation mismatch!');
            console.log(`   Expected: ₹${expectedFare}`);
            console.log(`   Stored: ₹${storedFare}`);
        }
        
        console.log('\n🎉 Complete booking flow test completed successfully!');
        console.log(`📋 Summary:`);
        console.log(`   Booking ID: ${bookID}`);
        console.log(`   Train: ${train.name} (${trainNumber})`);
        console.log(`   Class: ${selectedClass} - ${classInfo.name}`);
        console.log(`   Passengers: ${passengers.length}`);
        console.log(`   Total Fare: ₹${storedFare}`);
        console.log(`   Status: CONFIRMED`);
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        if (error.response) {
            console.error('Response status:', error.response.status);
            console.error('Response data:', error.response.data);
        }
    }
}

testCompleteBookingFlow();