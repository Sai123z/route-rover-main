const RefundProcessor = require('./refundProcessor');

class RefundScheduler {
    constructor() {
        this.intervalId = null;
        this.isRunning = false;
    }

    // Start the refund processing scheduler
    start() {
        if (this.isRunning) {
            console.log('Refund scheduler is already running');
            return;
        }

        console.log('Starting refund scheduler...');
        this.isRunning = true;

        // Process refunds immediately on start
        this.processRefunds();

        // Then process every hour (3600000 ms)
        this.intervalId = setInterval(() => {
            this.processRefunds();
        }, 3600000); // 1 hour

        console.log('✅ Refund scheduler started - will process refunds every hour');
    }

    // Stop the scheduler
    stop() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
        this.isRunning = false;
        console.log('Refund scheduler stopped');
    }

    // Process refunds
    async processRefunds() {
        try {
            console.log('🔄 Refund scheduler: Processing pending refunds...');
            const result = await RefundProcessor.processPendingRefunds();
            
            if (result.total > 0) {
                console.log(`✅ Refund processing completed: ${result.processed}/${result.total} successful`);
            } else {
                console.log('ℹ️ No pending refunds to process');
            }
        } catch (error) {
            console.error('❌ Error in refund scheduler:', error);
        }
    }

    // Get scheduler status
    getStatus() {
        return {
            isRunning: this.isRunning,
            intervalId: this.intervalId !== null
        };
    }
}

// Create singleton instance
const refundScheduler = new RefundScheduler();

module.exports = refundScheduler;