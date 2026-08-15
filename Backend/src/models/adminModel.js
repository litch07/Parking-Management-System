const db = require('../config/db');

const getAllUsers = async (roleFilter) => {
    let query = 'SELECT user_id, name, email, role, status, phone, created_at FROM Users';
    const params = [];
    
    if (roleFilter) {
        query += ' WHERE role = ?';
        params.push(roleFilter);
    }
    
    query += ' ORDER BY user_id ASC';
    
    const [rows] = await db.execute(query, params);
    return rows;
};

const updateUserStatus = async (userId, status) => {
    const query = 'UPDATE Users SET status = ? WHERE user_id = ?';
    const [result] = await db.execute(query, [status, userId]);
    return result.affectedRows > 0;
};

const updateUserRole = async (userId, role) => {
    const query = 'UPDATE Users SET role = ? WHERE user_id = ?';
    const [result] = await db.execute(query, [role, userId]);
    return result.affectedRows > 0;
};

const countAdmins = async () => {
    const query = "SELECT COUNT(*) as admin_count FROM Users WHERE role = 'admin' AND status = 'active'";
    const [rows] = await db.execute(query);
    return rows[0].admin_count;
};

module.exports = {
    getAllUsers,
    updateUserStatus,
    updateUserRole,
    countAdmins
};
