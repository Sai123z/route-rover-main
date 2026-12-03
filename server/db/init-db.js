const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Database configuration
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'user_auth',
    multipleStatements: true // Allow multiple SQL statements
};

// SQL to create trains table
const createTableSQL = `
    CREATE TABLE IF NOT EXISTS trains (
        id INT AUTO_INCREMENT PRIMARY KEY,
        train_number VARCHAR(20) NOT NULL UNIQUE,
        train_name VARCHAR(100) NOT NULL,
        origin VARCHAR(50) NOT NULL,
        destination VARCHAR(50) NOT NULL,
        departure_time TIME NOT NULL,
        arrival_time TIME NOT NULL,
        monday BOOLEAN DEFAULT true,
        tuesday BOOLEAN DEFAULT true,
        wednesday BOOLEAN DEFAULT true,
        thursday BOOLEAN DEFAULT true,
        friday BOOLEAN DEFAULT true,
        saturday BOOLEAN DEFAULT true,
        sunday BOOLEAN DEFAULT true,
        first_ac INT DEFAULT 0,
        second_ac INT DEFAULT 0,
        third_ac INT DEFAULT 0,
        sleeper INT DEFAULT 0,
        general INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    );

    -- Insert sample data
    INSERT IGNORE INTO trains 
    (train_number, train_name, origin, destination, departure_time, arrival_time, first_ac, second_ac, third_ac, sleeper, general) VALUES
    ('12301', 'Rajdhani Express', 'Delhi', 'Mumbai', '16:55:00', '08:30:00', 50, 100, 200, 500, 1000),
    ('12302', 'Rajdhani Express', 'Mumbai', 'Delhi', '16:55:00', '08:30:00', 50, 100, 200, 500, 1000),
    ('12309', 'Rajdhani Express', 'Delhi', 'Bangalore', '20:50:00', '06:00:00', 50, 100, 200, 500, 1000),
    ('12310', 'Rajdhani Express', 'Bangalore', 'Delhi', '20:50:00', '06:00:00', 50, 100, 200, 500, 1000),
    ('12951', 'Mumbai Rajdhani', 'Mumbai', 'Delhi', '17:00:00', '08:35:00', 50, 100, 200, 500, 1000),
    ('12952', 'Mumbai Rajdhani', 'Delhi', 'Mumbai', '16:40:00', '08:15:00', 50, 100, 200, 500, 1000),
    ('12953', 'Mumbai Rajdhani', 'Mumbai', 'Delhi', '17:15:00', '09:10:00', 50, 100, 200, 500, 1000),
    ('12954', 'Mumbai Rajdhani', 'Delhi', 'Mumbai', '16:40:00', '08:40:00', 50, 100, 200, 500, 1000),
    ('12213', 'Duronto Express', 'Mumbai', 'Delhi', '23:25:00', '16:40:00', 50, 100, 200, 500, 1000),
    ('12214', 'Duronto Express', 'Delhi', 'Mumbai', '23:25:00', '16:40:00', 50, 100, 200, 500, 1000);
`;

async function initializeDatabase() {
    let connection;
    try {
        // Connect to MySQL server without specifying the database
        connection = await mysql.createConnection({
            host: dbConfig.host,
            user: dbConfig.user,
            password: dbConfig.password
        });

        // Create database if it doesn't exist
        await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\`;`);
        
        // Switch to the database
        await connection.query(`USE \`${dbConfig.database}\`;`);
        
        // Create tables and insert sample data
        console.log('Creating trains table and inserting sample data...');
        await connection.query(createTableSQL);
        
        console.log('Database initialized successfully!');
    } catch (error) {
        console.error('Error initializing database:', error);
        process.exit(1);
    } finally {
        if (connection) await connection.end();
    }
}

// Run the initialization
initializeDatabase().then(() => process.exit(0));
