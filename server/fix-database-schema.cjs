const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Connect to the existing database
const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

console.log('🔧 Fixing database schema...');

db.serialize(() => {
    // First, check if the columns exist
    db.all("PRAGMA table_info(trains)", (err, columns) => {
        if (err) {
            console.error('Error checking table info:', err);
            return;
        }
        
        console.log('Current columns:', columns.map(col => col.name));
        
        const existingColumns = columns.map(col => col.name);
        const requiredColumns = ['fare_1ac', 'fare_2ac', 'fare_3ac', 'fare_sl', 'fare_general'];
        
        // Add missing columns
        requiredColumns.forEach(column => {
            if (!existingColumns.includes(column)) {
                console.log(`Adding column: ${column}`);
                db.run(`ALTER TABLE trains ADD COLUMN ${column} DECIMAL(10, 2) DEFAULT 0.00`, (err) => {
                    if (err) {
                        console.error(`Error adding column ${column}:`, err);
                    } else {
                        console.log(`✅ Added column: ${column}`);
                    }
                });
            } else {
                console.log(`✅ Column ${column} already exists`);
            }
        });
        
        // Update existing trains with class-wise fares
        setTimeout(() => {
            console.log('🔄 Updating train fares...');
            
            const fareUpdates = [
                // [train_number, fare_1ac, fare_2ac, fare_3ac, fare_sl, fare_general]
                ['12301', 3500.00, 2200.00, 1450.00, 750.00, 350.00],
                ['12302', 3500.00, 2200.00, 1450.00, 750.00, 350.00],
                ['12309', 4200.00, 2650.00, 1750.00, 850.00, 420.00],
                ['12310', 4200.00, 2650.00, 1750.00, 850.00, 420.00],
                ['12951', 3650.00, 2300.00, 1520.00, 780.00, 380.00],
                ['12307', 2800.00, 1750.00, 1150.00, 650.00, 280.00],
                ['12127', 1800.00, 1150.00, 750.00, 450.00, 180.00],
                ['12128', 1800.00, 1150.00, 750.00, 450.00, 180.00],
                ['12603', 3200.00, 2000.00, 1320.00, 680.00, 320.00],
                ['12604', 3200.00, 2000.00, 1320.00, 680.00, 320.00],
                ['12785', 1520.00, 950.00, 620.00, 380.00, 150.00],
                ['12786', 1520.00, 950.00, 620.00, 380.00, 150.00],
                ['11029', 2100.00, 1320.00, 870.00, 420.00, 210.00],
                ['11030', 2100.00, 1320.00, 870.00, 420.00, 210.00],
                ['12759', 2950.00, 1850.00, 1220.00, 620.00, 295.00],
                ['12760', 2950.00, 1850.00, 1220.00, 620.00, 295.00]
            ];
            
            const stmt = db.prepare(`UPDATE trains SET 
                fare_1ac = ?, fare_2ac = ?, fare_3ac = ?, fare_sl = ?, fare_general = ? 
                WHERE train_number = ?`);
            
            fareUpdates.forEach(([trainNumber, fare1ac, fare2ac, fare3ac, fareSl, fareGeneral]) => {
                stmt.run([fare1ac, fare2ac, fare3ac, fareSl, fareGeneral, trainNumber], (err) => {
                    if (err) {
                        console.error(`Error updating fares for train ${trainNumber}:`, err);
                    } else {
                        console.log(`✅ Updated fares for train ${trainNumber}`);
                    }
                });
            });
            
            stmt.finalize(() => {
                console.log('🎉 Database schema fix completed!');
                db.close();
            });
        }, 1000);
    });
});