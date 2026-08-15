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

module.exports = {
    createSlot,
    getSlots,
    getSlotById,
    updateSlot,
    deleteSlot
};
