const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Create SQLite database
const dbPath = path.join(__dirname, '../database.sqlite');
const db = new sqlite3.Database(dbPath);

// Create tables
db.serialize(() => {
    // Create register table
    db.run(`CREATE TABLE IF NOT EXISTS register (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        username TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Create trains table with class-wise fares
    db.run(`CREATE TABLE IF NOT EXISTS trains (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        train_number TEXT UNIQUE NOT NULL,
        train_name TEXT NOT NULL,
        source TEXT NOT NULL,
        destination TEXT NOT NULL,
        departure_time TEXT NOT NULL,
        arrival_time TEXT NOT NULL,
        monday BOOLEAN DEFAULT 1,
        tuesday BOOLEAN DEFAULT 1,
        wednesday BOOLEAN DEFAULT 1,
        thursday BOOLEAN DEFAULT 1,
        friday BOOLEAN DEFAULT 1,
        saturday BOOLEAN DEFAULT 1,
        sunday BOOLEAN DEFAULT 1,
        first_ac INTEGER DEFAULT 0,
        second_ac INTEGER DEFAULT 0,
        third_ac INTEGER DEFAULT 0,
        sleeper INTEGER DEFAULT 0,
        general INTEGER DEFAULT 0,
        available_seats INTEGER DEFAULT 100,
        fare_1ac DECIMAL(10, 2) DEFAULT 0.00,
        fare_2ac DECIMAL(10, 2) DEFAULT 0.00,
        fare_3ac DECIMAL(10, 2) DEFAULT 0.00,
        fare_sl DECIMAL(10, 2) DEFAULT 0.00,
        fare_general DECIMAL(10, 2) DEFAULT 0.00,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Insert sample train data with class-wise fares
    const trainData = [
        // [train_number, train_name, source, destination, departure_time, arrival_time, first_ac, second_ac, third_ac, sleeper, general, available_seats, fare_1ac, fare_2ac, fare_3ac, fare_sl, fare_general]
        ['12301', 'Rajdhani Express', 'Delhi', 'Mumbai', '16:55:00', '08:30:00', 50, 100, 200, 500, 1000, 150, 3500.00, 2200.00, 1450.00, 750.00, 350.00],
        ['12302', 'Rajdhani Express', 'Mumbai', 'Delhi', '16:55:00', '08:30:00', 50, 100, 200, 500, 1000, 120, 3500.00, 2200.00, 1450.00, 750.00, 350.00],
        ['12309', 'Rajdhani Express', 'Delhi', 'Bangalore', '20:50:00', '06:00:00', 50, 100, 200, 500, 1000, 180, 4200.00, 2650.00, 1750.00, 850.00, 420.00],
        ['12310', 'Rajdhani Express', 'Bangalore', 'Delhi', '20:50:00', '06:00:00', 50, 100, 200, 500, 1000, 200, 4200.00, 2650.00, 1750.00, 850.00, 420.00],
        ['12951', 'Mumbai Rajdhani', 'Mumbai', 'Delhi', '17:00:00', '08:35:00', 50, 100, 200, 500, 1000, 160, 3650.00, 2300.00, 1520.00, 780.00, 380.00],
        ['12307', 'Belagavi Special Express', 'Belagavi', 'Mumbai', '14:30:00', '22:45:00', 30, 80, 150, 400, 800, 140, 2800.00, 1750.00, 1150.00, 650.00, 280.00],
        // New trains with class-wise fares
        ['12127', 'Pune Express', 'Mumbai', 'Pune', '07:15:00', '10:30:00', 20, 60, 120, 300, 600, 180, 1800.00, 1150.00, 750.00, 450.00, 180.00],
        ['12128', 'Pune Express', 'Pune', 'Mumbai', '18:45:00', '22:00:00', 20, 60, 120, 300, 600, 160, 1800.00, 1150.00, 750.00, 450.00, 180.00],
        ['12603', 'Hyderabad Express', 'Chennai', 'Hyderabad', '21:45:00', '07:30:00', 30, 80, 150, 400, 800, 200, 3200.00, 2000.00, 1320.00, 680.00, 320.00],
        ['12604', 'Hyderabad Express', 'Hyderabad', 'Chennai', '21:45:00', '07:30:00', 30, 80, 150, 400, 800, 190, 3200.00, 2000.00, 1320.00, 680.00, 320.00],
        ['12785', 'Tirupati Express', 'Chennai', 'Tirupati', '06:30:00', '10:15:00', 15, 40, 80, 200, 400, 220, 1520.00, 950.00, 620.00, 380.00, 150.00],
        ['12786', 'Tirupati Express', 'Tirupati', 'Chennai', '17:30:00', '21:15:00', 15, 40, 80, 200, 400, 210, 1520.00, 950.00, 620.00, 380.00, 150.00],
        ['11029', 'Koyna Express', 'Mumbai', 'Miraj', '22:30:00', '06:45:00', 10, 30, 60, 150, 300, 170, 2100.00, 1320.00, 870.00, 420.00, 210.00],
        ['11030', 'Koyna Express', 'Miraj', 'Mumbai', '22:30:00', '06:45:00', 10, 30, 60, 150, 300, 160, 2100.00, 1320.00, 870.00, 420.00, 210.00],
        ['12759', 'Charminar Express', 'Hyderabad', 'Chennai', '17:35:00', '06:00:00', 25, 70, 140, 350, 700, 180, 2950.00, 1850.00, 1220.00, 620.00, 295.00],
        ['12760', 'Charminar Express', 'Chennai', 'Hyderabad', '08:15:00', '20:40:00', 25, 70, 140, 350, 700, 190, 2950.00, 1850.00, 1220.00, 620.00, 295.00]
    ];

    const stmt = db.prepare(`INSERT OR IGNORE INTO trains 
        (train_number, train_name, source, destination, departure_time, arrival_time, first_ac, second_ac, third_ac, sleeper, general, available_seats, fare_1ac, fare_2ac, fare_3ac, fare_sl, fare_general) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    
    trainData.forEach(train => {
        stmt.run(train);
    });
    stmt.finalize();

    // Create booking tables
    db.run(`CREATE TABLE IF NOT EXISTS passengerDetails (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT NOT NULL,
        trainNumber TEXT NOT NULL,
        bookID TEXT NOT NULL,
        pname TEXT NOT NULL,
        page INTEGER NOT NULL,
        pgender TEXT NOT NULL,
        pclass TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS bookingFare (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT NOT NULL,
        bookID TEXT UNIQUE NOT NULL,
        trainNumber TEXT NOT NULL,
        seatsBooked INTEGER NOT NULL,
        coach TEXT NOT NULL,
        fare DECIMAL(10, 2) NOT NULL,
        from_station TEXT,
        to_station TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS userBooking (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT NOT NULL,
        bookID TEXT UNIQUE NOT NULL,
        journeyDate DATE NOT NULL,
        seatsBooked INTEGER DEFAULT 1,
        cancellation_status TEXT DEFAULT 'ACTIVE' CHECK(cancellation_status IN ('ACTIVE', 'CANCELLED', 'REFUNDED')),
        cancellation_date DATETIME NULL,
        cancellation_reason TEXT NULL,
        refund_amount DECIMAL(10, 2) DEFAULT 0.00,
        refund_status TEXT NULL CHECK(refund_status IN ('PENDING', 'PROCESSED', 'FAILED')),
        refund_transaction_id TEXT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Create payments table
    db.run(`CREATE TABLE IF NOT EXISTS payments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        bookID TEXT NOT NULL,
        email TEXT NOT NULL,
        paymentId TEXT UNIQUE NOT NULL,
        paymentMethod TEXT NOT NULL,
        amount DECIMAL(10, 2) NOT NULL,
        status TEXT DEFAULT 'PENDING',
        transactionDetails TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (bookID) REFERENCES userBooking(bookID)
    )`);

    // Create cancellation policy table
    db.run(`CREATE TABLE IF NOT EXISTS cancellation_policy (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        hours_before_departure INTEGER NOT NULL,
        cancellation_charge_percentage DECIMAL(5, 2) NOT NULL,
        description TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Insert default cancellation policy
    const policyData = [
        [48, 10.00, 'More than 48 hours before departure - 10% cancellation charge'],
        [24, 25.00, '24-48 hours before departure - 25% cancellation charge'],
        [12, 50.00, '12-24 hours before departure - 50% cancellation charge'],
        [4, 75.00, '4-12 hours before departure - 75% cancellation charge'],
        [0, 100.00, 'Less than 4 hours before departure - No refund']
    ];

    const policyStmt = db.prepare(`INSERT OR IGNORE INTO cancellation_policy 
        (hours_before_departure, cancellation_charge_percentage, description) 
        VALUES (?, ?, ?)`);
    
    policyData.forEach(policy => {
        policyStmt.run(policy);
    });
    policyStmt.finalize();

    // Create cancellation log table
    db.run(`CREATE TABLE IF NOT EXISTS cancellation_log (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        bookID TEXT NOT NULL,
        email TEXT NOT NULL,
        original_fare DECIMAL(10, 2) NOT NULL,
        cancellation_charge DECIMAL(10, 2) NOT NULL,
        refund_amount DECIMAL(10, 2) NOT NULL,
        cancellation_reason TEXT,
        cancelled_by TEXT NOT NULL,
        cancelled_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (bookID) REFERENCES userBooking(bookID)
    )`);

    // Add payment columns to bookingFare table
    db.run(`ALTER TABLE bookingFare ADD COLUMN paymentStatus TEXT DEFAULT 'PENDING'`, (err) => {
        if (err && !err.message.includes('duplicate column')) {
            console.log('Note: paymentStatus column may already exist');
        }
    });
    
    db.run(`ALTER TABLE bookingFare ADD COLUMN paymentId TEXT`, (err) => {
        if (err && !err.message.includes('duplicate column')) {
            console.log('Note: paymentId column may already exist');
        }
    });

    // Add missing columns to bookingFare table
    db.run(`ALTER TABLE bookingFare ADD COLUMN from_station TEXT`, (err) => {
        if (err && !err.message.includes('duplicate column')) {
            console.log('Note: from_station column may already exist');
        }
    });
    
    db.run(`ALTER TABLE bookingFare ADD COLUMN to_station TEXT`, (err) => {
        if (err && !err.message.includes('duplicate column')) {
            console.log('Note: to_station column may already exist');
        }
    });

    // Create refund log table for tracking refund processing
    db.run(`CREATE TABLE IF NOT EXISTS refund_log (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        bookID TEXT NOT NULL,
        email TEXT NOT NULL,
        refund_amount DECIMAL(10, 2) NOT NULL,
        transaction_id TEXT NOT NULL,
        status TEXT NOT NULL CHECK(status IN ('SUCCESS', 'FAILED', 'PENDING')),
        processed_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        processed_by TEXT,
        notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (bookID) REFERENCES userBooking(bookID)
    )`);

    // Add refund processing date column to userBooking table
    db.run(`ALTER TABLE userBooking ADD COLUMN refund_processed_date DATETIME`, (err) => {
        if (err && !err.message.includes('duplicate column')) {
            console.log('Note: refund_processed_date column may already exist');
        }
    });

    // Create vacancy table for seat availability tracking
    db.run(`CREATE TABLE IF NOT EXISTS vacancy (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        trainNumber TEXT UNIQUE NOT NULL,
        class1A INTEGER DEFAULT 0,
        class2A INTEGER DEFAULT 0,
        class3A INTEGER DEFAULT 0,
        sleeper INTEGER DEFAULT 0,
        general INTEGER DEFAULT 0,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Initialize vacancy data for existing trains
    db.run(`INSERT OR IGNORE INTO vacancy (trainNumber, class1A, class2A, class3A, sleeper, general)
            SELECT train_number, 0, 0, 0, 0, 0 FROM trains`, (err) => {
        if (err) {
            console.log('Note: Vacancy initialization may have failed:', err.message);
        }
    });

    // Create admins table
    db.run(`CREATE TABLE IF NOT EXISTS admins (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT DEFAULT 'admin',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Create user_activity_log table for tracking user activities
    db.run(`CREATE TABLE IF NOT EXISTS user_activity_log (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        email TEXT NOT NULL,
        activity_type TEXT NOT NULL,
        activity_description TEXT,
        ip_address TEXT,
        user_agent TEXT,
        metadata TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Create user_queries table for storing user queries/complaints
    db.run(`CREATE TABLE IF NOT EXISTS user_queries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        username TEXT NOT NULL,
        email TEXT NOT NULL,
        query_type TEXT NOT NULL,
        message TEXT,
        status TEXT DEFAULT 'PENDING',
        response TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Create indexes for better performance
    db.run(`CREATE INDEX IF NOT EXISTS idx_train_locations_train_number ON train_locations(train_number)`, (err) => {
        if (err && !err.message.includes('no such table')) {
            // Ignore if table doesn't exist
        }
    });
    db.run(`CREATE INDEX IF NOT EXISTS idx_train_locations_last_updated ON train_locations(last_updated)`, (err) => {
        if (err && !err.message.includes('no such table')) {
            // Ignore if table doesn't exist
        }
    });
    db.run(`CREATE INDEX IF NOT EXISTS idx_admins_email ON admins(email)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_admins_username ON admins(username)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_user_activity_user_id ON user_activity_log(user_id)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_user_activity_email ON user_activity_log(email)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_user_activity_type ON user_activity_log(activity_type)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_user_activity_created ON user_activity_log(created_at)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_user_queries_email ON user_queries(email)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_user_queries_status ON user_queries(status)`);
});

// Generate default admin password hash and insert default admin (after tables are created)
const bcrypt = require('bcryptjs');
const defaultAdminPassword = bcrypt.hashSync('admin123', 10);

db.run(`INSERT OR IGNORE INTO admins (username, email, password_hash, role) 
        VALUES (?, ?, ?, ?)`, 
        ['admin', 'admin@routerover.com', defaultAdminPassword, 'admin'], (err) => {
    if (err && !err.message.includes('UNIQUE constraint')) {
        console.log('Note: Default admin may already exist:', err.message);
    } else {
        console.log('Default admin account ready (username: admin, password: admin123)');
    }
});

// Create a pool-like interface to match MySQL2
const pool = {
    execute: (query, params = []) => {
        return new Promise((resolve, reject) => {
            if (query.trim().toUpperCase().startsWith('SELECT')) {
                db.all(query, params, (err, rows) => {
                    if (err) reject(err);
                    else resolve([rows]);
                });
            } else {
                db.run(query, params, function(err) {
                    if (err) reject(err);
                    else resolve([{ insertId: this.lastID, affectedRows: this.changes }]);
                });
            }
        });
    },
    query: (query, params = []) => {
        return pool.execute(query, params);
    }
};

module.exports = pool;