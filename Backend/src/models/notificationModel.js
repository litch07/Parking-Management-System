const db = require('../config/db');

const createNotification = async (userId, title, message) => {
    const query = `
        INSERT INTO Notifications (user_id, title, message)
        VALUES (?, ?, ?)
    `;
    const [result] = await db.execute(query, [userId, title, message]);
    return result.insertId;
};

const getNotificationsByUserId = async (userId, isRead) => {
    let query = 'SELECT * FROM Notifications WHERE user_id = ?';
    const params = [userId];

    if (isRead !== undefined) {
        query += ' AND is_read = ?';
        params.push(isRead === 'true' ? 1 : 0);
    }

    query += ' ORDER BY created_at DESC';

    const [rows] = await db.execute(query, params);
    return rows;
};

const markAsRead = async (notificationId, userId) => {
    const query = 'UPDATE Notifications SET is_read = 1 WHERE noti_id = ? AND user_id = ?';
    const [result] = await db.execute(query, [notificationId, userId]);
    return result.affectedRows > 0;
};

const getExpiringPermits = async () => {
    // Find active permits expiring in the next 7 days
    const query = `
        SELECT p.permit_id, p.expiry_date, p.vehicle_id, v.user_id, v.license_plate
        FROM Permits p
        JOIN Vehicles v ON p.vehicle_id = v.vehicle_id
        WHERE p.status = 'active'
          AND p.expiry_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 7 DAY)
    `;
    const [rows] = await db.execute(query);
    return rows;
};

// Check if a notification already exists for an expiring permit (simple heuristic: title matches)
const hasNotificationForPermit = async (userId, licensePlate) => {
    const query = `
        SELECT noti_id FROM Notifications
        WHERE user_id = ? AND title = 'Permit Expiring Soon' AND message LIKE ?
        LIMIT 1
    `;
    const [rows] = await db.execute(query, [userId, `%${licensePlate}%`]);
    return rows.length > 0;
};

module.exports = {
    createNotification,
    getNotificationsByUserId,
    markAsRead,
    getExpiringPermits,
    hasNotificationForPermit
};
