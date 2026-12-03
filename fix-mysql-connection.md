# Fix MySQL Connection Issue

## Problem
The application can't connect to MySQL because the root user requires a password, but the config is set to use no password.

## Quick Solutions (Try in order)

### Solution 1: Try common default passwords
Try these common MySQL default passwords:
- Empty password (already tried)
- `root`
- `password`
- `admin`
- `mysql`

### Solution 2: Use MySQL Command Line Client
1. Open Command Prompt as Administrator
2. Try: `mysql -u root -p`
3. When prompted for password, try the passwords above

### Solution 3: Reset MySQL Root Password
1. Stop MySQL service:
   ```cmd
   net stop MySQL80
   ```

2. Start MySQL in safe mode:
   ```cmd
   mysqld --skip-grant-tables --skip-networking
   ```

3. In a new command prompt:
   ```cmd
   mysql -u root
   ```

4. Reset password:
   ```sql
   USE mysql;
   UPDATE user SET authentication_string=PASSWORD('') WHERE User='root';
   FLUSH PRIVILEGES;
   EXIT;
   ```

5. Restart MySQL normally:
   ```cmd
   net start MySQL80
   ```

### Solution 4: Use MySQL Workbench
1. Open MySQL Workbench
2. Create a new connection with root user
3. If it asks for password, try the common passwords above
4. Once connected, import the `complete_database_setup.sql` file

## After fixing MySQL connection:
1. Update `server/config/db.js` with the correct password
2. Restart the backend server
3. Test registration/login