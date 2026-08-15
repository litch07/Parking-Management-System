const db = require('../config/db');

const paymentModel = {
    createPayment: async (paymentData) => {
        const { user_id, record_id, fine_id, amount, pay_method, receipt_no } = paymentData;
        const query = `
            INSERT INTO Payments (user_id, record_id, fine_id, amount, pay_method, receipt_no)
            VALUES (?, ?, ?, ?, ?, ?)
        `;
        const [result] = await db.execute(query, [user_id, record_id || null, fine_id || null, amount, pay_method, receipt_no]);
        return result.insertId;
    },

    getAllPayments: async (filters = {}) => {
        let query = `SELECT * FROM Payments WHERE 1=1`;
        const params = [];
        if (filters.user_id) {
            query += ` AND user_id = ?`;
            params.push(filters.user_id);
        }
        query += ` ORDER BY payment_date DESC`;
        const [rows] = await db.execute(query, params);
        return rows;
    },

    getPaymentById: async (paymentId) => {
        const [rows] = await db.execute('SELECT * FROM Payments WHERE payment_id = ?', [paymentId]);
        return rows[0];
    }
};

module.exports = paymentModel;
