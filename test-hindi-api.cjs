const axios = require('axios');

async function testHindiAPI() {
    try {
        console.log('Testing Hindi API response...');
        const response = await axios.get('http://localhost:5000/api/ai/location-guidance?trainNumber=12307&language=hi-IN');
        
        console.log('Response received:');
        console.log('Success:', response.data.success);
        console.log('Train:', response.data.train);
        console.log('AI Guidance:');
        console.log('  Primary Message:', response.data.aiGuidance.primaryMessage);
        console.log('  Time Context Period:', response.data.aiGuidance.timeContext.period);
        console.log('  Time Context Message:', response.data.aiGuidance.timeContext.message);
        console.log('  Time Context Tips:', response.data.aiGuidance.timeContext.tips);
        console.log('  Recommendations:', response.data.aiGuidance.recommendations.length);
        console.log('  Next Actions:', response.data.aiGuidance.nextActions.length);
        
        // Check for Hindi content
        const hasHindi = response.data.aiGuidance.primaryMessage.includes('है') ||
                        response.data.aiGuidance.timeContext.period.includes('सुबह') ||
                        response.data.aiGuidance.timeContext.message.includes('है');
        
        console.log('Hindi Content Found:', hasHindi);
        
    } catch (error) {
        console.error('Error:', error.message);
    }
}

testHindiAPI();