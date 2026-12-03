const pool = require('../config/db');
const axios = require('axios');

class TrainController {
    // Real-time train tracking using external API
    static async trackTrainRealtime(req, res) {
        try {
            const { trainNumber } = req.params;
            
            if (!trainNumber) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Train number is required' 
                });
            }

            // Try to get real-time data from Indian Railways API
            let realTimeData = null;
            try {
                // Using RailwayAPI.com (free tier available)
                const apiResponse = await axios.get(`https://indianrailapi.com/api/v2/TrainInformation/apikey/YOUR_API_KEY/${trainNumber}`, {
                    timeout: 5000
                });
                
                if (apiResponse.data && apiResponse.data.ResponseCode === "200") {
                    realTimeData = apiResponse.data;
                }
            } catch (apiError) {
                console.log('External API not available, using simulation:', apiError.message);
            }

            // Get train basic info from our database
            const [trainInfo] = await pool.query(`
                SELECT 
                    train_number as number,
                    train_name as name,
                    source as origin,
                    destination,
                    departure_time as departure,
                    arrival_time as arrival
                FROM trains 
                WHERE train_number = ?
            `, [trainNumber]);

            if (!trainInfo || trainInfo.length === 0) {
                return res.status(404).json({ 
                    success: false, 
                    message: 'Train not found' 
                });
            }

            // Generate realistic real-time tracking data
            const currentTime = new Date();
            const trainData = trainInfo[0];
            
            // Simulate real-time position and status
            const simulatedTracking = TrainController.generateRealtimeData(trainData, currentTime);

            const result = {
                success: true,
                data: {
                    trainNumber: trainData.number,
                    trainName: trainData.name,
                    currentLocation: simulatedTracking.currentPosition,
                    status: simulatedTracking.status,
                    delayMinutes: simulatedTracking.delay,
                    nextStation: simulatedTracking.nextStation,
                    estimatedArrival: simulatedTracking.estimatedArrival,
                    speed: simulatedTracking.speed,
                    lastUpdated: currentTime.toISOString(),
                    progressPercentage: simulatedTracking.progressPercentage || 45,
                    route: simulatedTracking.route
                },
                train: trainData,
                realtime: {
                    currentPosition: simulatedTracking.currentPosition,
                    status: simulatedTracking.status,
                    delay: simulatedTracking.delay,
                    nextStation: simulatedTracking.nextStation,
                    estimatedArrival: simulatedTracking.estimatedArrival,
                    speed: simulatedTracking.speed,
                    lastUpdated: currentTime.toISOString()
                },
                route: simulatedTracking.route,
                externalData: realTimeData || null
            };

            res.json(result);

        } catch (error) {
            console.error('Error tracking train realtime:', error);
            res.status(500).json({ 
                success: false, 
                message: 'Error tracking train',
                error: error.message 
            });
        }
    }

    // Generate realistic real-time tracking data
    static generateRealtimeData(trainData, currentTime) {
        const routes = {
            '12301': {
                stations: ['Delhi', 'Gwalior', 'Bhopal', 'Nagpur', 'Mumbai'],
                distances: [0, 319, 707, 1113, 1384],
                times: ['16:55', '21:30', '02:15', '07:45', '08:30']
            },
            '12302': {
                stations: ['Mumbai', 'Nagpur', 'Bhopal', 'Gwalior', 'Delhi'],
                distances: [0, 271, 677, 1065, 1384],
                times: ['16:55', '22:20', '03:10', '08:40', '08:30']
            },
            '12309': {
                stations: ['Delhi', 'Gwalior', 'Bhopal', 'Nagpur', 'Hyderabad', 'Bangalore'],
                distances: [0, 319, 707, 1113, 1475, 2168],
                times: ['20:50', '01:25', '06:15', '11:45', '17:30', '06:00']
            },
            '12310': {
                stations: ['Bangalore', 'Hyderabad', 'Nagpur', 'Bhopal', 'Gwalior', 'Delhi'],
                distances: [0, 693, 1055, 1461, 1849, 2168],
                times: ['20:50', '06:35', '12:05', '17:45', '22:15', '06:00']
            },
            '12951': {
                stations: ['Mumbai', 'Nashik', 'Manmad', 'Jalgaon', 'Bhopal', 'Gwalior', 'Delhi'],
                distances: [0, 187, 249, 337, 707, 1026, 1384],
                times: ['17:00', '20:30', '21:15', '22:45', '02:15', '06:40', '08:35']
            },
            '12307': {
                stations: ['Belagavi', 'Hubli', 'Dharwad', 'Pune', 'Lonavala', 'Mumbai'],
                distances: [0, 58, 78, 298, 362, 420],
                times: ['14:30', '16:15', '16:45', '19:30', '20:15', '22:45']
            }
        };

        const route = routes[trainData.number] || {
            stations: [trainData.origin, 'Junction', 'Central', trainData.destination],
            distances: [0, 200, 400, 600],
            times: ['16:00', '18:00', '20:00', '22:00']
        };

        // Simulate current position based on time
        const hour = currentTime.getHours();
        const minute = currentTime.getMinutes();
        const currentTimeMinutes = hour * 60 + minute;
        
        // Random simulation for demo
        const randomIndex = Math.floor(Math.random() * route.stations.length);
        const currentStationIndex = Math.min(randomIndex, route.stations.length - 2);
        
        const delays = ['On Time', '5 min delay', '10 min delay', '15 min delay', 'Running Late'];
        const statuses = ['Running', 'At Station', 'Departed', 'Approaching'];
        const speeds = [45, 60, 75, 80, 95, 110, 120];

        return {
            currentPosition: route.stations[currentStationIndex],
            status: statuses[Math.floor(Math.random() * statuses.length)],
            delay: delays[Math.floor(Math.random() * delays.length)],
            nextStation: route.stations[Math.min(currentStationIndex + 1, route.stations.length - 1)],
            estimatedArrival: TrainController.addMinutes(currentTime, 30 + Math.floor(Math.random() * 60)),
            speed: speeds[Math.floor(Math.random() * speeds.length)] + ' km/h',
            route: {
                trainNumber: trainData.number,
                stop1: route.stations[1] || null,
                stop2: route.stations[2] || null,
                stop3: route.stations[3] || null,
                stop4: route.stations[4] || null,
                stop5: route.stations[5] || null,
                stop6: route.stations[6] || null,
                position: route.stations[currentStationIndex],
                totalStations: route.stations.length,
                completedStations: currentStationIndex + 1
            }
        };
    }

    static addMinutes(date, minutes) {
        return new Date(date.getTime() + minutes * 60000).toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit'
        });
    }
    static async searchTrains(req, res) {
        try {
            const { searchOption, from, to, name, number } = req.query;
            let query = `
                SELECT 
                    train_number as number,
                    train_name as name,
                    source,
                    destination,
                    departure_time as departure,
                    arrival_time as arrival,
                    available_seats,
                    first_ac,
                    second_ac,
                    third_ac,
                    sleeper,
                    general,
                    fare_1ac,
                    fare_2ac,
                    fare_3ac,
                    fare_sl,
                    fare_general
                FROM trains
            `;
            
            let queryParams = [];
            let conditions = [];

            if (searchOption === 'SEARCH by station' && from && to) {
                conditions.push('(source LIKE ? AND destination LIKE ?)');
                queryParams.push(`%${from}%`, `%${to}%`);
            } else if (searchOption === 'SEARCH by name' && name) {
                conditions.push('train_name LIKE ?');
                queryParams.push(`%${name}%`);
            } else if (searchOption === 'SEARCH by number' && number) {
                conditions.push('train_number = ?');
                queryParams.push(number);
            } else {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Please provide valid search parameters' 
                });
            }

            if (conditions.length > 0) {
                query += ' WHERE ' + conditions.join(' AND ');
            }

            // Add sorting by departure time
            query += ' ORDER BY departure_time';
            
            const [trains] = await pool.query(query, queryParams);
            
            if (!trains || trains.length === 0) {
                return res.status(200).json({ 
                    success: true, 
                    data: [],
                    message: 'No trains found matching the criteria' 
                });
            }

            // Format the response with class-wise information
            const formattedTrains = trains.map(train => ({
                ...train,
                classes: {
                    '1A': {
                        available: train.first_ac,
                        fare: parseFloat(train.fare_1ac),
                        name: 'First AC'
                    },
                    '2A': {
                        available: train.second_ac,
                        fare: parseFloat(train.fare_2ac),
                        name: 'Second AC'
                    },
                    '3A': {
                        available: train.third_ac,
                        fare: parseFloat(train.fare_3ac),
                        name: 'Third AC'
                    },
                    'SL': {
                        available: train.sleeper,
                        fare: parseFloat(train.fare_sl),
                        name: 'Sleeper'
                    },
                    'GEN': {
                        available: train.general,
                        fare: parseFloat(train.fare_general),
                        name: 'General'
                    }
                }
            }));

            res.json({ 
                success: true, 
                data: formattedTrains,
                trains: formattedTrains
            });

        } catch (error) {
            console.error('Error searching trains:', error);
            res.status(500).json({ 
                success: false, 
                message: 'Error searching for trains',
                error: error.message 
            });
        }
    }

    static async getAllTrains(req, res) {
        try {
            const [trains] = await pool.query(`
                SELECT 
                    train_number as number,
                    train_name as name,
                    source,
                    destination,
                    departure_time as departure,
                    arrival_time as arrival,
                    available_seats,
                    first_ac,
                    second_ac,
                    third_ac,
                    sleeper,
                    general,
                    fare_1ac,
                    fare_2ac,
                    fare_3ac,
                    fare_sl,
                    fare_general
                FROM trains 
                ORDER BY departure_time 
                LIMIT 20
            `);
            
            // Format the response with class-wise information
            const formattedTrains = trains.map(train => ({
                ...train,
                classes: {
                    '1A': {
                        available: train.first_ac,
                        fare: parseFloat(train.fare_1ac),
                        name: 'First AC'
                    },
                    '2A': {
                        available: train.second_ac,
                        fare: parseFloat(train.fare_2ac),
                        name: 'Second AC'
                    },
                    '3A': {
                        available: train.third_ac,
                        fare: parseFloat(train.fare_3ac),
                        name: 'Third AC'
                    },
                    'SL': {
                        available: train.sleeper,
                        fare: parseFloat(train.fare_sl),
                        name: 'Sleeper'
                    },
                    'GEN': {
                        available: train.general,
                        fare: parseFloat(train.fare_general),
                        name: 'General'
                    }
                }
            }));
            
            res.json({ 
                success: true, 
                data: formattedTrains,
                trains: formattedTrains
            });
        } catch (error) {
            console.error('Error fetching trains:', error);
            res.status(500).json({ 
                success: false, 
                message: 'Error fetching trains',
                error: error.message 
            });
        }
    }

    static async trackTrain(req, res) {
        try {
            const { trainNumber } = req.params;
            
            if (!trainNumber) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Train number is required' 
                });
            }

            // First, get train basic info from trains table
            const [trainInfo] = await pool.query(`
                SELECT 
                    train_number as number,
                    train_name as name,
                    source as origin,
                    destination,
                    departure_time as departure,
                    arrival_time as arrival
                FROM trains 
                WHERE train_number = ?
            `, [trainNumber]);

            if (!trainInfo || trainInfo.length === 0) {
                return res.status(404).json({ 
                    success: false, 
                    message: 'Train not found' 
                });
            }

            // Try to get route information from route table (if it exists)
            let routeInfo = null;
            try {
                const [route] = await pool.query(`
                    SELECT 
                        trainNumber,
                        stop1, stop2, stop3, stop4, stop5, stop6,
                        position
                    FROM route 
                    WHERE trainNumber = ?
                `, [trainNumber]);
                
                if (route && route.length > 0) {
                    routeInfo = route[0];
                }
            } catch (routeError) {
                // Route table might not exist, that's okay - we'll return basic info
                console.log('Route table not found or error:', routeError.message);
            }

            // Combine train info and route info
            const result = {
                success: true,
                train: trainInfo[0],
                route: routeInfo || {
                    trainNumber: trainNumber,
                    stop1: null,
                    stop2: null,
                    stop3: null,
                    stop4: null,
                    stop5: null,
                    stop6: null,
                    position: trainInfo[0].origin || 'Not available'
                }
            };

            res.json(result);

        } catch (error) {
            console.error('Error tracking train:', error);
            res.status(500).json({ 
                success: false, 
                message: 'Error tracking train',
                error: error.message 
            });
        }
    }

    static async findHotels(req, res) {
        try {
            const { city } = req.body;
            
            if (!city) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'City is required' 
                });
            }

            // Try to get hotels from hotel table (if it exists)
            try {
                const [hotels] = await pool.query(`
                    SELECT * FROM hotel 
                    WHERE location = ?
                `, [city]);
                
                return res.json(hotels || []);
            } catch (hotelError) {
                // Hotel table might not exist, return empty array
                console.log('Hotel table not found or error:', hotelError.message);
                return res.json([]);
            }

        } catch (error) {
            console.error('Error finding hotels:', error);
            res.status(500).json({ 
                success: false, 
                message: 'Error finding hotels',
                error: error.message 
            });
        }
    }

    static async getAllStations(req, res) {
        try {
            // Import station data from local file
            const stationData = {
                // Major Metropolitan Stations
                "CSMT": {
                    code: "CSMT",
                    name: "Chhatrapati Shivaji Maharaj Terminus",
                    city: "Mumbai",
                    state: "Maharashtra",
                    zone: "Central Railway",
                    category: "A1",
                    platforms: 18,
                    elevation: 14,
                    coordinates: { lat: 18.9401, lng: 72.8352 },
                    established: 1887,
                    architecture: "Victorian Gothic Revival",
                    heritage: "UNESCO World Heritage Site",
                    dailyFootfall: 3000000,
                    specialties: [
                        "Historic Victorian Gothic architecture",
                        "UNESCO World Heritage Site since 2004",
                        "Busiest railway station in India",
                        "Iconic clock tower and dome"
                    ],
                    facilities: [
                        "24/7 Medical Center",
                        "Food Courts & Restaurants",
                        "Shopping Complex",
                        "Tourist Information Center",
                        "Free WiFi",
                        "Wheelchair Accessibility"
                    ],
                    nearbyAttractions: [
                        "Gateway of India (2 km)",
                        "Marine Drive (3 km)",
                        "Crawford Market (1 km)",
                        "Taj Mahal Palace Hotel (2 km)"
                    ]
                },
                "NDLS": {
                    code: "NDLS",
                    name: "New Delhi Railway Station",
                    city: "New Delhi",
                    state: "Delhi",
                    zone: "Northern Railway",
                    category: "A1",
                    platforms: 16,
                    elevation: 215,
                    coordinates: { lat: 28.6431, lng: 77.2197 },
                    established: 1926,
                    architecture: "Indo-Saracenic",
                    heritage: "National Heritage Monument",
                    dailyFootfall: 500000,
                    specialties: [
                        "Main railway station of India's capital",
                        "Hub for luxury trains like Palace on Wheels",
                        "Modern amenities with heritage architecture",
                        "International tourist gateway"
                    ],
                    facilities: [
                        "Executive Lounges",
                        "International Tourist Bureau",
                        "Multi-cuisine Restaurants",
                        "Shopping Mall",
                        "Hotel Accommodation",
                        "Metro Connectivity"
                    ],
                    nearbyAttractions: [
                        "Red Fort (3 km)",
                        "India Gate (5 km)",
                        "Chandni Chowk (2 km)",
                        "Raj Ghat (4 km)"
                    ]
                },
                "BGP": {
                    code: "BGP",
                    name: "Belagavi Railway Station",
                    city: "Belagavi",
                    state: "Karnataka",
                    zone: "South Western Railway",
                    category: "A",
                    platforms: 4,
                    elevation: 751,
                    coordinates: { lat: 15.8497, lng: 74.4977 },
                    established: 1901,
                    architecture: "Colonial British",
                    heritage: "Heritage Station",
                    dailyFootfall: 25000,
                    specialties: [
                        "Gateway to North Karnataka",
                        "Historic colonial architecture",
                        "Strategic border location (Karnataka-Maharashtra)",
                        "Hub for Western Ghats tourism"
                    ],
                    facilities: [
                        "Tourist Information Center",
                        "Local Cuisine Food Stalls",
                        "Parking Facilities",
                        "Waiting Rooms",
                        "Medical First Aid"
                    ],
                    nearbyAttractions: [
                        "Belagavi Fort (3 km)",
                        "Kapileshwar Temple (5 km)",
                        "Gokak Falls (60 km)",
                        "Dandeli Wildlife Sanctuary (80 km)"
                    ],
                    localSpecialties: [
                        "Belagavi Kunda (traditional sweet)",
                        "Jolada Rotti (sorghum flatbread)",
                        "Dharwad Peda (nearby specialty)"
                    ]
                },
                "MAS": {
                    code: "MAS",
                    name: "Chennai Central",
                    city: "Chennai",
                    state: "Tamil Nadu",
                    zone: "Southern Railway",
                    category: "A1",
                    platforms: 12,
                    elevation: 6,
                    coordinates: { lat: 13.0827, lng: 80.2707 },
                    established: 1873,
                    architecture: "Indo-Saracenic",
                    heritage: "Heritage Building",
                    dailyFootfall: 550000,
                    specialties: [
                        "Gateway to South India",
                        "Headquarters of Southern Railway",
                        "Beautiful Indo-Saracenic architecture",
                        "Major hub for temple tourism"
                    ],
                    facilities: [
                        "Executive Lounges",
                        "Multi-cuisine Restaurants",
                        "Shopping Complex",
                        "Metro Connectivity",
                        "Cultural Exhibition Hall"
                    ],
                    nearbyAttractions: [
                        "Marina Beach (5 km)",
                        "Kapaleeshwarar Temple (8 km)",
                        "Fort St. George (3 km)",
                        "Government Museum (4 km)"
                    ]
                },
                "HWH": {
                    code: "HWH",
                    name: "Howrah Junction",
                    city: "Howrah",
                    state: "West Bengal",
                    zone: "Eastern Railway",
                    category: "A1",
                    platforms: 23,
                    elevation: 11,
                    coordinates: { lat: 22.5804, lng: 88.3465 },
                    established: 1854,
                    architecture: "British Colonial",
                    heritage: "Historic Railway Station",
                    dailyFootfall: 1000000,
                    specialties: [
                        "Largest railway complex in India",
                        "Historic Howrah Bridge nearby",
                        "Cultural capital connectivity",
                        "Traditional Bengali culture hub"
                    ],
                    facilities: [
                        "Largest Waiting Hall in India",
                        "Multiple Food Courts",
                        "Shopping Areas",
                        "Medical Facilities",
                        "Cultural Center"
                    ],
                    nearbyAttractions: [
                        "Howrah Bridge (1 km)",
                        "Victoria Memorial (3 km)",
                        "Indian Museum (4 km)",
                        "Dakshineswar Temple (15 km)"
                    ]
                },
                "PUNE": {
                    code: "PUNE",
                    name: "Pune Junction",
                    city: "Pune",
                    state: "Maharashtra",
                    zone: "Central Railway",
                    category: "A1",
                    platforms: 6,
                    elevation: 560,
                    coordinates: { lat: 18.5289, lng: 73.8742 },
                    established: 1858,
                    architecture: "Modern with Heritage Elements",
                    heritage: "Historic Station",
                    dailyFootfall: 200000,
                    specialties: [
                        "Educational hub of India",
                        "IT and automotive industry center",
                        "Pleasant weather year-round",
                        "Rich Marathi culture"
                    ],
                    facilities: [
                        "Modern Waiting Lounges",
                        "Food Courts",
                        "Shopping Complex",
                        "Tourist Information",
                        "Conference Facilities"
                    ],
                    nearbyAttractions: [
                        "Shaniwar Wada (3 km)",
                        "Aga Khan Palace (5 km)",
                        "Sinhagad Fort (25 km)",
                        "Osho Ashram (8 km)"
                    ]
                },
                "BLR": {
                    code: "BLR",
                    name: "Bangalore City Junction",
                    city: "Bangalore",
                    state: "Karnataka",
                    zone: "South Western Railway",
                    category: "A1",
                    platforms: 10,
                    elevation: 920,
                    coordinates: { lat: 12.9716, lng: 77.5946 },
                    established: 1864,
                    architecture: "Modern Colonial",
                    heritage: "Heritage Station",
                    dailyFootfall: 150000,
                    specialties: [
                        "Silicon Valley of India",
                        "Garden City connectivity",
                        "Pleasant climate year-round",
                        "IT capital of India"
                    ],
                    facilities: [
                        "Executive Lounges",
                        "IT Business Center",
                        "Multi-cuisine Restaurants",
                        "Shopping Mall",
                        "High-speed WiFi"
                    ],
                    nearbyAttractions: [
                        "Lalbagh Botanical Garden (5 km)",
                        "Bangalore Palace (8 km)",
                        "Cubbon Park (3 km)",
                        "ISKCON Temple (12 km)"
                    ]
                },
                "TPTY": {
                    code: "TPTY",
                    name: "Tirupati Railway Station",
                    city: "Tirupati",
                    state: "Andhra Pradesh",
                    zone: "South Central Railway",
                    category: "A",
                    platforms: 8,
                    elevation: 182,
                    coordinates: { lat: 13.6288, lng: 79.4192 },
                    established: 1916,
                    architecture: "Traditional South Indian",
                    heritage: "Spiritual Heritage Station",
                    dailyFootfall: 75000,
                    specialties: [
                        "Gateway to Lord Venkateswara Temple",
                        "Major pilgrimage destination",
                        "Traditional temple architecture influence",
                        "Spiritual and religious tourism hub"
                    ],
                    facilities: [
                        "Pilgrimage Information Center",
                        "Temple Prasadam Counters",
                        "Religious Books Store",
                        "Dharamshala Booking",
                        "Medical Center"
                    ],
                    nearbyAttractions: [
                        "Tirumala Venkateswara Temple (22 km)",
                        "Sri Vari Museum (20 km)",
                        "Chandragiri Fort (12 km)",
                        "Talakona Waterfalls (50 km)"
                    ],
                    localSpecialties: [
                        "Tirupati Laddu (temple prasadam)",
                        "Traditional South Indian meals",
                        "Religious artifacts and books"
                    ]
                },
                "ADI": {
                    code: "ADI",
                    name: "Ahmedabad Junction",
                    city: "Ahmedabad",
                    state: "Gujarat",
                    zone: "Western Railway",
                    category: "A1",
                    platforms: 12,
                    elevation: 53,
                    coordinates: { lat: 23.0225, lng: 72.5714 },
                    established: 1864,
                    architecture: "Modern Gujarati",
                    heritage: "UNESCO World Heritage City Station",
                    dailyFootfall: 180000,
                    specialties: [
                        "First UNESCO World Heritage City in India",
                        "Textile and diamond hub",
                        "Gujarati cultural center",
                        "Business and commerce hub"
                    ],
                    facilities: [
                        "Heritage Exhibition Center",
                        "Gujarati Cuisine Food Court",
                        "Handicrafts Shopping",
                        "Business Lounges",
                        "Cultural Center"
                    ],
                    nearbyAttractions: [
                        "Sabarmati Ashram (8 km)",
                        "Sidi Saiyyed Mosque (3 km)",
                        "Calico Museum (10 km)",
                        "Kankaria Lake (12 km)"
                    ]
                },
                "HYB": {
                    code: "HYB",
                    name: "Hyderabad Deccan",
                    city: "Hyderabad",
                    state: "Telangana",
                    zone: "South Central Railway",
                    category: "A1",
                    platforms: 8,
                    elevation: 542,
                    coordinates: { lat: 17.3850, lng: 78.4867 },
                    established: 1874,
                    architecture: "Nizami Indo-Islamic",
                    heritage: "Nizami Heritage Station",
                    dailyFootfall: 120000,
                    specialties: [
                        "City of Nizams heritage",
                        "IT and biotechnology hub (HITEC City)",
                        "Famous for Hyderabadi biryani",
                        "Pearl and diamond trading center"
                    ],
                    facilities: [
                        "Executive Lounges",
                        "Hyderabadi Cuisine Food Court",
                        "Pearl and Jewelry Shopping",
                        "IT Business Center",
                        "Cultural Exhibition Hall"
                    ],
                    nearbyAttractions: [
                        "Charminar (5 km)",
                        "Golconda Fort (8 km)",
                        "Hussain Sagar Lake (6 km)",
                        "Salar Jung Museum (4 km)",
                        "Ramoji Film City (25 km)"
                    ],
                    localSpecialties: [
                        "Hyderabadi Biryani",
                        "Haleem (during Ramadan)",
                        "Pearls and jewelry",
                        "Irani chai and Osmania biscuits"
                    ]
                }
            };

            // Convert to array format
            const stationsArray = Object.values(stationData);
            
            res.json({
                success: true,
                data: stationsArray,
                total: stationsArray.length,
                message: 'Stations retrieved successfully'
            });

        } catch (error) {
            console.error('Error fetching stations:', error);
            res.status(500).json({ 
                success: false, 
                message: 'Error fetching stations',
                error: error.message 
            });
        }
    }

    static async getStationDetails(req, res) {
        try {
            const { stationCode } = req.params;
            
            if (!stationCode) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Station code is required' 
                });
            }

            // Station data with comprehensive details
            const stationData = {
                "CSMT": {
                    code: "CSMT",
                    name: "Chhatrapati Shivaji Maharaj Terminus",
                    city: "Mumbai",
                    state: "Maharashtra",
                    zone: "Central Railway",
                    category: "A1",
                    platforms: 18,
                    elevation: 14,
                    coordinates: { lat: 18.9401, lng: 72.8352 },
                    established: 1887,
                    architecture: "Victorian Gothic Revival",
                    heritage: "UNESCO World Heritage Site",
                    dailyFootfall: 3000000,
                    description: "One of the most magnificent railway stations in the world, CSMT is a perfect blend of Victorian Gothic Revival architecture and traditional Indian elements. This UNESCO World Heritage Site serves as the headquarters of Central Railway and is an architectural marvel that attracts tourists from around the globe.",
                    specialties: [
                        "Historic Victorian Gothic architecture",
                        "UNESCO World Heritage Site since 2004",
                        "Busiest railway station in India",
                        "Iconic clock tower and dome",
                        "Heritage museum inside the station",
                        "Filming location for numerous Bollywood movies"
                    ],
                    facilities: [
                        "24/7 Medical Center",
                        "Food Courts & Restaurants",
                        "Shopping Complex",
                        "Tourist Information Center",
                        "Free WiFi",
                        "Wheelchair Accessibility",
                        "Parking Facilities",
                        "Waiting Lounges"
                    ],
                    nearbyAttractions: [
                        "Gateway of India (2 km)",
                        "Marine Drive (3 km)",
                        "Crawford Market (1 km)",
                        "Taj Mahal Palace Hotel (2 km)"
                    ],
                    funFacts: [
                        "Originally named Victoria Terminus after Queen Victoria",
                        "Takes 3 hours to clean the entire station",
                        "Has its own post office and telegraph office",
                        "The station's clock is synchronized with Greenwich Mean Time"
                    ]
                },
                "BGP": {
                    code: "BGP",
                    name: "Belagavi Railway Station",
                    city: "Belagavi",
                    state: "Karnataka",
                    zone: "South Western Railway",
                    category: "A",
                    platforms: 4,
                    elevation: 751,
                    coordinates: { lat: 15.8497, lng: 74.4977 },
                    established: 1901,
                    architecture: "Colonial British",
                    heritage: "Heritage Station",
                    dailyFootfall: 25000,
                    description: "Belagavi Railway Station serves as an important junction in North Karnataka, connecting the state to Maharashtra and Goa. Known for its colonial architecture and strategic location, it's a gateway to the Western Ghats and numerous tourist destinations.",
                    specialties: [
                        "Gateway to North Karnataka",
                        "Historic colonial architecture",
                        "Strategic border location (Karnataka-Maharashtra)",
                        "Hub for Western Ghats tourism",
                        "Traditional Belagavi specialties available",
                        "Cultural confluence point"
                    ],
                    facilities: [
                        "Tourist Information Center",
                        "Local Cuisine Food Stalls",
                        "Parking Facilities",
                        "Waiting Rooms",
                        "Medical First Aid",
                        "Book Stall",
                        "Tea Stalls",
                        "Local Transport Hub"
                    ],
                    nearbyAttractions: [
                        "Belagavi Fort (3 km)",
                        "Kapileshwar Temple (5 km)",
                        "Military Mahadev Temple (8 km)",
                        "Gokak Falls (60 km)",
                        "Dandeli Wildlife Sanctuary (80 km)"
                    ],
                    funFacts: [
                        "Originally built during British rule in 1901",
                        "Serves as border station between Karnataka and Maharashtra",
                        "Famous for Belagavi's special kunda (sweet dish)",
                        "Important stop for Goa-bound tourists"
                    ],
                    localSpecialties: [
                        "Belagavi Kunda (traditional sweet)",
                        "Jolada Rotti (sorghum flatbread)",
                        "Dharwad Peda (nearby specialty)",
                        "Local handloom textiles"
                    ]
                },
                "NDLS": {
                    code: "NDLS",
                    name: "New Delhi Railway Station",
                    city: "New Delhi",
                    state: "Delhi",
                    zone: "Northern Railway",
                    category: "A1",
                    platforms: 16,
                    elevation: 215,
                    coordinates: { lat: 28.6431, lng: 77.2197 },
                    established: 1926,
                    architecture: "Indo-Saracenic",
                    heritage: "National Heritage Monument",
                    dailyFootfall: 500000,
                    description: "New Delhi Railway Station is the primary railway station serving the National Capital Territory of Delhi. It's a major hub for both domestic and international tourists, offering world-class facilities and connecting to all major cities across India.",
                    specialties: [
                        "Main railway station of India's capital",
                        "Hub for luxury trains like Palace on Wheels",
                        "Modern amenities with heritage architecture",
                        "Major junction connecting all parts of India",
                        "Executive lounges and premium facilities",
                        "International tourist gateway"
                    ],
                    facilities: [
                        "Executive Lounges",
                        "International Tourist Bureau",
                        "Multi-cuisine Restaurants",
                        "Shopping Mall",
                        "Hotel Accommodation",
                        "Metro Connectivity",
                        "Airport Express Link",
                        "Conference Facilities"
                    ],
                    nearbyAttractions: [
                        "Red Fort (3 km)",
                        "India Gate (5 km)",
                        "Chandni Chowk (2 km)",
                        "Raj Ghat (4 km)",
                        "Connaught Place (2 km)"
                    ],
                    funFacts: [
                        "Handles over 300 trains daily",
                        "Has a dedicated international tourist booking counter",
                        "Features India's first air-conditioned railway station",
                        "Connected to Delhi Metro's Yellow Line"
                    ]
                },
                "TPTY": {
                    code: "TPTY",
                    name: "Tirupati Railway Station",
                    city: "Tirupati",
                    state: "Andhra Pradesh",
                    zone: "South Central Railway",
                    category: "A",
                    platforms: 8,
                    elevation: 182,
                    coordinates: { lat: 13.6288, lng: 79.4192 },
                    established: 1916,
                    architecture: "Traditional South Indian",
                    heritage: "Spiritual Heritage Station",
                    dailyFootfall: 75000,
                    description: "Tirupati Railway Station is the gateway to one of the world's most visited religious sites - the Tirumala Venkateswara Temple. The station serves millions of pilgrims annually and is designed to accommodate the spiritual needs of devotees from across the globe.",
                    specialties: [
                        "Gateway to Lord Venkateswara Temple",
                        "Major pilgrimage destination",
                        "Traditional temple architecture influence",
                        "Spiritual and religious tourism hub",
                        "Prasadam and religious items center",
                        "Cultural festivals and celebrations"
                    ],
                    facilities: [
                        "Pilgrimage Information Center",
                        "Temple Prasadam Counters",
                        "Religious Books Store",
                        "Dharamshala Booking",
                        "Medical Center",
                        "Waiting Halls",
                        "Food Courts",
                        "Parking Facilities"
                    ],
                    nearbyAttractions: [
                        "Tirumala Venkateswara Temple (22 km)",
                        "Sri Vari Museum (20 km)",
                        "Chandragiri Fort (12 km)",
                        "Talakona Waterfalls (50 km)",
                        "Horsley Hills (105 km)"
                    ],
                    funFacts: [
                        "Serves over 50,000 pilgrims daily during peak season",
                        "Special trains run during major festivals",
                        "Station has dedicated counters for temple prasadam",
                        "Major hub for South Indian pilgrimage circuit"
                    ],
                    localSpecialties: [
                        "Tirupati Laddu (temple prasadam)",
                        "Traditional South Indian meals",
                        "Religious artifacts and books",
                        "Handmade temple items"
                    ]
                }
            };

            // Find station by code (case-insensitive)
            const station = stationData[stationCode.toUpperCase()];
            
            if (!station) {
                // Try to find by name or city
                const stationByName = Object.values(stationData).find(s => 
                    s.name.toUpperCase().includes(stationCode.toUpperCase()) ||
                    s.city.toUpperCase().includes(stationCode.toUpperCase())
                );
                
                if (stationByName) {
                    return res.json({
                        success: true,
                        data: stationByName,
                        message: 'Station found by name/city match'
                    });
                }
                
                return res.status(404).json({ 
                    success: false, 
                    message: `Station with code '${stationCode}' not found` 
                });
            }

            res.json({
                success: true,
                data: station,
                message: 'Station details retrieved successfully'
            });

        } catch (error) {
            console.error('Error fetching station details:', error);
            res.status(500).json({ 
                success: false, 
                message: 'Error fetching station details',
                error: error.message 
            });
        }
    }

    static async getDropdownOptions(req, res) {
        try {
            // Try to get options from contact table (if it exists)
            try {
                const [options] = await pool.query(`
                    SELECT typeOfQuery 
                    FROM contact
                `);
                
                // Extract just the typeOfQuery values
                const optionList = options.map(row => row.typeOfQuery || row.typeOfQuery);
                
                return res.json({ options: optionList });
            } catch (contactError) {
                // Contact table might not exist, return default options
                console.log('Contact table not found, using default options:', contactError.message);
                return res.json({ 
                    options: [
                        'Ticket Booking',
                        'Cancellation',
                        'Refund',
                        'Train Schedule',
                        'Station Information',
                        'General Inquiry'
                    ] 
                });
            }

        } catch (error) {
            console.error('Error fetching dropdown options:', error);
            res.status(500).json({ 
                success: false, 
                message: 'Error fetching dropdown options',
                error: error.message 
            });
        }
    }

    static async getHelpline(req, res) {
        try {
            const { selectedOption } = req.params;
            
            if (!selectedOption) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Selected option is required' 
                });
            }

            try {
                const [helplineData] = await pool.query(`
                    SELECT HelpLineNumber 
                    FROM contact 
                    WHERE typeOfQuery = ?
                `, [selectedOption]);

                if (!helplineData || helplineData.length === 0) {
                    // Return a default helpline if not found
                    return res.json({ 
                        helpline: '1800-123-4567' 
                    });
                }

                res.json({ 
                    helpline: helplineData[0].HelpLineNumber || '1800-123-4567' 
                });
            } catch (contactError) {
                console.log('Contact table not found or error:', contactError.message);
                // Return default helpline
                return res.json({ 
                    helpline: '1800-123-4567' 
                });
            }

        } catch (error) {
            console.error('Error fetching helpline:', error);
            res.status(500).json({ 
                success: false, 
                message: 'Error fetching helpline',
                error: error.message 
            });
        }
    }

    // Update train details (admin only)
    static async updateTrain(req, res) {
        try {
            const { trainNumber } = req.params;
            const {
                name,
                origin,
                destination,
                arrival,
                departure,
                mon, tue, wed, thu, fri, sat, sun,
                "1A": fare_1ac,
                "2A": fare_2ac,
                "3A": fare_3ac,
                SL: fare_sl,
                General: fare_general
            } = req.body;

            // Check if train exists
            const [existingTrain] = await pool.execute(
                'SELECT train_number FROM trains WHERE train_number = ?',
                [trainNumber]
            );

            if (existingTrain.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Train not found'
                });
            }

            // Update train details
            await pool.execute(`
                UPDATE trains SET 
                    train_name = ?, source = ?, destination = ?,
                    departure_time = ?, arrival_time = ?,
                    monday = ?, tuesday = ?, wednesday = ?, thursday = ?, 
                    friday = ?, saturday = ?, sunday = ?,
                    fare_1ac = ?, fare_2ac = ?, fare_3ac = ?, fare_sl = ?, fare_general = ?,
                    updated_at = CURRENT_TIMESTAMP
                WHERE train_number = ?
            `, [
                name, origin, destination, departure, arrival,
                mon ? 1 : 0, tue ? 1 : 0, wed ? 1 : 0, thu ? 1 : 0, 
                fri ? 1 : 0, sat ? 1 : 0, sun ? 1 : 0,
                fare_1ac || 4000, fare_2ac || 3200, fare_3ac || 2200, 
                fare_sl || 1400, fare_general || 850,
                trainNumber
            ]);

            res.json({
                success: true,
                message: 'Train updated successfully',
                trainNumber: trainNumber
            });

        } catch (error) {
            console.error('Error updating train:', error);
            res.status(500).json({
                success: false,
                message: 'Error updating train in database',
                error: error.message
            });
        }
    }

    // Delete train from the system (admin only)
    static async deleteTrain(req, res) {
        try {
            const { trainNumber } = req.params;

            if (!trainNumber) {
                return res.status(400).json({
                    success: false,
                    message: 'Train number is required'
                });
            }

            // Check if train exists
            const [existingTrain] = await pool.execute(
                'SELECT train_number FROM trains WHERE train_number = ?',
                [trainNumber]
            );

            if (existingTrain.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Train not found'
                });
            }

            // Delete the train
            await pool.execute(
                'DELETE FROM trains WHERE train_number = ?',
                [trainNumber]
            );

            res.json({
                success: true,
                message: 'Train deleted successfully',
                trainNumber: trainNumber
            });

        } catch (error) {
            console.error('Error deleting train:', error);
            res.status(500).json({
                success: false,
                message: 'Error deleting train from database',
                error: error.message
            });
        }
    }

    // Add new train to the system
    static async addTrain(req, res) {
        try {
            const {
                number,
                name,
                origin,
                destination,
                arrival,
                departure,
                mon, tue, wed, thu, fri, sat, sun,
                "1A": fare_1ac,
                "2A": fare_2ac,
                "3A": fare_3ac,
                SL: fare_sl,
                General: fare_general
            } = req.body;

            // Validate required fields
            if (!number || !name || !origin || !destination || !departure || !arrival) {
                return res.status(400).json({
                    success: false,
                    message: 'Missing required fields: number, name, origin, destination, departure, arrival'
                });
            }

            // Check if train already exists
            const [existingTrain] = await pool.execute(
                'SELECT train_number FROM trains WHERE train_number = ?',
                [number]
            );

            if (existingTrain.length > 0) {
                return res.status(409).json({
                    success: false,
                    message: 'Train with this number already exists'
                });
            }

            // Insert new train (excluding id, created_at, updated_at as they have defaults)
            const [result] = await pool.execute(`
                INSERT INTO trains (
                    train_number, train_name, source, destination, 
                    departure_time, arrival_time,
                    monday, tuesday, wednesday, thursday, friday, saturday, sunday,
                    first_ac, second_ac, third_ac, sleeper, general,
                    available_seats,
                    fare_1ac, fare_2ac, fare_3ac, fare_sl, fare_general
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `, [
                number, name, origin, destination, departure, arrival,
                mon ? 1 : 0, tue ? 1 : 0, wed ? 1 : 0, thu ? 1 : 0, 
                fri ? 1 : 0, sat ? 1 : 0, sun ? 1 : 0,
                50, 100, 150, 200, 300, // Default seat counts (first_ac, second_ac, third_ac, sleeper, general)
                150, // available_seats
                fare_1ac || 4000, fare_2ac || 3200, fare_3ac || 2200, 
                fare_sl || 1400, fare_general || 850
            ]);

            res.status(201).json({
                success: true,
                message: 'Train added successfully',
                trainId: result.insertId,
                trainNumber: number
            });

        } catch (error) {
            console.error('Error adding train:', error);
            res.status(500).json({
                success: false,
                message: 'Error adding train to database',
                error: error.message
            });
        }
    }
}

module.exports = TrainController;
