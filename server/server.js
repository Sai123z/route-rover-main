const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const pool = require('./config/db'); // Add pool import at the top
const AuthController = require('./controllers/auth.controller');
const TrainController = require('./controllers/train.controller');
const ContactController = require('./controllers/contact.controller');
const trainRoutes = require('./routes/train.routes');
const bookingRoutes = require('./routes/booking.routes');
const aiRoutes = require('./routes/ai.routes');
const paymentRoutes = require('./routes/payment.routes');
const cancellationRoutes = require('./routes/cancellation.routes');
const adminRoutes = require('./routes/admin.routes');
const queryRoutes = require('./routes/query.routes');
const refundScheduler = require('./services/refundScheduler');

const app = express();
const PORT = process.env.PORT || 5000;

// CORS configuration
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    const allowedOrigins = [
      'http://localhost:3000', 
      'http://127.0.0.1:3000',
      'http://localhost:5000',
      'http://127.0.0.1:5000',
      'http://localhost:5173',
      'http://127.0.0.1:5173',
      'http://localhost:5174',
      'http://127.0.0.1:5174'
    ];
    
    if (allowedOrigins.indexOf(origin) !== -1 || !origin) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'cache-control'],
  credentials: true,
  preflightContinue: false,
  optionsSuccessStatus: 204
};

// Middleware
app.use(cors(corsOptions));
app.options('*', cors(corsOptions)); // Enable preflight for all routes
app.use(bodyParser.json());

