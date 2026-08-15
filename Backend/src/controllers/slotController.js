const slotModel = require('../models/slotModel');
const zoneModel = require('../models/zoneModel');

const createSlot = async (req, res, next) => {
    try {
        const { zone_id, slot_number, status } = req.body;
        
        if (!zone_id || !slot_number) {
            return res.status(400).json({ message: 'Zone ID and slot number are required.' });
        }

        const validStatuses = ['available', 'occupied', 'reserved', 'maintenance'];
        if (status && !validStatuses.includes(status)) {
            return res.status(400).json({ message: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
        }

        // Verify zone exists
        const zone = await zoneModel.getZoneById(zone_id);
        if (!zone) {
            return res.status(404).json({ message: 'Zone not found.' });
        }

        const slotId = await slotModel.createSlot(zone_id, slot_number, status || 'available');
        
        res.status(201).json({ 
            message: 'Slot created successfully',
            slot: {
                slot_id: slotId,
                zone_id,
                slot_number,
                status: status || 'available'
            }
        });
    } catch (error) {
        next(error);
    }
};

const getSlots = async (req, res, next) => {
    try {
        const { zone_id, status } = req.query;
        const slots = await slotModel.getSlots(zone_id, status);
        res.status(200).json({ slots });
    } catch (error) {
        next(error);
    }
};

const getSlotById = async (req, res, next) => {
    try {
        const slotId = req.params.id;
        const slot = await slotModel.getSlotById(slotId);
        
        if (!slot) {
            return res.status(404).json({ message: 'Slot not found.' });
        }

        res.status(200).json({ slot });
    } catch (error) {
        next(error);
    }
};

const updateSlot = async (req, res, next) => {
    try {
        const slotId = req.params.id;
        const { zone_id, slot_number, status } = req.body;
        
        const slot = await slotModel.getSlotById(slotId);
        if (!slot) {
            return res.status(404).json({ message: 'Slot not found.' });
        }

        if (status) {
            const validStatuses = ['available', 'occupied', 'reserved', 'maintenance'];
            if (!validStatuses.includes(status)) {
                return res.status(400).json({ message: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
            }
        }

        if (zone_id && zone_id !== slot.zone_id) {
            const zone = await zoneModel.getZoneById(zone_id);
            if (!zone) {
                return res.status(404).json({ message: 'New zone not found.' });
            }
        }

        await slotModel.updateSlot(
            slotId, 
            zone_id || slot.zone_id, 
            slot_number || slot.slot_number, 
            status || slot.status
        );

        res.status(200).json({ message: 'Slot updated successfully' });
    } catch (error) {
        next(error);
    }
};

const deleteSlot = async (req, res, next) => {
    try {
        const slotId = req.params.id;
        
        const slot = await slotModel.getSlotById(slotId);
        if (!slot) {
            return res.status(404).json({ message: 'Slot not found.' });
        }

        try {
            await slotModel.deleteSlot(slotId);
            res.status(200).json({ message: 'Slot deleted successfully' });
        } catch (dbError) {
            if (dbError.code === 'ER_ROW_IS_REFERENCED_2' || dbError.errno === 1451) {
                return res.status(409).json({ 
                    message: 'Cannot delete slot because it has active reservations or open parking records.' 
                });
            }
            throw dbError;
        }

    } catch (error) {
        next(error);
    }
};

// =============================================================
// GET /api/slots/availability — Compute true availability for
// a zone on a specific date + time window.
//
// Query params: zone_id (required), date (required, YYYY-MM-DD),
//               start (required, HH:MM), end (required, HH:MM)
//
// Returns every slot in the zone with an is_available boolean.
// =============================================================
const getSlotAvailability = async (req, res, next) => {
    try {
        const { zone_id, date, start, end } = req.query;

        // --- Input validation ---
        if (!zone_id || !date || !start || !end) {
            return res.status(400).json({
                message: 'All query parameters are required: zone_id, date, start, end.'
            });
        }

        // Validate date format
        const parsedDate = new Date(date + 'T00:00:00');
        if (isNaN(parsedDate.getTime())) {
            return res.status(400).json({ message: 'Invalid date format. Use YYYY-MM-DD.' });
        }

        if (start >= end) {
            return res.status(400).json({ message: 'start must be before end.' });
        }

        // Normalise time to HH:MM:SS for the SQL query
        const startTime = start.length === 5 ? start + ':00' : start;
        const endTime = end.length === 5 ? end + ':00' : end;

        const slots = await slotModel.getAvailableSlots(zone_id, date, startTime, endTime);

        const available_count = slots.filter(s => s.is_available).length;

        res.status(200).json({
            zone_id: Number(zone_id),
            date,
            start: startTime,
            end: endTime,
            total_slots: slots.length,
            available_count,
            slots
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createSlot,
    getSlots,
    getSlotById,
    updateSlot,
    deleteSlot,
    getSlotAvailability
};
