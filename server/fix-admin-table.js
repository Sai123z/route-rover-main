const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

// Drop existing admins table if it exists with wrong structure
db.run('DROP TABLE IF EXISTS admins', (err) => {
    if (err) {
        console.error('Error dropping table:', err);
        process.exit(1);
    }
    
    console.log('Dropped old admins table');
    
    // Create new admins table with correct structure
    db.run(`CREATE TABLE IF NOT EXISTS admins (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT DEFAULT 'admin',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
        if (err) {
            console.error('Error creating table:', err);
            process.exit(1);
        }
        
        console.log('Created new admins table');
        
        // Insert default admin
        const bcrypt = require('bcryptjs');
        const hashedPassword = bcrypt.hashSync('admin123', 10);
        
        db.run(`INSERT INTO admins (username, email, password_hash, role) 
                VALUES (?, ?, ?, ?)`, 
                ['admin', 'admin@routerover.com', hashedPassword, 'admin'], (err) => {
            if (err) {
                console.error('Error inserting admin:', err);
                process.exit(1);
            }
            
            console.log('Admin account created successfully!');
            console.log('Email: admin@routerover.com');
            console.log('Password: admin123');
            
            db.close((err) => {
                if (err) {
                    console.error('Error closing database:', err);
                }
                process.exit(0);
            });
        });
    });
});