// Log all requests
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.originalUrl}`);
  next();
});

// API Routes
app.use('/api/trains', trainRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/cancellations', cancellationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/queries', queryRoutes);

// Debug: Log all registered routes
console.log('Registered routes:');
console.log('  - /api/trains/*');
console.log('  - /api/bookings/*');
console.log('  - /api/ai/*');
console.log('  - /api/payments/*');
console.log('  - /api/cancellations/*');
console.log('  - /api/admin/*');
console.log('  - /api/register (POST)');
console.log('  - /api/login (POST)');

// Auth Routes
app.post('/api/register', AuthController.register);
app.post('/api/login', AuthController.login);

// Test route
app.get('/', (req, res) => {
    res.json({ 
        status: 'success',
        message: 'RouteRover API is running',
        endpoints: {
            auth: {
                register: 'POST /api/register',
                login: 'POST /api/login'
            },
            trains: {
                search: 'GET /api/trains?searchOption=...&from=...&to=...',
                getAll: 'GET /api/trains/all'
            },
            getUserBooking: 'GET /api/get-user-booking?email=...'
        }
    });
});

// User booking fetch route
app.get('/api/get-user-booking', async (req, res) => {
    try {
        const { email } = req.query;
        
        if (!email) {
            return res.status(400).json({ 
                success: false, 
                message: 'Email is required' 
            });
        }

        // Get user bookings with cancellation status
        const [bookings] = await pool.execute(`
            SELECT bookID, journeyDate, cancellation_status, cancellation_date, 
                   cancellation_reason, refund_amount, refund_status, refund_transaction_id
            FROM userBooking 
            WHERE email = ?
        `, [email]);

        if (!bookings || bookings.length === 0) {
            return res.json([]);
        }

        // Get detailed booking information
        const detailedBookings = await Promise.all(bookings.map(async (booking) => {
            const bookID = booking.bookID;
            
            // Get booking fare details
            const [fareDetails] = await pool.execute(`
                SELECT trainNumber, seatsBooked, coach, fare 
                FROM bookingFare 
                WHERE bookID = ?
            `, [bookID]);
            
            // Get passenger details
            const [passengers] = await pool.execute(`
                SELECT pname, page, pgender, pclass 
                FROM passengerDetails 
                WHERE bookID = ?
            `, [bookID]);
            
            // Get train details
            let trainData = null;
            if (fareDetails && fareDetails.length > 0) {
                const trainNumber = fareDetails[0].trainNumber;
                const [trainInfo] = await pool.execute(`
                    SELECT train_number, train_name, source, destination, departure_time, arrival_time 
                    FROM trains 
                    WHERE train_number = ?
                `, [trainNumber]);
                
                if (trainInfo && trainInfo.length > 0) {
                    trainData = {
                        number: trainInfo[0].train_number,
                        name: trainInfo[0].train_name,
                        origin: trainInfo[0].source,
                        destination: trainInfo[0].destination,
                        departure: trainInfo[0].departure_time,
                        arrival: trainInfo[0].arrival_time
                    };
                }
            }
            
            return {
                bookID: booking.bookID,
                journeyDate: booking.journeyDate,
                cancellation_status: booking.cancellation_status || 'ACTIVE',
                cancellation_date: booking.cancellation_date,
                cancellation_reason: booking.cancellation_reason,
                refund_amount: booking.refund_amount,
                refund_status: booking.refund_status,
                refund_transaction_id: booking.refund_transaction_id,
                trainNumber: fareDetails?.[0]?.trainNumber || null,
                seatsBooked: fareDetails?.[0]?.seatsBooked || 0,
                coach: fareDetails?.[0]?.coach || null,
                fare: fareDetails?.[0]?.fare || 0,
                passengers: passengers || [],
                trainData: trainData
            };
        }));

        res.json(detailedBookings);
    } catch (error) {
        console.error('Error fetching user bookings:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching user bookings',
            error: error.message 
        });
    }
});

// Find hotels route
app.post('/find_hotels', TrainController.findHotels);

// Legacy train search endpoint (for admin)
app.post('/search_train', async (req, res) => {
    try {
        const { number } = req.body;
        if (!number) {
            return res.status(400).json({ success: false, message: 'Train number is required' });
        }
        
        // Get train details
        const [trains] = await pool.execute(`
            SELECT 
                train_number, train_name, source as origin, destination,
                departure_time, arrival_time
            FROM trains 
            WHERE train_number = ?
        `, [number]);
        
        if (trains.length === 0) {
            return res.status(404).json({ success: false, message: 'Train not found' });
        }
        
        const train = trains[0];
        
        // Create mock route data for admin
        const routeData = {
            trainNumber: train.train_number,
            stop1: 'Junction A',
            stop2: 'Central Station',
            stop3: 'Main Terminal',
            stop4: null,
            stop5: null,
            stop6: null,
            position: train.origin // Default current position
        };
        
        res.json({
            success: true,
            trainList: {
                name: train.train_name,
                origin: train.origin,
                destination: train.destination,
                departure: train.departure_time,
                arrival: train.arrival_time
            },
            route: routeData
        });
        
    } catch (error) {
        console.error('Error searching train:', error);
        res.status(500).json({ success: false, message: 'Error searching train' });
    }
});

// Set train position endpoint (for admin)
app.post('/setpos', async (req, res) => {
    try {
        const { number, currPos } = req.body;
        
        if (!number || !currPos) {
            return res.status(400).json({ 
                success: false, 
                message: 'Train number and current position are required' 
            });
        }
        
        // For now, we'll just return success as we don't have a live tracking table
        // In a real system, you'd update a train_positions table
        console.log(`Setting train ${number} position to: ${currPos}`);
        
        res.json({
            success: true,
            message: 'Train position updated successfully',
            trainNumber: number,
            position: currPos
        });
        
    } catch (error) {
        console.error('Error setting train position:', error);
        res.status(500).json({ success: false, message: 'Error setting train position' });
    }
});

// Stations routes
app.get('/stations', TrainController.getAllStations);
app.get('/stations/:stationCode', TrainController.getStationDetails);

// Contact/Helpline routes
app.get('/dropdown_options', ContactController.getDropdownOptions);
app.get('/get_helpline/:option', ContactController.getHelpline);

// Test booking route (for debugging)
app.get('/api/bookings/test', (req, res) => {
    res.json({ success: true, message: 'Booking routes are working!' });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ 
        success: false, 
        message: 'Endpoint not found' 
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ 
        success: false, 
        message: 'Something went wrong!',
        error: process.env.NODE_ENV === 'development' ? err.message : {}
    });
});

// Start server
const server = app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    
    // Start the refund processing scheduler
    console.log('Starting refund processing scheduler...');
    refundScheduler.start();
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
    console.error('UNHANDLED REJECTION! 💥 Shutting down...');
    console.error(err);
    server.close(() => {
        process.exit(1);
    });
});

module.exports = app;
