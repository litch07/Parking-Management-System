const db = require('../config/db');

const createSlot = async (zone_id, slot_number, status = 'available') => {
    const [result] = await db.query(
        'INSERT INTO Parking_Slots (zone_id, slot_number, status) VALUES (?, ?, ?)',
        [zone_id, slot_number, status]
    );
    return result.insertId;
};

const getSlots = async (zone_id, status) => {
    let query = 'SELECT * FROM Parking_Slots WHERE 1=1';
    const params = [];
    
    if (zone_id) {
        query += ' AND zone_id = ?';
        params.push(zone_id);
    }
    
    if (status) {
        query += ' AND status = ?';
        params.push(status);
    }
    
    const [rows] = await db.query(query, params);
    return rows;
};

const getSlotById = async (slot_id) => {
    const [rows] = await db.query('SELECT * FROM Parking_Slots WHERE slot_id = ?', [slot_id]);
    return rows[0] || null;
};

const updateSlot = async (slot_id, zone_id, slot_number, status) => {
    await db.query(
        'UPDATE Parking_Slots SET zone_id = ?, slot_number = ?, status = ? WHERE slot_id = ?',
        [zone_id, slot_number, status, slot_id]
    );
};

const deleteSlot = async (slot_id) => {
    await db.query('DELETE FROM Parking_Slots WHERE slot_id = ?', [slot_id]);
};

/**
 * Compute TRUE availability for all slots in a zone for a specific
 * date + time window.
 *
 * A slot is "available" if ALL of the following are true:
 *   1. status IS NOT 'maintenance'
 *   2. No overlapping active Reservation exists on that slot for the
 *      requested date/time window
 *   3. No open Parking_Record (check_out IS NULL) exists on that slot
 *
 * Returns every slot in the zone with an `is_available` boolean flag.
 */
const getAvailableSlots = async (zoneId, date, startTime, endTime) => {
    const [rows] = await db.query(
        `SELECT
            ps.slot_id,
            ps.slot_number,
            ps.status,
            -- Flag: is there an overlapping active reservation?
            EXISTS (
                SELECT 1 FROM Reservations r
                WHERE r.slot_id = ps.slot_id
                  AND r.reservation_date = ?
                  AND r.status = 'active'
                  AND r.start_time < ?
                  AND r.end_time > ?
            ) AS has_reservation_conflict,
            -- Flag: is there an open parking record (vehicle currently parked)?
            EXISTS (
                SELECT 1 FROM Parking_Records pr
                WHERE pr.slot_id = ps.slot_id
                  AND pr.check_out IS NULL
            ) AS has_open_record
         FROM Parking_Slots ps
         WHERE ps.zone_id = ?
         ORDER BY ps.slot_number ASC`,
        [date, endTime, startTime, zoneId]
    );

    return rows.map(row => ({
        slot_id: row.slot_id,
        slot_number: row.slot_number,
        status: row.status,
        has_reservation_conflict: !!row.has_reservation_conflict,
        has_open_record: !!row.has_open_record,
        is_available: row.status !== 'maintenance'
                      && !row.has_reservation_conflict
                      && !row.has_open_record
    }));
};

module.exports = {
    createSlot,
    getSlots,
    getSlotById,
    updateSlot,
    deleteSlot,
    getAvailableSlots
};
