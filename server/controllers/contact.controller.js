const pool = require('../config/db');

class ContactController {
    // Get dropdown options for queries
    static async getDropdownOptions(req, res) {
        try {
            // Return predefined query options
            const options = [
                'Ticket Booking',
                'Cancellation',
                'Refund',
                'Train Schedule',
                'Station Information',
                'Lost and Found',
                'Complaint',
                'General Inquiry'
            ];
            
            res.json({ options });
        } catch (error) {
            console.error('Error fetching dropdown options:', error);
            res.status(500).json({ 
                success: false, 
                message: 'Error fetching dropdown options',
                error: error.message 
            });
        }
    }

    // Get helpline number for a query type
    static async getHelpline(req, res) {
        try {
            const { option } = req.params;
            
            if (!option) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Query option is required' 
                });
            }

            // Map query types to helpline numbers
            const helplineMap = {
                'Ticket Booking': '+91-1800-123-4567',
                'Cancellation': '+91-1800-123-4568',
                'Refund': '+91-1800-123-4569',
                'Train Schedule': '+91-1800-123-4570',
                'Station Information': '+91-1800-123-4571',
                'Lost and Found': '+91-1800-123-4572',
                'Complaint': '+91-1800-123-4573',
                'General Inquiry': '+91-1800-123-4574'
            };

            const helpline = helplineMap[option] || '+91-1800-123-4574'; // Default to General Inquiry

            res.json({ helpline });
        } catch (error) {
            console.error('Error fetching helpline:', error);
            res.status(500).json({ 
                success: false, 
                message: 'Error fetching helpline',
                error: error.message 
            });
        }
    }
}

module.exports = ContactController;
