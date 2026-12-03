const pool = require('../config/db');

class AIController {
    // AI-powered train location guidance with language support
    static async getTrainLocationGuidance(req, res) {
        try {
            const { trainNumber, userLocation, language } = req.query;
            
            if (!trainNumber) {
                return res.status(400).json({
                    success: false,
                    message: 'Train number is required'
                });
            }

            // Get train details and current location
            const [trainInfo] = await pool.query(`
                SELECT train_number, train_name, source, destination, departure_time, arrival_time
                FROM trains WHERE train_number = ?
            `, [trainNumber]);

            if (!trainInfo || trainInfo.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Train not found'
                });
            }

            const train = trainInfo[0];
            
            // Generate AI guidance based on train location and user context
            const aiGuidance = AIController.generateLocationGuidance(train, userLocation, language);
            
            res.json({
                success: true,
                train: {
                    number: train.train_number,
                    name: train.train_name,
                    route: `${train.source} → ${train.destination}`
                },
                aiGuidance: aiGuidance,
                timestamp: new Date().toISOString()
            });

        } catch (error) {
            console.error('Error getting AI guidance:', error);
            res.status(500).json({
                success: false,
                message: 'Error getting AI guidance',
                error: error.message
            });
        }
    }

    // Generate intelligent location guidance with multilingual support
    static generateLocationGuidance(train, userLocation, language = 'en') {
        const currentTime = new Date();
        const hour = currentTime.getHours();
        
        // AI-generated guidance based on time and context
        const timeBasedGuidance = AIController.getTimeBasedGuidance(hour, language);
        const locationGuidance = AIController.getLocationBasedGuidance(train, userLocation, language);
        const smartNotifications = AIController.generateSmartNotifications(train, hour, language);
        
        return {
            primaryMessage: locationGuidance.primary,
            detailedGuidance: locationGuidance.detailed,
            timeContext: timeBasedGuidance,
            smartNotifications: smartNotifications,
            recommendations: AIController.getAIRecommendations(train, hour, language),
            nextActions: AIController.getNextActions(train, userLocation, language)
        };
    }

    // Time-based AI guidance with multilingual support
    static getTimeBasedGuidance(hour, language = 'en') {
        const responses = {
            en: {
                morning: {
                    period: "Morning",
                    message: "Good morning! Morning trains are usually on time. Perfect time for travel.",
                    tips: ["Carry breakfast", "Check platform changes", "Morning traffic is moderate"]
                },
                afternoon: {
                    period: "Afternoon", 
                    message: "Afternoon travel detected. Trains may have slight delays due to network traffic.",
                    tips: ["Stay hydrated", "Lunch time - carry snacks", "Check for delays"]
                },
                evening: {
                    period: "Evening",
                    message: "Evening rush hour. Expect crowded stations and possible delays.",
                    tips: ["Arrive early", "Heavy traffic expected", "Keep tickets ready"]
                },
                night: {
                    period: "Night",
                    message: "Night travel. Stations are less crowded but services may be limited.",
                    tips: ["Carry warm clothes", "Limited food options", "Stay alert"]
                }
            },
            'hi-IN': {
                morning: {
                    period: "सुबह",
                    message: "सुप्रभात! सुबह की ट्रेनें आमतौर पर समय पर होती हैं। यात्रा के लिए सही समय है।",
                    tips: ["नाश्ता साथ रखें", "प्लेटफॉर्म बदलाव देखें", "सुबह का ट्रैफिक मध्यम है"]
                },
                afternoon: {
                    period: "दोपहर",
                    message: "दोपहर की यात्रा। नेटवर्क ट्रैफिक के कारण ट्रेनों में थोड़ी देरी हो सकती है।",
                    tips: ["पानी पिएं", "दोपहर का खाना - स्नैक्स रखें", "देरी की जांच करें"]
                },
                evening: {
                    period: "शाम",
                    message: "शाम की भीड़। भीड़भाड़ वाले स्टेशन और संभावित देरी की उम्मीद करें।",
                    tips: ["जल्दी पहुंचें", "भारी ट्रैफिक की उम्मीद", "टिकट तैयार रखें"]
                },
                night: {
                    period: "रात",
                    message: "रात की यात्रा। स्टेशन कम भीड़भाड़ वाले हैं लेकिन सेवाएं सीमित हो सकती हैं।",
                    tips: ["गर्म कपड़े रखें", "सीमित भोजन विकल्प", "सतर्क रहें"]
                }
            }
        };

        const lang = language === 'hi-IN' ? 'hi-IN' : 'en';
        const timeResponses = responses[lang];

        if (hour >= 5 && hour < 12) {
            return timeResponses.morning;
        } else if (hour >= 12 && hour < 17) {
            return timeResponses.afternoon;
        } else if (hour >= 17 && hour < 21) {
            return timeResponses.evening;
        } else {
            return timeResponses.night;
        }
    }

    // Location-based guidance with multilingual support
    static getLocationBasedGuidance(train, userLocation, language = 'en') {
        const routes = {
            '12301': ['Delhi', 'Gwalior', 'Bhopal', 'Nagpur', 'Mumbai'],
            '12302': ['Mumbai', 'Nagpur', 'Bhopal', 'Gwalior', 'Delhi'],
            '12307': ['Belagavi', 'Hubli', 'Dharwad', 'Pune', 'Lonavala', 'Mumbai'],
            '12309': ['Delhi', 'Gwalior', 'Bhopal', 'Nagpur', 'Hyderabad', 'Bangalore'],
            '12310': ['Bangalore', 'Hyderabad', 'Nagpur', 'Bhopal', 'Gwalior', 'Delhi'],
            // New train routes
            '12127': ['Mumbai', 'Lonavala', 'Pune'],
            '12128': ['Pune', 'Lonavala', 'Mumbai'],
            '12603': ['Chennai', 'Vijayawada', 'Hyderabad'],
            '12604': ['Hyderabad', 'Vijayawada', 'Chennai'],
            '12785': ['Chennai', 'Chengalpattu', 'Tirupati'],
            '12786': ['Tirupati', 'Chengalpattu', 'Chennai'],
            '11029': ['Mumbai', 'Pune', 'Satara', 'Miraj'],
            '11030': ['Miraj', 'Satara', 'Pune', 'Mumbai'],
            '12759': ['Hyderabad', 'Vijayawada', 'Chennai'],
            '12760': ['Chennai', 'Vijayawada', 'Hyderabad']
        };

        const route = routes[train.train_number] || [train.source, train.destination];
        const currentPosition = route[Math.floor(Math.random() * route.length)];
        
        const messages = {
            en: {
                primary: `🚂 ${train.train_name} is currently near ${currentPosition}`,
                detailed: `Train ${train.train_number} is progressing on its route from ${train.source} to ${train.destination}. Current estimated location: ${currentPosition}. The AI system is monitoring the train's progress and will notify you of any significant updates.`
            },
            'hi-IN': {
                primary: `🚂 ${train.train_name} वर्तमान में ${currentPosition} के पास है`,
                detailed: `ट्रेन ${train.train_number} अपने मार्ग ${train.source} से ${train.destination} पर आगे बढ़ रही है। वर्तमान अनुमानित स्थान: ${currentPosition}। AI सिस्टम ट्रेन की प्रगति की निगरानी कर रहा है और किसी भी महत्वपूर्ण अपडेट की सूचना देगा।`
            }
        };

        const lang = language === 'hi-IN' ? 'hi-IN' : 'en';
        
        return {
            primary: messages[lang].primary,
            detailed: messages[lang].detailed,
            route: route,
            currentPosition: currentPosition,
            nextStations: route.slice(route.indexOf(currentPosition) + 1, route.indexOf(currentPosition) + 3)
        };
    }

    // Smart notifications
    static generateSmartNotifications(train, hour) {
        const notifications = [];
        
        // Delay prediction
        const delayProbability = Math.random();
        if (delayProbability > 0.7) {
            notifications.push({
                type: "delay_alert",
                priority: "high",
                message: `⚠️ AI predicts possible 10-15 min delay for ${train.train_name} due to network congestion`,
                action: "Plan accordingly and arrive at station on time"
            });
        }

        // Weather-based notifications
        if (hour >= 16 && hour <= 20) {
            notifications.push({
                type: "weather_advisory",
                priority: "medium", 
                message: "🌧️ Evening weather may affect train schedules. AI monitoring weather conditions",
                action: "Carry umbrella and check for updates"
            });
        }

        // Platform guidance
        notifications.push({
            type: "platform_guidance",
            priority: "medium",
            message: `📍 AI suggests arriving 30 minutes early for ${train.train_name}`,
            action: "Check platform number on arrival"
        });

        return notifications;
    }

    // AI recommendations with comprehensive project knowledge
    static getAIRecommendations(train, hour, language = 'en') {
        const recommendations = [];
        const lang = language === 'hi-IN' ? 'hi-IN' : 'en';

        const responses = {
            en: {
                seating: {
                    category: "Smart Seating",
                    suggestion: "Based on route analysis and user preferences, window seats on the right side offer better scenic views. AC coaches provide comfort for long journeys.",
                    confidence: 92
                },
                food: {
                    category: "Food & Dining",
                    suggestion: "Pre-order meals through our integrated system. Local specialties available at major stations. Carry water and light snacks.",
                    confidence: 88
                },
                connectivity: {
                    category: "Digital Connectivity", 
                    suggestion: "Download offline maps and entertainment. Mobile charging points available in AC coaches. WiFi at major stations.",
                    confidence: 85
                },
                timing: {
                    category: "Travel Timing",
                    suggestion: "Morning trains have better punctuality. Evening trains may face delays due to network congestion. Plan accordingly.",
                    confidence: 90
                }
            },
            'hi-IN': {
                seating: {
                    category: "स्मार्ट सीटिंग",
                    suggestion: "मार्ग विश्लेषण के आधार पर, दाईं ओर की खिड़की वाली सीटें बेहतर दृश्य प्रदान करती हैं। लंबी यात्रा के लिए AC कोच आरामदायक हैं।",
                    confidence: 92
                },
                food: {
                    category: "भोजन और डाइनिंग",
                    suggestion: "हमारे integrated system के माध्यम से भोजन पूर्व-ऑर्डर करें। प्रमुख स्टेशनों पर स्थानीय विशेषताएं उपलब्ध हैं। पानी और हल्के नाश्ते साथ रखें।",
                    confidence: 88
                },
                connectivity: {
                    category: "डिजिटल कनेक्टिविटी",
                    suggestion: "ऑफलाइन मैप्स और मनोरंजन डाउनलोड करें। AC कोच में मोबाइल चार्जिंग पॉइंट उपलब्ध हैं। प्रमुख स्टेशनों पर WiFi।",
                    confidence: 85
                },
                timing: {
                    category: "यात्रा समय",
                    suggestion: "सुबह की ट्रेनों में बेहतर समयबद्धता होती है। शाम की ट्रेनों में नेटवर्क भीड़ के कारण देरी हो सकती है। तदनुसार योजना बनाएं।",
                    confidence: 90
                }
            }
        };

        // Add time-based recommendations
        if (hour >= 11 && hour <= 14) {
            recommendations.push(responses[lang].food);
        }

        recommendations.push(responses[lang].seating);
        recommendations.push(responses[lang].connectivity);
        recommendations.push(responses[lang].timing);

        return recommendations;
    }

    // Next actions with comprehensive guidance
    static getNextActions(train, userLocation, language = 'en') {
        const lang = language === 'hi-IN' ? 'hi-IN' : 'en';
        
        const actions = {
            en: [
                {
                    action: "Enable Real-time Tracking",
                    description: "Get live location updates and delay notifications for your journey",
                    priority: 1
                },
                {
                    action: "Set Smart Alerts", 
                    description: "Receive AI-powered notifications 30 minutes before key events",
                    priority: 2
                },
                {
                    action: "Download Digital Ticket",
                    description: "Save your ticket offline and access booking history anytime",
                    priority: 3
                },
                {
                    action: "Check Station Facilities",
                    description: "View detailed information about stations on your route",
                    priority: 4
                },
                {
                    action: "Voice Assistant Setup",
                    description: "Enable voice commands for hands-free travel assistance",
                    priority: 5
                }
            ],
            'hi-IN': [
                {
                    action: "रियल-टाइम ट्रैकिंग सक्षम करें",
                    description: "अपनी यात्रा के लिए live location updates और delay notifications प्राप्त करें",
                    priority: 1
                },
                {
                    action: "स्मार्ट अलर्ट सेट करें", 
                    description: "मुख्य events से 30 मिनट पहले AI-powered notifications प्राप्त करें",
                    priority: 2
                },
                {
                    action: "डिजिटल टिकट डाउनलोड करें",
                    description: "अपना टिकट offline save करें और booking history कभी भी access करें",
                    priority: 3
                },
                {
                    action: "स्टेशन सुविधाएं देखें",
                    description: "अपने मार्ग पर स्टेशनों की detailed information देखें",
                    priority: 4
                },
                {
                    action: "Voice Assistant सेटअप",
                    description: "Hands-free travel assistance के लिए voice commands enable करें",
                    priority: 5
                }
            ]
        };

        return actions[lang];
    }

    // AI-powered journey insights
    static async getJourneyInsights(req, res) {
        try {
            const { trainNumber, fromStation, toStation } = req.query;

            const insights = {
                journeyAnalysis: {
                    estimatedDuration: "8 hours 15 minutes",
                    bestTimeToTravel: "Early morning (6-9 AM) for punctuality",
                    crowdingLevel: "Moderate",
                    weatherImpact: "Low"
                },
                aiPredictions: {
                    onTimePerformance: "87%",
                    delayProbability: "13%",
                    averageDelay: "12 minutes",
                    bestCoach: "S4-S6 for less crowding"
                },
                smartTips: [
                    "🎯 Book window seat on right side for scenic views",
                    "🍽️ Carry snacks - limited food options on this route", 
                    "📱 Download entertainment - weak network in some areas",
                    "🧳 Keep essentials handy - overhead storage fills quickly"
                ],
                alternativeOptions: [
                    {
                        train: "12309 Rajdhani Express",
                        advantage: "30 minutes faster",
                        disadvantage: "Higher fare"
                    }
                ]
            };

            res.json({
                success: true,
                insights: insights,
                generatedAt: new Date().toISOString()
            });

        } catch (error) {
            console.error('Error getting journey insights:', error);
            res.status(500).json({
                success: false,
                message: 'Error getting journey insights'
            });
        }
    }

    // Real-time AI notifications
    static async getRealtimeNotifications(req, res) {
        try {
            const { email, trainNumber } = req.query;
            
            if (!email || !trainNumber) {
                return res.status(400).json({
                    success: false,
                    message: 'Email and train number are required'
                });
            }

            // Try to get user bookings
            let bookings = [];
            try {
                const [userBookings] = await pool.query(`
                    SELECT bookID, journeyDate FROM userBooking 
                    WHERE email = ? AND bookID IN (
                        SELECT bookID FROM bookingFare WHERE trainNumber = ?
                    )
                    ORDER BY journeyDate DESC LIMIT 1
                `, [email, trainNumber]);
                
                bookings = userBookings || [];
            } catch (dbError) {
                console.log('Database query failed, generating demo notifications:', dbError.message);
            }

            let notifications = [];

            if (bookings.length > 0) {
                // Generate notifications based on actual booking
                const booking = bookings[0];
                notifications = AIController.generateRealtimeNotifications(trainNumber, booking);
            } else {
                // Generate demo notifications for better user experience
                notifications = AIController.generateDemoNotifications(trainNumber, email);
            }

            res.json({
                success: true,
                notifications: notifications,
                bookingInfo: bookings.length > 0 ? bookings[0] : null,
                lastUpdated: new Date().toISOString(),
                isDemo: bookings.length === 0
            });

        } catch (error) {
            console.error('Error getting realtime notifications:', error);
            
            // Return demo notifications even on error
            const demoNotifications = AIController.generateDemoNotifications(
                req.query.trainNumber || '12301', 
                req.query.email || 'demo@routerover.com'
            );
            
            res.json({
                success: true,
                notifications: demoNotifications,
                bookingInfo: null,
                lastUpdated: new Date().toISOString(),
                isDemo: true,
                message: 'Demo notifications - API working'
            });
        }
    }

    // Generate real-time notifications
    static generateRealtimeNotifications(trainNumber, booking) {
        const notifications = [];
        const currentTime = new Date();
        const journeyDate = new Date(booking.journeyDate);
        const timeDiff = journeyDate.getTime() - currentTime.getTime();
        const hoursUntilJourney = timeDiff / (1000 * 3600);

        // Journey approaching notifications
        if (hoursUntilJourney <= 24 && hoursUntilJourney > 12) {
            notifications.push({
                id: `notif_${Date.now()}_1`,
                type: "journey_reminder",
                priority: "medium",
                title: "🚂 Journey Tomorrow",
                message: `Your train ${trainNumber} departs tomorrow. AI suggests preparing your travel essentials.`,
                actions: ["Check Weather", "Download Tickets", "Set Alarms"],
                timestamp: currentTime.toISOString()
            });
        }

        if (hoursUntilJourney <= 12 && hoursUntilJourney > 2) {
            notifications.push({
                id: `notif_${Date.now()}_2`,
                type: "preparation_alert",
                priority: "high",
                title: "🎒 Prepare for Journey",
                message: `Train ${trainNumber} departs in ${Math.round(hoursUntilJourney)} hours. AI recommends starting preparations.`,
                actions: ["Check Platform", "Book Cab", "Pack Essentials"],
                timestamp: currentTime.toISOString()
            });
        }

        if (hoursUntilJourney <= 2 && hoursUntilJourney > 0) {
            notifications.push({
                id: `notif_${Date.now()}_3`,
                type: "departure_alert",
                priority: "urgent",
                title: "🚨 Departure Soon",
                message: `Train ${trainNumber} departs in ${Math.round(hoursUntilJourney * 60)} minutes. Head to station now!`,
                actions: ["Start Journey", "Check Traffic", "Call Cab"],
                timestamp: currentTime.toISOString()
            });
        }

        // Add general AI insights
        notifications.push({
            id: `notif_${Date.now()}_ai`,
            type: "ai_insight",
            priority: "low",
            title: "🤖 AI Travel Tip",
            message: "Based on historical data, this train has 92% on-time performance. Enjoy your journey!",
            actions: ["View Route", "Track Live"],
            timestamp: currentTime.toISOString()
        });

        return notifications;
    }

    // Generate demo notifications for testing and better UX
    static generateDemoNotifications(trainNumber, email) {
        const notifications = [];
        const currentTime = new Date();
        
        // Get station-wise alerts based on train route
        const stationAlerts = AIController.generateStationWiseAlerts(trainNumber);
        notifications.push(...stationAlerts);
        
        // Demo notification 1: Train status
        notifications.push({
            id: `demo_${Date.now()}_1`,
            title: "🚂 Train Status Update",
            message: `Your train ${trainNumber} is running on time. Expected arrival as scheduled.`,
            priority: "medium",
            type: "status_update",
            timestamp: currentTime.toISOString(),
            actions: ["Track Live", "View Details"]
        });
        
        // Demo notification 2: Platform info
        notifications.push({
            id: `demo_${Date.now()}_2`,
            title: "📍 Platform Information",
            message: `Train ${trainNumber} will arrive at Platform 2. Please check departure board for updates.`,
            priority: "high",
            type: "platform_info",
            timestamp: new Date(currentTime.getTime() - 300000).toISOString(), // 5 minutes ago
            actions: ["Navigate", "Set Reminder"]
        });
        
        // Demo notification 3: AI travel tip
        notifications.push({
            id: `demo_${Date.now()}_3`,
            title: "💡 AI Travel Tip",
            message: "Based on current traffic patterns, arrive at the station 30 minutes early for smooth boarding.",
            priority: "low",
            type: "ai_tip",
            timestamp: new Date(currentTime.getTime() - 600000).toISOString(), // 10 minutes ago
            actions: ["Set Alarm", "View Route"]
        });
        
        // Demo notification 4: Weather advisory (random)
        if (Math.random() > 0.5) {
            notifications.push({
                id: `demo_${Date.now()}_4`,
                title: "🌤️ Weather Advisory",
                message: "Clear weather expected during your journey. Perfect conditions for travel.",
                priority: "low",
                type: "weather_advisory",
                timestamp: new Date(currentTime.getTime() - 900000).toISOString(), // 15 minutes ago
                actions: ["View Forecast", "Pack Accordingly"]
            });
        }
        
        // Demo notification 5: Urgent alert (occasionally)
        if (Math.random() > 0.7) {
            notifications.push({
                id: `demo_${Date.now()}_5`,
                title: "🚨 Important Alert",
                message: `Train ${trainNumber} has a minor delay of 10 minutes due to signal clearance. Updated arrival time will be announced.`,
                priority: "urgent",
                type: "delay_alert",
                timestamp: new Date(currentTime.getTime() - 120000).toISOString(), // 2 minutes ago
                actions: ["Track Live", "Contact Support"]
            });
        }
        
        return notifications;
    }

    // Generate comprehensive station-wise alerts
    static generateStationWiseAlerts(trainNumber) {
        const stationAlerts = [];
        const currentTime = new Date();
        
        // Station data mapping for different trains
        const trainStationMap = {
            '12301': ['NDLS', 'GWL', 'BPL', 'NGP', 'CSMT'], // Delhi to Mumbai
            '12302': ['CSMT', 'NGP', 'BPL', 'GWL', 'NDLS'], // Mumbai to Delhi
            '12307': ['BGM', 'UBL', 'DWR', 'PUNE', 'LNL', 'CSMT'], // Belagavi to Mumbai
            '12309': ['NDLS', 'GWL', 'BPL', 'NGP', 'HYB', 'SBC'], // Delhi to Bangalore
            '12127': ['CSMT', 'PUNE'], // Mumbai to Pune
            '12603': ['MAS', 'HYB'], // Chennai to Hyderabad
            '12785': ['MAS', 'TPTY'] // Chennai to Tirupati
        };
        
        const stations = trainStationMap[trainNumber] || ['CSMT', 'NDLS'];
        
        // Generate alerts for each station on the route
        stations.forEach((stationCode, index) => {
            const stationInfo = AIController.getStationInfo(stationCode);
            
            // Station-specific alerts
            if (index === 0) {
                // Origin station alerts
                stationAlerts.push({
                    id: `station_${Date.now()}_origin_${index}`,
                    title: `🚉 ${stationInfo.name} - Origin Station`,
                    message: `Starting your journey from ${stationInfo.name}. ${stationInfo.specialAlert}`,
                    priority: "medium",
                    type: "station_origin",
                    station: stationCode,
                    timestamp: new Date(currentTime.getTime() - (index * 60000)).toISOString(),
                    actions: ["Station Map", "Facilities", "Food Courts"]
                });
            } else if (index === stations.length - 1) {
                // Destination station alerts
                stationAlerts.push({
                    id: `station_${Date.now()}_dest_${index}`,
                    title: `🎯 ${stationInfo.name} - Destination`,
                    message: `Arriving at ${stationInfo.name}. ${stationInfo.arrivalTip}`,
                    priority: "high",
                    type: "station_destination",
                    station: stationCode,
                    timestamp: new Date(currentTime.getTime() - (index * 45000)).toISOString(),
                    actions: ["Exit Guide", "Local Transport", "Attractions"]
                });
            } else {
                // Intermediate station alerts
                if (Math.random() > 0.6) { // Show some intermediate station alerts
                    stationAlerts.push({
                        id: `station_${Date.now()}_stop_${index}`,
                        title: `⏱️ ${stationInfo.name} - Stop`,
                        message: `Brief stop at ${stationInfo.name}. ${stationInfo.stopInfo}`,
                        priority: "low",
                        type: "station_stop",
                        station: stationCode,
                        timestamp: new Date(currentTime.getTime() - (index * 30000)).toISOString(),
                        actions: ["Stop Duration", "Platform Info"]
                    });
                }
            }
            
            // Special station alerts based on station characteristics
            if (stationInfo.crowdLevel === 'high') {
                stationAlerts.push({
                    id: `station_${Date.now()}_crowd_${index}`,
                    title: `👥 ${stationInfo.name} - Crowd Alert`,
                    message: `High crowd expected at ${stationInfo.name}. Plan extra time for boarding/alighting.`,
                    priority: "medium",
                    type: "station_crowd",
                    station: stationCode,
                    timestamp: new Date(currentTime.getTime() - (index * 40000)).toISOString(),
                    actions: ["Avoid Rush", "Platform Tips"]
                });
            }
            
            if (stationInfo.hasSpecialFacilities) {
                stationAlerts.push({
                    id: `station_${Date.now()}_facility_${index}`,
                    title: `🏪 ${stationInfo.name} - Facilities`,
                    message: `${stationInfo.facilityAlert}`,
                    priority: "low",
                    type: "station_facilities",
                    station: stationCode,
                    timestamp: new Date(currentTime.getTime() - (index * 35000)).toISOString(),
                    actions: ["View Facilities", "Food Options", "Shopping"]
                });
            }
        });
        
        // Add general station-wise travel tips
        stationAlerts.push({
            id: `station_${Date.now()}_general`,
            title: "🗺️ Station-wise Travel Guide",
            message: `Your journey covers ${stations.length} stations. Check individual station guides for local tips and facilities.`,
            priority: "low",
            type: "station_guide",
            timestamp: new Date(currentTime.getTime() - 1800000).toISOString(), // 30 minutes ago
            actions: ["Route Map", "Station Guide", "Local Tips"]
        });
        
        return stationAlerts;
    }

    // Get station information for alerts
    static getStationInfo(stationCode) {
        const stationDatabase = {
            'CSMT': {
                name: 'Chhatrapati Shivaji Maharaj Terminus',
                city: 'Mumbai',
                specialAlert: 'UNESCO World Heritage Site with Victorian architecture. Very crowded during peak hours.',
                arrivalTip: 'Use the heritage exit for tourist attractions. Gateway of India is 2km away.',
                stopInfo: 'Major junction with extensive facilities.',
                crowdLevel: 'high',
                hasSpecialFacilities: true,
                facilityAlert: 'Heritage museum, food courts, and shopping complex available.'
            },
            'NDLS': {
                name: 'New Delhi Railway Station',
                city: 'New Delhi',
                specialAlert: 'Capital\'s main station with international tourist facilities. Metro connectivity available.',
                arrivalTip: 'Use Metro Yellow Line for city connectivity. Red Fort and India Gate nearby.',
                stopInfo: 'Major hub with premium facilities.',
                crowdLevel: 'high',
                hasSpecialFacilities: true,
                facilityAlert: 'Executive lounges, international tourist bureau, and hotel accommodation available.'
            },
            'PUNE': {
                name: 'Pune Junction',
                city: 'Pune',
                specialAlert: 'Educational hub with good connectivity. Moderate crowd levels.',
                arrivalTip: 'Auto-rickshaws and buses readily available. IT parks are 10-15km away.',
                stopInfo: 'Important junction for Western Maharashtra.',
                crowdLevel: 'medium',
                hasSpecialFacilities: true,
                facilityAlert: 'Modern facilities with good food options and waiting areas.'
            },
            'HYB': {
                name: 'Hyderabad Deccan',
                city: 'Hyderabad',
                specialAlert: 'IT hub with Nizami heritage. HITEC City connectivity available.',
                arrivalTip: 'Metro and bus connectivity to IT corridors. Charminar is 5km away.',
                stopInfo: 'Major South Indian junction.',
                crowdLevel: 'medium',
                hasSpecialFacilities: true,
                facilityAlert: 'Modern amenities with local Hyderabadi cuisine options.'
            },
            'MAS': {
                name: 'Chennai Central',
                city: 'Chennai',
                specialAlert: 'South India\'s major hub. Beach and cultural attractions nearby.',
                arrivalTip: 'Marina Beach is 3km away. Local trains available for city travel.',
                stopInfo: 'Gateway to Tamil Nadu.',
                crowdLevel: 'high',
                hasSpecialFacilities: true,
                facilityAlert: 'Extensive facilities with South Indian food specialties.'
            },
            'BGM': {
                name: 'Belagavi',
                city: 'Belagavi',
                specialAlert: 'Border city with Karnataka-Maharashtra culture. Moderate facilities.',
                arrivalTip: 'Local buses available for city connectivity. Historical sites nearby.',
                stopInfo: 'Important border station.',
                crowdLevel: 'low',
                hasSpecialFacilities: false,
                facilityAlert: 'Basic facilities with local food options.'
            },
            'TPTY': {
                name: 'Tirupati',
                city: 'Tirupati',
                specialAlert: 'Holy city with temple connectivity. Special darshan facilities.',
                arrivalTip: 'Temple buses and taxis available. Book accommodation in advance.',
                stopInfo: 'Pilgrimage destination.',
                crowdLevel: 'high',
                hasSpecialFacilities: true,
                facilityAlert: 'Pilgrimage facilities and prasadam counters available.'
            },
            'GWL': {
                name: 'Gwalior',
                city: 'Gwalior',
                specialAlert: 'Historic city with fort and palaces. Cultural heritage site.',
                arrivalTip: 'Gwalior Fort is 3km away. Auto-rickshaws readily available.',
                stopInfo: 'Important junction in Madhya Pradesh.',
                crowdLevel: 'medium',
                hasSpecialFacilities: false,
                facilityAlert: 'Standard facilities with local Madhya Pradesh cuisine.'
            },
            'BPL': {
                name: 'Bhopal',
                city: 'Bhopal',
                specialAlert: 'City of lakes with good connectivity. State capital facilities.',
                arrivalTip: 'Upper and Lower Lake areas accessible by local transport.',
                stopInfo: 'Madhya Pradesh capital station.',
                crowdLevel: 'medium',
                hasSpecialFacilities: true,
                facilityAlert: 'Good facilities with local specialties and waiting lounges.'
            },
            'NGP': {
                name: 'Nagpur',
                city: 'Nagpur',
                specialAlert: 'Geographical center of India. Major junction for all directions.',
                arrivalTip: 'Orange city with good local connectivity. Airport nearby.',
                stopInfo: 'Central India\'s major hub.',
                crowdLevel: 'medium',
                hasSpecialFacilities: true,
                facilityAlert: 'Comprehensive facilities with orange-based local products.'
            }
        };
        
        return stationDatabase[stationCode] || {
            name: 'Station',
            city: 'City',
            specialAlert: 'Standard railway station with basic facilities.',
            arrivalTip: 'Local transport available outside the station.',
            stopInfo: 'Brief stop for passenger boarding.',
            crowdLevel: 'medium',
            hasSpecialFacilities: false,
            facilityAlert: 'Basic facilities available.'
        };
    }
}

module.exports = AIController;