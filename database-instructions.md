# Database Setup Instructions

## Current Status
✅ Backend server running on http://localhost:5000
✅ Frontend server running on http://localhost:5173
❌ Database connection needs setup

## Database Setup Options

### Option 1: If you know your MySQL root password
1. Update the password in `server/config/db.js`:
   ```javascript
   const pool = mysql.createPool({
       host: 'localhost',
       user: 'root',
       password: 'YOUR_PASSWORD_HERE', // Add your password
       database: 'user_auth',
       // ... rest of config
   });
   ```

2. Run the database setup:
   ```bash
   cd server
   node setup-database.js
   ```

### Option 2: If you don't have a MySQL root password set
1. Try connecting to MySQL without password:
   ```bash
   mysql -u root
   ```

2. If that works, run:
   ```bash
   cd server
   node setup-database.js
   ```

### Option 3: Reset MySQL root password (if needed)
1. Stop MySQL service
2. Start MySQL with skip-grant-tables
3. Connect and reset password
4. Restart MySQL normally

### Option 4: Use MySQL Workbench or phpMyAdmin
1. Open MySQL Workbench or phpMyAdmin
2. Import the `complete_database_setup.sql` file
3. This will create all necessary tables and data

## Verify Database Setup
Once the database is set up, restart the backend server:
```bash
# Stop the current backend (Ctrl+C in the terminal)
# Then restart:
cd server
npm start
```

The backend should show "Database connected successfully" message.

## Test the Application
1. Open http://localhost:5173 in your browser
2. Try registering a new user
3. Try logging in
4. Search for trains
5. Make a booking

## Troubleshooting
- If you see database connection errors, check the password in `server/config/db.js`
- Make sure MySQL service is running
- Check that the database `user_auth` exists
- Verify all tables are created by running the SQL setup script