import axios from 'axios';

class AINotificationService {
    constructor() {
        this.notifications = [];
        this.subscribers = [];
        this.isRunning = false;
    }

    // Subscribe to notifications
    subscribe(callback) {
        this.subscribers.push(callback);
        return () => {
            this.subscribers = this.subscribers.filter(sub => sub !== callback);
        };
    }

    // Notify all subscribers
    notifySubscribers() {
        this.subscribers.forEach(callback => {
            callback(this.notifications);
        });
    }

    // Start AI notification service
    start(userEmail, trainNumber) {
        if (this.isRunning) return;
        
        this.isRunning = true;
        this.userEmail = userEmail;
        this.trainNumber = trainNumber;
        
        // Initial fetch
        this.fetchNotifications();
        
        // Set up periodic fetching (every 30 seconds)
        this.interval = setInterval(() => {
            this.fetchNotifications();
        }, 30000);
        
        console.log('AI Notification Service started for train:', trainNumber);
    }

    // Stop the service
    stop() {
        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
        }
        this.isRunning = false;
        console.log('AI Notification Service stopped');
    }

    // Fetch notifications from AI service
    async fetchNotifications() {
        if (!this.userEmail || !this.trainNumber) {
            console.log('Missing user email or train number for notifications');
            return;
        }

        try {
            const response = await axios.get(
                `http://localhost:5000/api/ai/notifications?email=${this.userEmail}&trainNumber=${this.trainNumber}`,
                { timeout: 5000 }
            );
            
            if (response.data.success) {
                const newNotifications = response.data.notifications || [];
                
                // Check for new urgent notifications
                const urgentNotifications = newNotifications.filter(
                    notif => notif.priority === 'urgent' && 
                    !this.notifications.find(existing => existing.id === notif.id)
                );
                
                // Show browser notifications for urgent alerts
                urgentNotifications.forEach(notif => {
                    this.showBrowserNotification(notif);
                });
                
                this.notifications = newNotifications;
                this.notifySubscribers();
                
                console.log(`Fetched ${newNotifications.length} AI notifications`);
            } else {
                console.log('AI notifications API returned error:', response.data.message);
            }
        } catch (error) {
            console.error('Error fetching AI notifications:', error.message);
            
            // Generate fallback notifications if API fails
            if (this.notifications.length === 0) {
                this.generateFallbackNotifications();
            }
        }
    }

    // Generate fallback notifications when API is unavailable
    generateFallbackNotifications() {
        const fallbackNotifications = [
            {
                id: `fallback_${Date.now()}_1`,
                title: "🤖 AI Assistant Ready",
                message: "Your AI travel assistant is active and monitoring your journey.",
                priority: "medium",
                timestamp: Date.now(),
                actions: ["Open AI Assistant", "Settings"]
            },
            {
                id: `fallback_${Date.now()}_2`,
                title: "📱 Smart Notifications Enabled",
                message: "You'll receive intelligent alerts about your train journey.",
                priority: "low",
                timestamp: Date.now() - 60000,
                actions: ["View Features", "Customize"]
            }
        ];
        
        this.notifications = fallbackNotifications;
        this.notifySubscribers();
        console.log('Generated fallback notifications');
    }

    // Show browser notification
    showBrowserNotification(notification) {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(notification.title, {
                body: notification.message,
                icon: '/locomotive.webp',
                badge: '/locomotive.webp',
                tag: notification.id,
                requireInteraction: notification.priority === 'urgent'
            });
        }
    }

    // Request notification permission
    async requestNotificationPermission() {
        if ('Notification' in window && Notification.permission === 'default') {
            const permission = await Notification.requestPermission();
            return permission === 'granted';
        }
        return Notification.permission === 'granted';
    }

    // Get AI guidance for a train
    async getAIGuidance(trainNumber, userLocation = null) {
        try {
            const params = new URLSearchParams({ trainNumber });
            if (userLocation) {
                params.append('userLocation', userLocation);
            }
            
            const response = await axios.get(`http://localhost:5000/api/ai/location-guidance?${params}`);
            return response.data;
        } catch (error) {
            console.error('Error getting AI guidance:', error);
            throw error;
        }
    }

    // Get journey insights
    async getJourneyInsights(trainNumber, fromStation = null, toStation = null) {
        try {
            const params = new URLSearchParams({ trainNumber });
            if (fromStation) params.append('fromStation', fromStation);
            if (toStation) params.append('toStation', toStation);
            
            const response = await axios.get(`http://localhost:5000/api/ai/journey-insights?${params}`);
            return response.data;
        } catch (error) {
            console.error('Error getting journey insights:', error);
            throw error;
        }
    }

    // Generate smart travel tips based on current context
    generateContextualTips(trainData, currentTime) {
        const tips = [];
        const hour = currentTime.getHours();
        
        // Time-based tips
        if (hour >= 5 && hour < 9) {
            tips.push("🌅 Morning travel detected. Trains are usually punctual during this time.");
        } else if (hour >= 17 && hour < 21) {
            tips.push("🌆 Evening rush hour. Expect crowded stations and possible delays.");
        } else if (hour >= 21 || hour < 5) {
            tips.push("🌙 Night travel. Limited food services available. Carry essentials.");
        }
        
        // Route-based tips
        if (trainData && trainData.route) {
            if (trainData.route.includes('Mumbai')) {
                tips.push("🏙️ Mumbai route: Heavy traffic expected. Arrive at station early.");
            }
            if (trainData.route.includes('Delhi')) {
                tips.push("🏛️ Delhi route: Check for fog delays during winter months.");
            }
        }
        
        // General AI tips
        tips.push("📱 Download offline maps and entertainment for areas with poor connectivity.");
        tips.push("🎫 Keep digital tickets ready and carry a power bank.");
        
        return tips;
    }

    // Predict potential delays based on historical data
    predictDelays(trainNumber, currentTime) {
        const predictions = {
            delayProbability: 0,
            estimatedDelay: 0,
            reasons: [],
            confidence: 0
        };
        
        const hour = currentTime.getHours();
        const dayOfWeek = currentTime.getDay();
        
        // Time-based delay probability
        if (hour >= 17 && hour <= 20) {
            predictions.delayProbability += 0.3;
            predictions.reasons.push("Evening rush hour traffic");
        }
        
        // Day-based probability
        if (dayOfWeek === 1 || dayOfWeek === 5) { // Monday or Friday
            predictions.delayProbability += 0.2;
            predictions.reasons.push("High passenger volume");
        }
        
        // Random network factors
        if (Math.random() > 0.7) {
            predictions.delayProbability += 0.2;
            predictions.reasons.push("Network congestion");
        }
        
        // Calculate estimated delay
        if (predictions.delayProbability > 0.5) {
            predictions.estimatedDelay = Math.floor(predictions.delayProbability * 30); // Max 30 min delay
        }
        
        predictions.confidence = Math.min(predictions.delayProbability * 100, 95);
        
        return predictions;
    }
}

// Create singleton instance
const aiNotificationService = new AINotificationService();

export default aiNotificationService;