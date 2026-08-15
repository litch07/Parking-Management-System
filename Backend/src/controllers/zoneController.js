const zoneModel = require('../models/zoneModel');

const createZone = async (req, res, next) => {
    try {
        const { zone_name, capacity, zone_type } = req.body;
        
        if (!zone_name || !zone_type) {
            return res.status(400).json({ message: 'Zone name and zone type are required.' });
        }

        const validTypes = ['student', 'faculty', 'vip', 'visitor'];
        if (!validTypes.includes(zone_type)) {
            return res.status(400).json({ message: `Invalid zone type. Must be one of: ${validTypes.join(', ')}` });
        }

        const zoneId = await zoneModel.createZone(zone_name, capacity, zone_type);
        
        res.status(201).json({ 
            message: 'Zone created successfully',
            zone: {
                zone_id: zoneId,
                zone_name,
                capacity: capacity || 0,
                zone_type
            }
        });
    } catch (error) {
        next(error);
    }
};

const getZones = async (req, res, next) => {
    try {
        const zones = await zoneModel.getZonesSummary();
        res.status(200).json({ zones });
    } catch (error) {
        next(error);
    }
};

const getZoneById = async (req, res, next) => {
    try {
        const zoneId = req.params.id;
        const zone = await zoneModel.getZoneByIdSummary(zoneId);
        
        if (!zone) {
            return res.status(404).json({ message: 'Zone not found.' });
        }

        res.status(200).json({ zone });
    } catch (error) {
        next(error);
    }
};

const updateZone = async (req, res, next) => {
    try {
        const zoneId = req.params.id;
        const { zone_name, capacity, zone_type } = req.body;
        
        const zone = await zoneModel.getZoneById(zoneId);
        if (!zone) {
            return res.status(404).json({ message: 'Zone not found.' });
        }

        if (zone_type) {
            const validTypes = ['student', 'faculty', 'vip', 'visitor'];
            if (!validTypes.includes(zone_type)) {
                return res.status(400).json({ message: `Invalid zone type. Must be one of: ${validTypes.join(', ')}` });
            }
        }

        await zoneModel.updateZone(
            zoneId, 
            zone_name || zone.zone_name, 
            capacity !== undefined ? capacity : zone.capacity, 
            zone_type || zone.zone_type
        );

        res.status(200).json({ message: 'Zone updated successfully' });
    } catch (error) {
        next(error);
    }
};

const deleteZone = async (req, res, next) => {
    try {
        const zoneId = req.params.id;
        
        const zone = await zoneModel.getZoneById(zoneId);
        if (!zone) {
            return res.status(404).json({ message: 'Zone not found.' });
        }

        const summary = await zoneModel.getZoneByIdSummary(zoneId);
        if (summary && summary.total_slots > 0) {
            return res.status(409).json({ 
                message: 'Cannot delete zone because it contains slots. Remove the slots first.' 
            });
        }

        try {
            await zoneModel.deleteZone(zoneId);
            res.status(200).json({ message: 'Zone deleted successfully' });
        } catch (dbError) {
            if (dbError.code === 'ER_ROW_IS_REFERENCED_2' || dbError.errno === 1451) {
                return res.status(409).json({ 
                    message: 'Cannot delete zone because it is referenced by other records.' 
                });
            }
            throw dbError;
        }

    } catch (error) {
        next(error);
    }
};

module.exports = {
    createZone,
    getZones,
    getZoneById,
    updateZone,
    deleteZone
};
