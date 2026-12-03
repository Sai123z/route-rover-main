const pool = require('./config/db');
const bcrypt = require('bcryptjs');

async function createAdmin() {
    try {
        // Check if admin exists
        const [existing] = await pool.execute(
            'SELECT * FROM admins WHERE email = ?',
            ['admin@routerover.com']
        );

        if (existing && existing.length > 0) {
            console.log('Admin already exists');
            // Update password to ensure it's correct
            const hashedPassword = bcrypt.hashSync('admin123', 10);
            await pool.execute(
                'UPDATE admins SET password_hash = ? WHERE email = ?',
                [hashedPassword, 'admin@routerover.com']
            );
            console.log('Admin password updated');
        } else {
            // Create admin
            const hashedPassword = bcrypt.hashSync('admin123', 10);
            await pool.execute(
                'INSERT INTO admins (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
                ['admin', 'admin@routerover.com', hashedPassword, 'admin']
            );
            console.log('Admin created successfully');
        }
        
        console.log('Admin credentials:');
        console.log('Email: admin@routerover.com');
        console.log('Password: admin123');
        process.exit(0);
    } catch (error) {
        console.error('Error creating admin:', error);
        process.exit(1);
    }
}

createAdmin();

