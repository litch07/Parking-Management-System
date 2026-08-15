const adminModel = require('../models/adminModel');
const userModel = require('../models/userModel');

const getUsers = async (req, res, next) => {
    try {
        const { role } = req.query;
        const users = await adminModel.getAllUsers(role);
        res.json({ users });
    } catch (err) {
        next(err);
    }
};

const updateUserStatus = async (req, res, next) => {
    try {
        const userId = req.params.id;
        const { status } = req.body;
        
        if (!['active', 'banned', 'restricted'].includes(status)) {
            return res.status(400).json({ message: "Invalid status. Must be 'active', 'banned', or 'restricted'." });
        }
        
        // Prevent banning oneself to avoid accidental lockouts
        if (parseInt(userId) === req.user.user_id && status === 'banned') {
            return res.status(403).json({ message: "You cannot ban yourself." });
        }

        const success = await adminModel.updateUserStatus(userId, status);
        if (!success) {
            return res.status(404).json({ message: 'User not found.' });
        }
        
        res.json({ message: `User status updated to ${status}.` });
    } catch (err) {
        next(err);
    }
};

const updateUserRole = async (req, res, next) => {
    try {
        const userId = req.params.id;
        const { role } = req.body;
        
        if (!['student', 'faculty', 'staff', 'visitor', 'admin'].includes(role)) {
            return res.status(400).json({ message: "Invalid role." });
        }
        
        // Safeguard against self-demotion lockout
        if (parseInt(userId) === req.user.user_id && role !== 'admin') {
            const adminCount = await adminModel.countAdmins();
            // If this user is the only admin, block demotion
            if (adminCount <= 1) {
                return res.status(403).json({ 
                    message: "Cannot demote yourself. You are the only active admin. Promote another user to admin first." 
                });
            }
        }

        const success = await adminModel.updateUserRole(userId, role);
        if (!success) {
            return res.status(404).json({ message: 'User not found.' });
        }
        
        res.json({ message: `User role updated to ${role}.` });
    } catch (err) {
        next(err);
    }
};

module.exports = {
    getUsers,
    updateUserStatus,
    updateUserRole
};
