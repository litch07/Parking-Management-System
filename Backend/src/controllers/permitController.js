const permitModel = require('../models/permitModel');
const vehicleModel = require('../models/vehicleModel');

const createPermit = async (req, res, next) => {
    try {
        const { vehicle_id, permit_type, issue_date, expiry_date } = req.body;

        if (!vehicle_id || !permit_type || !issue_date || !expiry_date) {
            return res.status(400).json({ message: 'vehicle_id, permit_type, issue_date, and expiry_date are required.' });
        }

        const vehicle = await vehicleModel.getVehicleById(vehicle_id);
        if (!vehicle) {
            return res.status(404).json({ message: 'Vehicle not found.' });
        }

        // Verify the requesting user owns the vehicle (or is admin)
        if (vehicle.user_id !== req.user.user_id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access forbidden: you do not own this vehicle.' });
        }

        const permitId = await permitModel.createPermit(vehicle_id, permit_type, issue_date, expiry_date, 'active');

        res.status(201).json({
            message: 'Permit issued successfully',
            permit: {
                permit_id: permitId,
                vehicle_id,
                permit_type,
                issue_date,
                expiry_date,
                status: 'active'
            }
        });
    } catch (error) {
        next(error);
    }
};

const renewPermit = async (req, res, next) => {
    try {
        const permitId = req.params.id;
        const { expiry_date } = req.body;

        if (!expiry_date) {
            return res.status(400).json({ message: 'expiry_date is required.' });
        }

        const permit = await permitModel.getPermitById(permitId);
        if (!permit) {
            return res.status(404).json({ message: 'Permit not found.' });
        }

        // Verify ownership (the joined user_id from the model)
        if (permit.user_id !== req.user.user_id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access forbidden: you do not own the vehicle for this permit.' });
        }

        await permitModel.updatePermitExpiry(permitId, expiry_date);

        res.status(200).json({ message: 'Permit renewed successfully' });
    } catch (error) {
        next(error);
    }
};

const cancelPermit = async (req, res, next) => {
    try {
        const permitId = req.params.id;

        const permit = await permitModel.getPermitById(permitId);
        if (!permit) {
            return res.status(404).json({ message: 'Permit not found.' });
        }

        if (permit.user_id !== req.user.user_id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access forbidden: you do not own the vehicle for this permit.' });
        }

        await permitModel.updatePermitStatus(permitId, 'revoked');

        res.status(200).json({ message: 'Permit cancelled successfully' });
    } catch (error) {
        next(error);
    }
};

const getPermits = async (req, res, next) => {
    try {
        if (req.user.role === 'admin') {
            const vehicleIdFilter = req.query.vehicle_id;
            const statusFilter = req.query.status;
            const permits = await permitModel.getAllPermits(vehicleIdFilter, statusFilter);
            return res.status(200).json({ permits });
        } else {
            const permits = await permitModel.getPermitsByUser(req.user.user_id);
            return res.status(200).json({ permits });
        }
    } catch (error) {
        next(error);
    }
};

const getPermitById = async (req, res, next) => {
    try {
        const permitId = req.params.id;
        const permit = await permitModel.getPermitById(permitId);

        if (!permit) {
            return res.status(404).json({ message: 'Permit not found.' });
        }

        if (permit.user_id !== req.user.user_id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access forbidden: you do not own the vehicle for this permit.' });
        }

        res.status(200).json({ permit });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createPermit,
    renewPermit,
    cancelPermit,
    getPermits,
    getPermitById
};
