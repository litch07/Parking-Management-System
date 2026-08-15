const db = require('../config/db');

const createZone = async (zone_name, capacity, zone_type) => {
    const [result] = await db.query(
        'INSERT INTO Parking_Zones (zone_name, capacity, zone_type) VALUES (?, ?, ?)',
        [zone_name, capacity || 0, zone_type]
    );
    return result.insertId;
};

const getZonesSummary = async () => {
    const query = `
        SELECT 
            z.zone_id, 
            z.zone_name, 
            z.capacity, 
            z.zone_type,
            COUNT(s.slot_id) AS total_slots,
            SUM(CASE WHEN s.status = 'available' THEN 1 ELSE 0 END) AS available,
            SUM(CASE WHEN s.status = 'occupied' THEN 1 ELSE 0 END) AS occupied,
            SUM(CASE WHEN s.status = 'reserved' THEN 1 ELSE 0 END) AS reserved,
            SUM(CASE WHEN s.status = 'maintenance' THEN 1 ELSE 0 END) AS maintenance
        FROM Parking_Zones z
        LEFT JOIN Parking_Slots s ON z.zone_id = s.zone_id
        GROUP BY z.zone_id
    `;
    const [rows] = await db.query(query);
    
    // Cast counts to integers since MySQL aggregate functions might return strings
    return rows.map(row => ({
        ...row,
        total_slots: parseInt(row.total_slots || 0, 10),
        available: parseInt(row.available || 0, 10),
        occupied: parseInt(row.occupied || 0, 10),
        reserved: parseInt(row.reserved || 0, 10),
        maintenance: parseInt(row.maintenance || 0, 10)
    }));
};

const getZoneByIdSummary = async (zone_id) => {
    const query = `
        SELECT 
            z.zone_id, 
            z.zone_name, 
            z.capacity, 
            z.zone_type,
            COUNT(s.slot_id) AS total_slots,
            SUM(CASE WHEN s.status = 'available' THEN 1 ELSE 0 END) AS available,
            SUM(CASE WHEN s.status = 'occupied' THEN 1 ELSE 0 END) AS occupied,
            SUM(CASE WHEN s.status = 'reserved' THEN 1 ELSE 0 END) AS reserved,
            SUM(CASE WHEN s.status = 'maintenance' THEN 1 ELSE 0 END) AS maintenance
        FROM Parking_Zones z
        LEFT JOIN Parking_Slots s ON z.zone_id = s.zone_id
        WHERE z.zone_id = ?
        GROUP BY z.zone_id
    `;
    const [rows] = await db.query(query, [zone_id]);
    if (rows.length === 0) return null;
    
    const row = rows[0];
    return {
        ...row,
        total_slots: parseInt(row.total_slots || 0, 10),
        available: parseInt(row.available || 0, 10),
        occupied: parseInt(row.occupied || 0, 10),
        reserved: parseInt(row.reserved || 0, 10),
        maintenance: parseInt(row.maintenance || 0, 10)
    };
};

const updateZone = async (zone_id, zone_name, capacity, zone_type) => {
    await db.query(
        'UPDATE Parking_Zones SET zone_name = ?, capacity = ?, zone_type = ? WHERE zone_id = ?',
        [zone_name, capacity, zone_type, zone_id]
    );
};

const deleteZone = async (zone_id) => {
    await db.query('DELETE FROM Parking_Zones WHERE zone_id = ?', [zone_id]);
};

// Also basic getZoneById without summary just in case
const getZoneById = async (zone_id) => {
    const [rows] = await db.query('SELECT * FROM Parking_Zones WHERE zone_id = ?', [zone_id]);
    return rows[0] || null;
};

module.exports = {
    createZone,
    getZonesSummary,
    getZoneByIdSummary,
    updateZone,
    deleteZone,
    getZoneById
};
