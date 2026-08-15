const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');

const register = async (req, res, next) => {
    try {
        const { name, email, password, role, phone } = req.body;

        // Basic validation
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Name, email, and password are required.' });
        }

        // Check if user already exists
        const existingUser = await userModel.findByEmail(email);
        if (existingUser) {
            return res.status(409).json({ message: 'Email is already registered.' });
        }

        // Hash password
        const saltRounds = 10;
        const password_hash = await bcrypt.hash(password, saltRounds);

        // Ensure role is valid (fallback to student if invalid or not provided)
        const allowedRoles = ['student', 'faculty', 'staff', 'visitor', 'admin'];
        const userRole = allowedRoles.includes(role) ? role : 'student';

        // Create user
        const userId = await userModel.createUser({
            name,
            email,
            password_hash,
            role: userRole,
            phone
        });

        // Generate JWT
        const token = jwt.sign(
            { user_id: userId, role: userRole },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        // Set HTTP-only cookie
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 24 * 60 * 60 * 1000 // 1 day
        });

        res.status(201).json({
            message: 'User registered successfully',
            user: {
                user_id: userId,
                name,
                email,
                role: userRole,
                phone
            }
        });
    } catch (error) {
        next(error);
    }
};

const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required.' });
        }

        const user = await userModel.findByEmail(email);
        if (!user) {
            return res.status(401).json({ message: 'Invalid email or password.' });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password_hash);
        if (!isPasswordValid) {
            return res.status(401).json({ message: 'Invalid email or password.' });
        }

        if (user.status === 'banned') {
            return res.status(403).json({ message: 'Your account has been banned. Please contact administration.' });
        }

        if (user.status === 'restricted') {
            return res.status(403).json({ message: 'Your account has been restricted. Please contact administration.' });
        }

        // Generate JWT
        const token = jwt.sign(
            { user_id: user.user_id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        // Set HTTP-only cookie
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 24 * 60 * 60 * 1000 // 1 day
        });

        res.status(200).json({
            message: 'Logged in successfully',
            user: {
                user_id: user.user_id,
                name: user.name,
                email: user.email,
                role: user.role,
                phone: user.phone
            }
        });
    } catch (error) {
        next(error);
    }
};

const getMe = async (req, res, next) => {
    try {
        // req.user is set by the auth middleware
        const userId = req.user.user_id;

        const user = await userModel.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }

        if (user.status === 'banned') {
            return res.status(403).json({ message: 'Your account has been banned.' });
        }

        if (user.status === 'restricted') {
            return res.status(403).json({ message: 'Your account has been restricted. Please contact administration.' });
        }

        res.status(200).json({ user });
    } catch (error) {
        next(error);
    }
};

const logout = async (req, res, next) => {
    try {
        res.clearCookie('token');
        res.status(200).json({ message: 'Logged out successfully' });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    register,
    login,
    getMe,
    logout
};
