const db = require('../config/db');

const createVehicle = async (userId, licensePlate, model, color) => {
    const [result] = await db.execute(
        'INSERT INTO Vehicles (user_id, license_plate, model, color) VALUES (?, ?, ?, ?)',
        [userId, licensePlate, model, color]
    );
    return result.insertId;
};

const getAllVehicles = async (userIdFilter = null) => {
    if (userIdFilter) {
        const [rows] = await db.execute('SELECT * FROM Vehicles WHERE user_id = ?', [userIdFilter]);
        return rows;
    }
    const [rows] = await db.execute('SELECT * FROM Vehicles');
    return rows;
};

const getVehiclesByUser = async (userId) => {
    const [rows] = await db.execute('SELECT * FROM Vehicles WHERE user_id = ?', [userId]);
    return rows;
};

const getVehicleById = async (vehicleId) => {
    const [rows] = await db.execute('SELECT * FROM Vehicles WHERE vehicle_id = ?', [vehicleId]);
    return rows[0];
};

const getVehicleByLicensePlate = async (licensePlate) => {
    const [rows] = await db.execute('SELECT * FROM Vehicles WHERE license_plate = ?', [licensePlate]);
    return rows[0];
};

const updateVehicle = async (vehicleId, licensePlate, model, color) => {
    await db.execute(
        'UPDATE Vehicles SET license_plate = ?, model = ?, color = ? WHERE vehicle_id = ?',
        [licensePlate, model, color, vehicleId]
    );
};

const deleteVehicle = async (vehicleId) => {
    await db.execute('DELETE FROM Vehicles WHERE vehicle_id = ?', [vehicleId]);
};

module.exports = {
    createVehicle,
    getAllVehicles,
    getVehiclesByUser,
    getVehicleById,
    getVehicleByLicensePlate,
    updateVehicle,
    deleteVehicle
};
