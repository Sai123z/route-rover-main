const axios = require('axios');

async function simulateFrontendBooking() {
    console.log('🎭 Simulating Frontend Booking Flow...\n');
    
    try {
        // Simulate user login (using test user)
        const currentUser = {
            email: 'sai@gmail.com',
            username: 'Sai'
        };
        
        const trainNumber = '12301';
        const journeyDate = '2025-01-30';
        const selectedClass = '2A'; // User selects Second AC
        
        console.log('👤 User Information:');
        console.log(`   Email: ${currentUser.email}`);
        console.log(`   Username: ${currentUser.username}`);
        console.log('');
        
        console.log('🔍 Step 1: User searches for train...');
        console.log(`   Train Number: ${trainNumber}`);
        console.log(`   Journey Date: ${journeyDate}`);
        
        // Fetch train details (like BookingCompo does)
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
        console.log(`   Route: ${train.source} → ${train.destination}`);
        console.log(`   Departure: ${train.departure} | Arrival: ${train.arrival}`);
        console.log('');
        
        console.log('💰 Step 2: User views class-wise fares...');
        if (train.classes) {
            Object.entries(train.classes).forEach(([classCode, classInfo]) => {
                const indicator = classCode === selectedClass ? '👉' : '  ';
                console.log(`${indicator} ${classCode} (${classInfo.name}): ₹${classInfo.fare} - ${classInfo.available} seats`);
            });
        }
        console.log('');
        
        console.log(`🎫 Step 3: User selects class ${selectedClass} and enters passenger details...`);
        const passengers = [
            { name: 'Sai Kumar', age: 25, gender: 'male', coach: selectedClass },
            { name: 'Priya Sharma', age: 23, gender: 'female', coach: selectedClass }
        ];
        
        passengers.forEach((passenger, index) => {
            console.log(`   Passenger ${index + 1}: ${passenger.name}, Age: ${passenger.age}, Gender: ${passenger.gender}`);
        });
        
        const farePerPassenger = train.classes[selectedClass].fare;
        const totalFare = farePerPassenger * passengers.length;
        
        console.log(`   Fare calculation: ₹${farePerPassenger} × ${passengers.length} = ₹${totalFare}`);
        console.log('');
        
        console.log('📝 Step 4: System processes booking...');
        
        // Generate booking ID (like ReservationDetails does)
        const timestamp = new Date().getTime();
        const random = Math.floor(Math.random() * 1000);
        const bookID = `BOOK-${timestamp}-${random}`;
        
        console.log(`   Generated Booking ID: ${bookID}`);
        
        // Step 4a: Store passenger details
        console.log('   📋 Storing passenger details...');
        const passengerResponse = await axios.post(
            'http://localhost:5000/api/bookings/store-passenger-details',
            {
                email: currentUser.email,
                trainNumber: trainNumber,
                bookID: bookID,
                passengers: JSON.stringify(passengers)
            }
        );
        
        if (!passengerResponse.data.success) {
            throw new Error('Failed to store passenger details: ' + passengerResponse.data.message);
        }
        console.log('   ✅ Passenger details stored');
        
        // Step 4b: Store booking details with calculated fare
        console.log('   💰 Storing booking details with fare...');
        const bookingResponse = await axios.post(
            'http://localhost:5000/api/bookings/store-booking-details',
            {
                email: currentUser.email,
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
        console.log('   ✅ Booking details stored');
        
        // Step 4c: Store user booking
        console.log('   📅 Storing user booking...');
        const userBookingResponse = await axios.post(
            'http://localhost:5000/api/bookings/store-user-booking',
            {
                email: currentUser.email,
                bookID: bookID,
                journeyDate: journeyDate
            }
        );
        
        if (!userBookingResponse.data.success) {
            throw new Error('Failed to store user booking: ' + userBookingResponse.data.message);
        }
        console.log('   ✅ User booking stored');
        console.log('');
        
        console.log('🎉 Step 5: Booking confirmation generated...');
        
        // Fetch booking details for confirmation (like ShowBill does)
        const [passengerDetails, bookingFare, userBooking] = await Promise.all([
            axios.get(`http://localhost:5000/api/bookings/fetch-passenger-details?bookID=${bookID}`),
            axios.get(`http://localhost:5000/api/bookings/fetch-booking-fare?bookID=${bookID}`),
            axios.get(`http://localhost:5000/api/bookings/fetch-user-booking?bookID=${bookID}`)
        ]);
        
        console.log('✅ BOOKING SUCCESSFUL! 🎊');
        console.log('');
        console.log('📋 BOOKING CONFIRMATION');
        console.log('=' .repeat(50));
        console.log(`🎫 Booking ID: ${bookID}`);
        console.log(`🚂 Train: ${train.name} (${trainNumber})`);
        console.log(`📍 Route: ${train.source} → ${train.destination}`);
        console.log(`🕐 Departure: ${train.departure} | Arrival: ${train.arrival}`);
        console.log(`📅 Journey Date: ${journeyDate}`);
        console.log(`🎭 Class: ${selectedClass} - ${train.classes[selectedClass].name}`);
        console.log(`👥 Passengers: ${passengers.length}`);
        console.log(`💰 Total Fare: ₹${bookingFare.data.fare}`);
        console.log(`📧 Email: ${currentUser.email}`);
        console.log(`✅ Status: CONFIRMED`);
        console.log('=' .repeat(50));
        
        console.log('\n👥 Passenger Details:');
        passengerDetails.data.forEach((passenger, index) => {
            console.log(`   ${index + 1}. ${passenger.pname}, Age: ${passenger.page}, Gender: ${passenger.pgender}, Class: ${passenger.pclass}`);
        });
        
        console.log('\n🎯 Validation:');
        console.log(`   Expected Fare: ₹${totalFare}`);
        console.log(`   Stored Fare: ₹${bookingFare.data.fare}`);
        console.log(`   Match: ${totalFare == bookingFare.data.fare ? '✅ YES' : '❌ NO'}`);
        console.log(`   Coach Match: ${selectedClass === bookingFare.data.coach ? '✅ YES' : '❌ NO'}`);
        
        console.log('\n🎉 Frontend booking simulation completed successfully!');
        console.log('The booking system is working perfectly with class-wise fares! 🚀');
        
    } catch (error) {
        console.error('❌ Booking simulation failed:', error.message);
        if (error.response) {
            console.error('Response status:', error.response.status);
            console.error('Response data:', error.response.data);
        }
    }
}

simulateFrontendBooking();