const db = require('../config/db');

const fineModel = {
    issueFine: async (fineData) => {
        const { record_id, vehicle_id, violation_type, amount, issue_date } = fineData;
        const query = `
            INSERT INTO Fines (record_id, vehicle_id, violation_type, amount, issue_date)
            VALUES (?, ?, ?, ?, ?)
        `;
        const [result] = await db.execute(query, [record_id || null, vehicle_id, violation_type, amount, issue_date]);
        return result.insertId;
    },

    getFinesByVehicleIds: async (vehicleIds) => {
        if (!vehicleIds || vehicleIds.length === 0) return [];
        const placeholders = vehicleIds.map(() => '?').join(',');
        const query = `SELECT * FROM Fines WHERE vehicle_id IN (${placeholders}) ORDER BY issue_date DESC`;
        const [rows] = await db.query(query, vehicleIds);
        return rows;
    },

    getAllFines: async (filters = {}) => {
        let query = `SELECT * FROM Fines WHERE 1=1`;
        const params = [];

        if (filters.payment_status) {
            query += ` AND payment_status = ?`;
            params.push(filters.payment_status);
        }
        if (filters.vehicle_id) {
            query += ` AND vehicle_id = ?`;
            params.push(filters.vehicle_id);
        }

        query += ` ORDER BY issue_date DESC`;
        const [rows] = await db.execute(query, params);
        return rows;
    },

    getFineById: async (fineId) => {
        const [rows] = await db.execute('SELECT * FROM Fines WHERE fine_id = ?', [fineId]);
        return rows[0];
    },

    updateFine: async (fineId, updateData) => {
        const { amount, violation_type } = updateData;
        const query = `UPDATE Fines SET amount = ?, violation_type = ? WHERE fine_id = ?`;
        const [result] = await db.execute(query, [amount, violation_type, fineId]);
        return result.affectedRows > 0;
    },

    markAsPaid: async (fineId) => {
        const [result] = await db.execute(`UPDATE Fines SET payment_status = 'paid' WHERE fine_id = ?`, [fineId]);
        return result.affectedRows > 0;
    }
};

module.exports = fineModel;
