const db = require('../config/db');

const findByEmail = async (email) => {
    const [rows] = await db.execute('SELECT * FROM Users WHERE email = ?', [email]);
    return rows[0];
};

const findById = async (id) => {
    const [rows] = await db.execute('SELECT user_id, name, email, role, status, phone, created_at, updated_at FROM Users WHERE user_id = ?', [id]);
    return rows[0];
};

const createUser = async (userData) => {
    const { name, email, password_hash, role, phone } = userData;
    // Default to 'student' if no role provided
    const userRole = role || 'student'; 
    const [result] = await db.execute(
        'INSERT INTO Users (name, email, password_hash, role, phone) VALUES (?, ?, ?, ?, ?)',
        [name, email, password_hash, userRole, phone || null]
    );
    return result.insertId;
};

module.exports = {
    findByEmail,
    findById,
    createUser
};
