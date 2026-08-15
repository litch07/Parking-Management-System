const db = require('../config/db');

const createPermit = async (vehicleId, permitType, issueDate, expiryDate, status) => {
    const [result] = await db.execute(
        'INSERT INTO Permits (vehicle_id, permit_type, issue_date, expiry_date, status) VALUES (?, ?, ?, ?, ?)',
        [vehicleId, permitType, issueDate, expiryDate, status]
    );
    return result.insertId;
};

const getPermitById = async (permitId) => {
    const [rows] = await db.execute(
        `SELECT p.*, v.user_id 
         FROM Permits p
         JOIN Vehicles v ON p.vehicle_id = v.vehicle_id
         WHERE p.permit_id = ?`, 
        [permitId]
    );
    return rows[0];
};

const updatePermitStatus = async (permitId, status) => {
    await db.execute('UPDATE Permits SET status = ? WHERE permit_id = ?', [status, permitId]);
};

const updatePermitExpiry = async (permitId, expiryDate) => {
    await db.execute('UPDATE Permits SET expiry_date = ? WHERE permit_id = ?', [expiryDate, permitId]);
};

const getAllPermits = async (vehicleIdFilter, statusFilter) => {
    let query = `
        SELECT p.*, v.user_id 
        FROM Permits p
        JOIN Vehicles v ON p.vehicle_id = v.vehicle_id
        WHERE 1=1
    `;
    const params = [];

    if (vehicleIdFilter) {
        query += ' AND p.vehicle_id = ?';
        params.push(vehicleIdFilter);
    }
    
    if (statusFilter) {
        query += ' AND p.status = ?';
        params.push(statusFilter);
    }

    const [rows] = await db.execute(query, params);
    return rows;
};

const getPermitsByUser = async (userId) => {
    const [rows] = await db.execute(
        `SELECT p.* 
         FROM Permits p
         JOIN Vehicles v ON p.vehicle_id = v.vehicle_id
         WHERE v.user_id = ?`,
        [userId]
    );
    return rows;
};

module.exports = {
    createPermit,
    getPermitById,
    updatePermitStatus,
    updatePermitExpiry,
    getAllPermits,
    getPermitsByUser
};
