const pool = require('../config/db');

class QueryController {
    // Submit a query
    static async submitQuery(req, res) {
        try {
            const { query_type, message, username, email, user_id } = req.body;
            
            if (!query_type || !message || !username || !email) {
                return res.status(400).json({ 
                    success: false,
                    message: 'Missing required fields' 
                });
            }

            await pool.execute(`
                INSERT INTO user_queries (user_id, username, email, query_type, message, status)
                VALUES (?, ?, ?, ?, ?, 'PENDING')
            `, [user_id || null, username, email, query_type, message]);

            res.json({
                success: true,
                message: 'Query submitted successfully'
            });
        } catch (error) {
            console.error('Error submitting query:', error);
            res.status(500).json({ 
                success: false,
                message: 'Error submitting query',
                error: error.message 
            });
        }
    }

    // Get all queries (for admin)
    static async getAllQueries(req, res) {
        try {
            const [queries] = await pool.execute(`
                SELECT 
                    id,
                    user_id,
                    username,
                    email,
                    query_type,
                    message,
                    status,
                    response,
                    created_at,
                    updated_at
                FROM user_queries
                ORDER BY created_at DESC
            `);

            res.json({
                success: true,
                queries: queries,
                total: queries.length
            });
        } catch (error) {
            console.error('Error fetching queries:', error);
            res.status(500).json({ 
                success: false,
                message: 'Error fetching queries',
                error: error.message 
            });
        }
    }

    // Update query status/response
    static async updateQuery(req, res) {
        try {
            const { id } = req.params;
            const { status, response } = req.body;

            await pool.execute(`
                UPDATE user_queries 
                SET status = ?, response = ?, updated_at = CURRENT_TIMESTAMP
                WHERE id = ?
            `, [status || 'PENDING', response || null, id]);

            res.json({
                success: true,
                message: 'Query updated successfully'
            });
        } catch (error) {
            console.error('Error updating query:', error);
            res.status(500).json({ 
                success: false,
                message: 'Error updating query',
                error: error.message 
            });
        }
    }
}

module.exports = QueryController;

