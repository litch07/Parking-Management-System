const vehicleModel = require('../models/vehicleModel');

const createVehicle = async (req, res, next) => {
    try {
        const { license_plate, model, color, user_id } = req.body;
        
        if (!license_plate) {
            return res.status(400).json({ message: 'License plate is required.' });
        }

        let ownerId = req.user.user_id;
        
        if (req.user.role === 'admin' && user_id) {
            ownerId = user_id;
        }

        // Check if license plate is already registered
        const existingVehicle = await vehicleModel.getVehicleByLicensePlate(license_plate);
        if (existingVehicle) {
            return res.status(409).json({ message: 'Vehicle with this license plate already exists.' });
        }

        const vehicleId = await vehicleModel.createVehicle(ownerId, license_plate, model, color);
        
        res.status(201).json({ 
            message: 'Vehicle created successfully',
            vehicle: {
                vehicle_id: vehicleId,
                user_id: ownerId,
                license_plate,
                model,
                color
            }
        });
    } catch (error) {
        next(error);
    }
};

const getVehicles = async (req, res, next) => {
    try {
        if (req.user.role === 'admin') {
            const userIdFilter = req.query.user_id;
            const vehicles = await vehicleModel.getAllVehicles(userIdFilter);
            return res.status(200).json({ vehicles });
        } else {
            const vehicles = await vehicleModel.getVehiclesByUser(req.user.user_id);
            return res.status(200).json({ vehicles });
        }
    } catch (error) {
        next(error);
    }
};

const getVehicleById = async (req, res, next) => {
    try {
        const vehicleId = req.params.id;
        const vehicle = await vehicleModel.getVehicleById(vehicleId);
        
        if (!vehicle) {
            return res.status(404).json({ message: 'Vehicle not found.' });
        }

        // Enforce ownership
        if (vehicle.user_id !== req.user.user_id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access forbidden: you do not own this vehicle.' });
        }

        res.status(200).json({ vehicle });
    } catch (error) {
        next(error);
    }
};

const updateVehicle = async (req, res, next) => {
    try {
        const vehicleId = req.params.id;
        const { license_plate, model, color } = req.body;
        
        const vehicle = await vehicleModel.getVehicleById(vehicleId);
        
        if (!vehicle) {
            return res.status(404).json({ message: 'Vehicle not found.' });
        }

        // Enforce ownership
        if (vehicle.user_id !== req.user.user_id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access forbidden: you do not own this vehicle.' });
        }

        if (license_plate && license_plate !== vehicle.license_plate) {
            const existingVehicle = await vehicleModel.getVehicleByLicensePlate(license_plate);
            if (existingVehicle) {
                return res.status(409).json({ message: 'Vehicle with this license plate already exists.' });
            }
        }

        await vehicleModel.updateVehicle(
            vehicleId, 
            license_plate || vehicle.license_plate, 
            model || vehicle.model, 
            color || vehicle.color
        );

        res.status(200).json({ message: 'Vehicle updated successfully' });
    } catch (error) {
        next(error);
    }
};

const deleteVehicle = async (req, res, next) => {
    try {
        const vehicleId = req.params.id;
        
        const vehicle = await vehicleModel.getVehicleById(vehicleId);
        
        if (!vehicle) {
            return res.status(404).json({ message: 'Vehicle not found.' });
        }

        // Enforce ownership
        if (vehicle.user_id !== req.user.user_id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access forbidden: you do not own this vehicle.' });
        }

        // Manual check for active ties before allowing cascading delete
        const permitModel = require('../models/permitModel');
        const activePermits = await permitModel.getAllPermits(vehicleId, 'active');
        if (activePermits && activePermits.length > 0) {
            return res.status(409).json({ message: 'Cannot delete vehicle because it has an active permit.' });
        }

        const reservationModel = require('../models/reservationModel');
        const activeReservations = await reservationModel.getAll({ vehicle_id: vehicleId, status: 'active' });
        if (activeReservations && activeReservations.length > 0) {
            return res.status(409).json({ message: 'Cannot delete vehicle because it has active reservations.' });
        }

        const parkingRecordModel = require('../models/parkingRecordModel');
        const activeRecords = await parkingRecordModel.getAll({ vehicle_id: vehicleId, active: 'true' });
        if (activeRecords && activeRecords.length > 0) {
            return res.status(409).json({ message: 'Cannot delete vehicle because it is currently parked.' });
        }

        try {
            await vehicleModel.deleteVehicle(vehicleId);
            res.status(200).json({ message: 'Vehicle deleted successfully' });
        } catch (dbError) {
            // Fallback for any other constraint violations
            if (dbError.code === 'ER_ROW_IS_REFERENCED_2' || dbError.errno === 1451) {
                return res.status(409).json({ 
                    message: 'Cannot delete vehicle because it is linked to other active records.' 
                });
            }
            throw dbError;
        }

    } catch (error) {
        next(error);
    }
};

module.exports = {
    createVehicle,
    getVehicles,
    getVehicleById,
    updateVehicle,
    deleteVehicle
};
