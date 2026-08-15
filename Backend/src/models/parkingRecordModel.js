const db = require('../config/db');

// ---------------------------------------------------------------
// Transactional helpers — accept a `conn` from pool.getConnection()
// ---------------------------------------------------------------

/**
 * Insert a new parking record (inside a transaction).
 * check_in defaults to NOW(), check_out and fee are NULL.
 */
const create = async (conn, vehicleId, slotId) => {
    const [result] = await conn.execute(
        `INSERT INTO Parking_Records (vehicle_id, slot_id, check_in, check_out, fee)
         VALUES (?, ?, NOW(), NULL, NULL)`,
        [vehicleId, slotId]
    );
    return result.insertId;
};

// ---------------------------------------------------------------
// Non-transactional queries — use the pool directly.
// ---------------------------------------------------------------

/**
 * Get a single record by ID, including vehicle owner and zone info.
 */
const getById = async (recordId) => {
    const [rows] = await db.query(
        `SELECT pr.*, v.license_plate, v.user_id,
                ps.slot_number, ps.zone_id,
                pz.zone_type, pz.zone_name
         FROM Parking_Records pr
         JOIN Vehicles v ON pr.vehicle_id = v.vehicle_id
         JOIN Parking_Slots ps ON pr.slot_id = ps.slot_id
         JOIN Parking_Zones pz ON ps.zone_id = pz.zone_id
         WHERE pr.record_id = ?`,
        [recordId]
    );
    return rows[0] || null;
};

/**
 * Get all records (admin), with optional filters.
 */
const getAll = async (filters = {}) => {
    let query = `
        SELECT pr.*, v.license_plate, v.user_id,
               ps.slot_number, pz.zone_type, pz.zone_name
        FROM Parking_Records pr
        JOIN Vehicles v ON pr.vehicle_id = v.vehicle_id
        JOIN Parking_Slots ps ON pr.slot_id = ps.slot_id
        JOIN Parking_Zones pz ON ps.zone_id = pz.zone_id
        WHERE 1=1
    `;
    const params = [];

    if (filters.vehicle_id) {
        query += ' AND pr.vehicle_id = ?';
        params.push(filters.vehicle_id);
    }
    if (filters.active === 'true') {
        query += ' AND pr.check_out IS NULL';
    }

    query += ' ORDER BY pr.check_in DESC';

    const [rows] = await db.query(query, params);
    return rows;
};

/**
 * Get records for a specific user's vehicles, with optional filters.
 */
const getByUserId = async (userId, filters = {}) => {
    let query = `
        SELECT pr.*, v.license_plate, v.user_id,
               ps.slot_number, pz.zone_type, pz.zone_name
        FROM Parking_Records pr
        JOIN Vehicles v ON pr.vehicle_id = v.vehicle_id
        JOIN Parking_Slots ps ON pr.slot_id = ps.slot_id
        JOIN Parking_Zones pz ON ps.zone_id = pz.zone_id
        WHERE v.user_id = ?
    `;
    const params = [userId];

    if (filters.vehicle_id) {
        query += ' AND pr.vehicle_id = ?';
        params.push(filters.vehicle_id);
    }
    if (filters.active === 'true') {
        query += ' AND pr.check_out IS NULL';
    }

    query += ' ORDER BY pr.check_in DESC';

    const [rows] = await db.query(query, params);
    return rows;
};

/**
 * Set check_out timestamp and calculated fee on a record.
 */
const updateCheckOut = async (recordId, fee) => {
    await db.query(
        'UPDATE Parking_Records SET check_out = NOW(), fee = ? WHERE record_id = ?',
        [fee, recordId]
    );
};

module.exports = {
    create,
    getById,
    getAll,
    getByUserId,
    updateCheckOut
};
