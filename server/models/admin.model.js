const pool = require('../config/db');

class Admin {
    static async findByEmail(email) {
        const [rows] = await pool.execute(
            'SELECT * FROM admins WHERE email = ?',
            [email]
        );
        return rows[0];
    }

    static async findByUsername(username) {
        const [rows] = await pool.execute(
            'SELECT * FROM admins WHERE username = ?',
            [username]
        );
        return rows[0];
    }

    static async findById(id) {
        const [rows] = await pool.execute(
            'SELECT id, username, email, role, created_at FROM admins WHERE id = ?',
            [id]
        );
        return rows[0];
    }

    static async create({ username, email, password }) {
        const bcrypt = require('bcryptjs');
        const hashedPassword = await bcrypt.hash(password, 10);
        const [result] = await pool.execute(
            'INSERT INTO admins (username, email, password_hash) VALUES (?, ?, ?)',
            [username, email, hashedPassword]
        );
        return { id: result.insertId, username, email };
    }
}

module.exports = Admin;

