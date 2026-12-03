const jwt = require('jsonwebtoken');
const Admin = require('../models/admin.model');

const JWT_SECRET = 'your_jwt_secret_key'; // Should match the one in auth.controller.js

const adminAuth = async (req, res, next) => {
    try {
        // Get token from header
        const authHeader = req.headers.authorization;
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ 
                success: false,
                message: 'No token provided, authorization denied' 
            });
        }

        const token = authHeader.substring(7); // Remove 'Bearer ' prefix

        // Verify token
        const decoded = jwt.verify(token, JWT_SECRET);

        // Check if user has admin role
        if (decoded.role !== 'admin') {
            return res.status(403).json({ 
                success: false,
                message: 'Access denied. Admin privileges required.' 
            });
        }

        // Verify admin exists
        const admin = await Admin.findById(decoded.adminId);
        if (!admin) {
            return res.status(401).json({ 
                success: false,
                message: 'Admin not found' 
            });
        }

        // Attach admin info to request
        req.admin = admin;
        req.adminId = decoded.adminId;
        next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ 
                success: false,
                message: 'Invalid token' 
            });
        }
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ 
                success: false,
                message: 'Token expired' 
            });
        }
        console.error('Admin auth middleware error:', error);
        res.status(500).json({ 
            success: false,
            message: 'Server error during authentication' 
        });
    }
};

module.exports = adminAuth;

