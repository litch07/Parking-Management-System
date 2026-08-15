const db = require('../config/db');

// ---------------------------------------------------------------
// Transactional helpers — these accept a `conn` (connection from
// pool.getConnection()) so they run inside the caller's transaction.
// ---------------------------------------------------------------

/**
 * Check for an existing non-cancelled reservation that overlaps
 * the requested slot + date + time window.
 *
 * Uses the already-locked slot row (caller must have done
 * SELECT ... FOR UPDATE on Parking_Slots before calling this).
 */
const findConflict = async (conn, slotId, reservationDate, startTime, endTime) => {
    const [rows] = await conn.execute(
        `SELECT reservation_id, vehicle_id, start_time, end_time
         FROM Reservations
         WHERE slot_id = ?
           AND reservation_date = ?
           AND status != 'cancelled'
           AND start_time < ?
           AND end_time > ?`,
        [slotId, reservationDate, endTime, startTime]
    );
    return rows[0] || null; // null = no conflict
};

/**
 * Insert a new reservation row (inside a transaction).
 */
const create = async (conn, vehicleId, slotId, reservationDate, startTime, endTime) => {
    const [result] = await conn.execute(
        `INSERT INTO Reservations (vehicle_id, slot_id, reservation_date, start_time, end_time, status)
         VALUES (?, ?, ?, ?, ?, 'active')`,
        [vehicleId, slotId, reservationDate, startTime, endTime]
    );
    return result.insertId;
};

// ---------------------------------------------------------------
// Non-transactional queries — use the pool directly.
// ---------------------------------------------------------------

/**
 * Get all reservations (admin), with optional filters.
 */
const getAll = async (filters = {}) => {
    let query = `
        SELECT r.*, v.license_plate, v.user_id,
               ps.slot_number, pz.zone_name, pz.zone_type
        FROM Reservations r
        JOIN Vehicles v ON r.vehicle_id = v.vehicle_id
        JOIN Parking_Slots ps ON r.slot_id = ps.slot_id
        JOIN Parking_Zones pz ON ps.zone_id = pz.zone_id
        WHERE 1=1
    `;
    const params = [];

    if (filters.status) {
        query += ' AND r.status = ?';
        params.push(filters.status);
    }
    if (filters.vehicle_id) {
        query += ' AND r.vehicle_id = ?';
        params.push(filters.vehicle_id);
    }

    query += ' ORDER BY r.created_at DESC';

    const [rows] = await db.query(query, params);
    return rows;
};

/**
 * Get reservations for a specific user's vehicles, with optional filters.
 */
const getByUserId = async (userId, filters = {}) => {
    let query = `
        SELECT r.*, v.license_plate, v.user_id,
               ps.slot_number, pz.zone_name, pz.zone_type
        FROM Reservations r
        JOIN Vehicles v ON r.vehicle_id = v.vehicle_id
        JOIN Parking_Slots ps ON r.slot_id = ps.slot_id
        JOIN Parking_Zones pz ON ps.zone_id = pz.zone_id
        WHERE v.user_id = ?
    `;
    const params = [userId];

    if (filters.status) {
        query += ' AND r.status = ?';
        params.push(filters.status);
    }
    if (filters.vehicle_id) {
        query += ' AND r.vehicle_id = ?';
        params.push(filters.vehicle_id);
    }

    query += ' ORDER BY r.created_at DESC';

    const [rows] = await db.query(query, params);
    return rows;
};

/**
 * Get a single reservation by ID, including the vehicle's owner info.
 */
const getById = async (reservationId) => {
    const [rows] = await db.query(
        `SELECT r.*, v.license_plate, v.user_id,
                ps.slot_number, pz.zone_name, pz.zone_type
         FROM Reservations r
         JOIN Vehicles v ON r.vehicle_id = v.vehicle_id
         JOIN Parking_Slots ps ON r.slot_id = ps.slot_id
         JOIN Parking_Zones pz ON ps.zone_id = pz.zone_id
         WHERE r.reservation_id = ?`,
        [reservationId]
    );
    return rows[0] || null;
};

/**
 * Update a reservation's status (for cancel, complete, etc.).
 */
const updateStatus = async (reservationId, status) => {
    await db.query(
        'UPDATE Reservations SET status = ? WHERE reservation_id = ?',
        [status, reservationId]
    );
};

/**
 * Find an active reservation for a specific vehicle on a specific slot.
 * Used during check-in to honor an existing reservation.
 */
const findActiveForVehicleAndSlot = async (conn, vehicleId, slotId) => {
    const [rows] = await conn.execute(
        `SELECT reservation_id, reservation_date, start_time, end_time
         FROM Reservations
         WHERE vehicle_id = ?
           AND slot_id = ?
           AND status = 'active'
         ORDER BY reservation_date ASC, start_time ASC
         LIMIT 1`,
        [vehicleId, slotId]
    );
    return rows[0] || null;
};

module.exports = {
    findConflict,
    create,
    getAll,
    getByUserId,
    getById,
    updateStatus,
    findActiveForVehicleAndSlot
};
