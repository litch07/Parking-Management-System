const paymentModel = require('../models/paymentModel');
const fineModel = require('../models/fineModel');
const db = require('../config/db');
const crypto = require('crypto');

const processPayment = async (req, res, next) => {
    try {
        const { record_id, fine_id, pay_method } = req.body;

        if ((record_id && fine_id) || (!record_id && !fine_id)) {
            return res.status(400).json({ message: 'Provide exactly one of record_id or fine_id.' });
        }

        if (!pay_method) {
            return res.status(400).json({ message: 'pay_method is required.' });
        }

        let amount = 0;
        let isFinePaid = false;

        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            if (fine_id) {
                // Paying a fine
                const [fines] = await connection.execute('SELECT * FROM Fines WHERE fine_id = ? FOR UPDATE', [fine_id]);
                const fine = fines[0];

                if (!fine) {
                    await connection.rollback();
                    return res.status(404).json({ message: 'Fine not found.' });
                }

                // Ownership check first (Security: don't leak status to unauthorized users)
                if (req.user.role !== 'admin' && req.user.role !== 'staff') {
                    const [vehicles] = await connection.execute('SELECT * FROM Vehicles WHERE vehicle_id = ?', [fine.vehicle_id]);
                    if (!vehicles[0] || vehicles[0].user_id !== req.user.user_id) {
                        await connection.rollback();
                        return res.status(403).json({ message: 'Access forbidden.' });
                    }
                }

                if (fine.payment_status === 'paid') {
                    await connection.rollback();
                    return res.status(409).json({ message: 'Fine is already paid.' });
                }

                amount = fine.amount;
                // Mark fine as paid
                await connection.execute(`UPDATE Fines SET payment_status = 'paid' WHERE fine_id = ?`, [fine_id]);
            } else {
                // Paying a record fee
                const [records] = await connection.execute('SELECT * FROM Parking_Records WHERE record_id = ? FOR UPDATE', [record_id]);
                const record = records[0];

                if (!record) {
                    await connection.rollback();
                    return res.status(404).json({ message: 'Record not found.' });
                }

                // Ownership check first
                if (req.user.role !== 'admin' && req.user.role !== 'staff') {
                    const [vehicles] = await connection.execute('SELECT * FROM Vehicles WHERE vehicle_id = ?', [record.vehicle_id]);
                    if (!vehicles[0] || vehicles[0].user_id !== req.user.user_id) {
                        await connection.rollback();
                        return res.status(403).json({ message: 'Access forbidden.' });
                    }
                }

                if (record.payment_status === 'paid') {
                    await connection.rollback();
                    return res.status(409).json({ message: 'Fee for this record is already paid.' });
                }
                
                if (record.fee === null) {
                    await connection.rollback();
                    return res.status(409).json({ message: 'Record is not checked out yet, no fee to pay.' });
                }

                amount = record.fee;
                // Mark record fee as paid
                await connection.execute(`UPDATE Parking_Records SET payment_status = 'paid' WHERE record_id = ?`, [record_id]);
            }

            // Generate receipt_no: PREFIX + TIMESTAMP + RANDOM
            const prefix = fine_id ? 'FN' : 'PR';
            const timestamp = Date.now();
            const random = Math.floor(1000 + Math.random() * 9000);
            const receipt_no = `${prefix}-${timestamp}-${random}`;

            // Record payment
            const query = `
                INSERT INTO Payments (user_id, record_id, fine_id, amount, pay_method, receipt_no)
                VALUES (?, ?, ?, ?, ?, ?)
            `;
            const [result] = await connection.execute(query, [
                req.user.user_id,
                record_id || null,
                fine_id || null,
                amount,
                pay_method,
                receipt_no
            ]);

            await connection.commit();
            res.status(201).json({ message: 'Payment successful.', payment_id: result.insertId, receipt_no });
        } catch (err) {
            await connection.rollback();
            throw err;
        } finally {
            connection.release();
        }

    } catch (err) {
        next(err);
    }
};

const getPayments = async (req, res, next) => {
    try {
        const { user_id } = req.query;
        if (req.user.role === 'admin' || req.user.role === 'staff') {
            const payments = await paymentModel.getAllPayments({ user_id });
            return res.json({ payments });
        }

        const payments = await paymentModel.getAllPayments({ user_id: req.user.user_id });
        res.json({ payments });
    } catch (err) {
        next(err);
    }
};

const getPaymentById = async (req, res, next) => {
    try {
        const payment = await paymentModel.getPaymentById(req.params.id);
        if (!payment) {
            return res.status(404).json({ message: 'Payment not found.' });
        }

        if (req.user.role !== 'admin' && req.user.role !== 'staff') {
            if (payment.user_id !== req.user.user_id) {
                return res.status(403).json({ message: 'Access forbidden.' });
            }
        }

        res.json({ payment });
    } catch (err) {
        next(err);
    }
};

module.exports = {
    processPayment,
    getPayments,
    getPaymentById
};
