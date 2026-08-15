const fineModel = require('../models/fineModel');
const vehicleModel = require('../models/vehicleModel');
const { createNotification } = require('../utils/notify');

const issueFine = async (req, res, next) => {
    try {
        const { vehicle_id, violation_type, amount, record_id } = req.body;
        if (!vehicle_id || !violation_type || amount === undefined) {
            return res.status(400).json({ message: 'vehicle_id, violation_type, and amount are required.' });
        }

        const vehicle = await vehicleModel.getVehicleById(vehicle_id);
        if (!vehicle) {
            return res.status(404).json({ message: 'Vehicle not found.' });
        }

        const issue_date = new Date().toISOString().split('T')[0];
        const fineId = await fineModel.issueFine({
            record_id,
            vehicle_id,
            violation_type,
            amount,
            issue_date
        });

        await createNotification(
            vehicle.user_id,
            'Fine Issued',
            `A fine of ${amount} BDT has been issued for vehicle ${vehicle.license_plate}. Violation: ${violation_type}.`
        );

        res.status(201).json({ message: 'Fine issued successfully.', fine_id: fineId });
    } catch (err) {
        next(err);
    }
};

const getFines = async (req, res, next) => {
    try {
        const { payment_status, vehicle_id } = req.query;
        if (req.user.role === 'admin' || req.user.role === 'staff') {
            const fines = await fineModel.getAllFines({ payment_status, vehicle_id });
            return res.json({ fines });
        }

        // For non-admin users, fetch fines for their vehicles only
        const userVehicles = await vehicleModel.getVehiclesByUser(req.user.user_id);
        const vehicleIds = userVehicles.map(v => v.vehicle_id);
        if (vehicleIds.length === 0) {
            return res.json({ fines: [] });
        }
        
        let fines = await fineModel.getFinesByVehicleIds(vehicleIds);
        
        if (payment_status) {
            fines = fines.filter(f => f.payment_status === payment_status);
        }
        if (vehicle_id) {
            fines = fines.filter(f => f.vehicle_id === parseInt(vehicle_id));
        }

        res.json({ fines });
    } catch (err) {
        next(err);
    }
};

const getFineById = async (req, res, next) => {
    try {
        const fine = await fineModel.getFineById(req.params.id);
        if (!fine) {
            return res.status(404).json({ message: 'Fine not found.' });
        }

        if (req.user.role !== 'admin' && req.user.role !== 'staff') {
            const vehicle = await vehicleModel.getVehicleById(fine.vehicle_id);
            if (!vehicle || vehicle.user_id !== req.user.user_id) {
                return res.status(403).json({ message: 'Access forbidden.' });
            }
        }

        res.json({ fine });
    } catch (err) {
        next(err);
    }
};

const updateFine = async (req, res, next) => {
    try {
        const { amount, violation_type } = req.body;
        const updated = await fineModel.updateFine(req.params.id, { amount, violation_type });
        if (!updated) {
            return res.status(404).json({ message: 'Fine not found.' });
        }
        res.json({ message: 'Fine updated successfully.' });
    } catch (err) {
        next(err);
    }
};

module.exports = {
    issueFine,
    getFines,
    getFineById,
    updateFine
};
