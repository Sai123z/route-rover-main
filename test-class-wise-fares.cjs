const axios = require('axios');

async function testClassWiseFares() {
    console.log('🧪 Testing Class-wise Fare System...\n');
    
    try {
        // Test 1: Search trains by number to get class-wise information
        console.log('📋 Test 1: Searching train by number (12301)...');
        const searchResponse = await axios.get('http://localhost:5000/api/trains', {
            params: {
                searchOption: 'SEARCH by number',
                number: '12301'
            }
        });
        
        if (searchResponse.data.success && searchResponse.data.data.length > 0) {
            const train = searchResponse.data.data[0];
            console.log('✅ Train found:', train.name);
            console.log('📊 Class-wise Information:');
            
            if (train.classes) {
                Object.entries(train.classes).forEach(([classCode, classInfo]) => {
                    console.log(`   ${classCode} (${classInfo.name}): ₹${classInfo.fare} - ${classInfo.available} seats`);
                });
            } else {
                console.log('❌ No class-wise information found');
            }
        } else {
            console.log('❌ Train not found');
        }
        
        console.log('\n' + '='.repeat(60) + '\n');
        
        // Test 2: Search trains by station to get multiple trains with class info
        console.log('📋 Test 2: Searching trains by station (Delhi to Mumbai)...');
        const stationSearchResponse = await axios.get('http://localhost:5000/api/trains', {
            params: {
                searchOption: 'SEARCH by station',
                from: 'Delhi',
                to: 'Mumbai'
            }
        });
        
        if (stationSearchResponse.data.success && stationSearchResponse.data.data.length > 0) {
            console.log(`✅ Found ${stationSearchResponse.data.data.length} trains:`);
            
            stationSearchResponse.data.data.forEach((train, index) => {
                console.log(`\n${index + 1}. ${train.name} (${train.number})`);
                console.log(`   Route: ${train.source} → ${train.destination}`);
                console.log(`   Departure: ${train.departure} | Arrival: ${train.arrival}`);
                
                if (train.classes) {
                    console.log('   Classes:');
                    Object.entries(train.classes).forEach(([classCode, classInfo]) => {
                        console.log(`     ${classCode}: ₹${classInfo.fare} (${classInfo.available} seats)`);
                    });
                } else {
                    console.log('   ❌ No class information');
                }
            });
        } else {
            console.log('❌ No trains found');
        }
        
        console.log('\n' + '='.repeat(60) + '\n');
        
        // Test 3: Get all trains to verify class-wise data
        console.log('📋 Test 3: Getting all trains with class-wise fares...');
        const allTrainsResponse = await axios.get('http://localhost:5000/api/trains/all');
        
        if (allTrainsResponse.data.success && allTrainsResponse.data.data.length > 0) {
            console.log(`✅ Retrieved ${allTrainsResponse.data.data.length} trains with class-wise fares:`);
            
            // Show first 3 trains as sample
            allTrainsResponse.data.data.slice(0, 3).forEach((train, index) => {
                console.log(`\n${index + 1}. ${train.name} (${train.number})`);
                if (train.classes) {
                    const classEntries = Object.entries(train.classes);
                    console.log(`   Classes: ${classEntries.map(([code, info]) => `${code}:₹${info.fare}`).join(', ')}`);
                } else {
                    console.log('   ❌ No class information');
                }
            });
        } else {
            console.log('❌ No trains retrieved');
        }
        
        console.log('\n🎉 Class-wise fare system testing completed!');
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        if (error.response) {
            console.error('Response status:', error.response.status);
            console.error('Response data:', error.response.data);
        }
    }
}

testClassWiseFares();