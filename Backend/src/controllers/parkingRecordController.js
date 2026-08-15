const db = require('../config/db');
const parkingRecordModel = require('../models/parkingRecordModel');
const reservationModel = require('../models/reservationModel');
const vehicleModel = require('../models/vehicleModel');
const { calculateFee } = require('../utils/feeCalculator');

// =============================================================
// POST /api/records/check-in — Check in a vehicle
// =============================================================
const checkIn = async (req, res, next) => {
    try {
        const { vehicle_id, slot_id } = req.body;

        // --- Input validation ---
        if (!vehicle_id || !slot_id) {
            return res.status(400).json({
                message: 'Both vehicle_id and slot_id are required.'
            });
        }

        // --- Ownership check ---
        const vehicle = await vehicleModel.getVehicleById(vehicle_id);
        if (!vehicle) {
            return res.status(404).json({ message: 'Vehicle not found.' });
        }
        if (vehicle.user_id !== req.user.user_id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access forbidden: you do not own this vehicle.' });
        }

        // =============================================================
        // RACE-CONDITION PREVENTION (Transaction + Row Locking)
        //
        // Same strategy as reservations: SELECT ... FOR UPDATE on the
        // Parking_Slots row acquires an exclusive InnoDB row lock. If
        // two check-in requests arrive at the same time for the same
        // slot, the second one blocks on the FOR UPDATE until the first
        // transaction commits. By that point the slot status will be
        // 'occupied', and the second request will fail with 409.
        // =============================================================
        const conn = await db.getConnection();
        try {
            await conn.beginTransaction();

            // Lock the slot row
            const [slotRows] = await conn.execute(
                'SELECT slot_id, status, zone_id FROM Parking_Slots WHERE slot_id = ? FOR UPDATE',
                [slot_id]
            );

            if (slotRows.length === 0) {
                await conn.rollback();
                return res.status(404).json({ message: 'Slot not found.' });
            }

            const slot = slotRows[0];

            // --- Determine if the slot can accept this check-in ---
            if (slot.status === 'occupied') {
                await conn.rollback();
                return res.status(409).json({
                    message: 'Slot is currently occupied. Check-in denied.'
                });
            }

            if (slot.status === 'maintenance') {
                await conn.rollback();
                return res.status(409).json({
                    message: 'Slot is under maintenance and unavailable for parking.'
                });
            }

            let honoredReservationId = null;

            // Since reservations no longer set slot.status to 'reserved',
            // we check the Reservations table directly to see if someone
            // has an active reservation on this slot right now.
            const activeRes = await reservationModel.findActiveForVehicleAndSlot(conn, vehicle_id, slot_id);

            // Also check if *any* other vehicle has an active reservation
            // covering the current time on this slot.
            const now = new Date();
            const todayStr = now.toISOString().split('T')[0];
            const nowTime = now.toTimeString().slice(0, 8); // HH:MM:SS
            const [anyResRows] = await conn.execute(
                `SELECT reservation_id, vehicle_id FROM Reservations
                 WHERE slot_id = ?
                   AND reservation_date = ?
                   AND status = 'active'
                   AND start_time <= ?
                   AND end_time > ?`,
                [slot_id, todayStr, nowTime, nowTime]
            );

            if (anyResRows.length > 0) {
                const holdingRes = anyResRows[0];
                if (holdingRes.vehicle_id === vehicle_id && activeRes) {
                    // This vehicle holds the reservation — honor it
                    await conn.execute(
                        "UPDATE Reservations SET status = 'completed' WHERE reservation_id = ?",
                        [activeRes.reservation_id]
                    );
                    honoredReservationId = activeRes.reservation_id;
                } else {
                    // Another vehicle holds the reservation — deny check-in
                    await conn.rollback();
                    return res.status(409).json({
                        message: 'Slot is reserved by another vehicle for this time. Check-in denied.'
                    });
                }
            }

            // slot.status is 'available' or was 'reserved' for this vehicle — proceed

            // Create the parking record
            const recordId = await parkingRecordModel.create(conn, vehicle_id, slot_id);

            // Set slot status to 'occupied'
            await conn.execute(
                "UPDATE Parking_Slots SET status = 'occupied' WHERE slot_id = ?",
                [slot_id]
            );

            await conn.commit();

            const response = {
                message: 'Check-in successful.',
                record: {
                    record_id: recordId,
                    vehicle_id,
                    slot_id,
                    check_in: new Date().toISOString(),
                    check_out: null,
                    fee: null
                }
            };

            if (honoredReservationId) {
                response.honored_reservation_id = honoredReservationId;
                response.message = 'Check-in successful. Reservation has been marked as completed.';
            }

            res.status(201).json(response);
        } catch (txError) {
            await conn.rollback();
            throw txError;
        } finally {
            conn.release();
        }
    } catch (error) {
        next(error);
    }
};

// =============================================================
// PUT /api/records/:id/check-out — Check out a vehicle
// =============================================================
const checkOut = async (req, res, next) => {
    try {
        const recordId = req.params.id;

        const record = await parkingRecordModel.getById(recordId);
        if (!record) {
            return res.status(404).json({ message: 'Parking record not found.' });
        }

        // Ownership check
        if (record.user_id !== req.user.user_id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access forbidden: you do not own this record.' });
        }

        // --- Edge case: already checked out ---
        if (record.check_out !== null) {
            return res.status(409).json({
                message: 'This record has already been checked out.',
                checked_out_at: record.check_out,
                fee: record.fee
            });
        }

        // Calculate the fee using the zone_type from the joined query
        const now = new Date();
        const fee = calculateFee(record.check_in, now, record.zone_type);

        // Update the record with check_out and fee
        await parkingRecordModel.updateCheckOut(recordId, fee);

        // Revert slot status to 'available'
        await db.query(
            "UPDATE Parking_Slots SET status = 'available' WHERE slot_id = ?",
            [record.slot_id]
        );

        res.status(200).json({
            message: 'Check-out successful.',
            record: {
                record_id: Number(recordId),
                vehicle_id: record.vehicle_id,
                slot_id: record.slot_id,
                slot_number: record.slot_number,
                zone_type: record.zone_type,
                check_in: record.check_in,
                check_out: now.toISOString(),
                fee
            }
        });
    } catch (error) {
        next(error);
    }
};

// =============================================================
// GET /api/records — List parking records
// =============================================================
const getRecords = async (req, res, next) => {
    try {
        const filters = {
            vehicle_id: req.query.vehicle_id || null,
            active: req.query.active || null
        };

        let records;
        if (req.user.role === 'admin') {
            records = await parkingRecordModel.getAll(filters);
        } else {
            records = await parkingRecordModel.getByUserId(req.user.user_id, filters);
        }

        res.status(200).json({ records });
    } catch (error) {
        next(error);
    }
};

// =============================================================
// GET /api/records/:id — Single parking record
// =============================================================
const getRecordById = async (req, res, next) => {
    try {
        const recordId = req.params.id;

        const record = await parkingRecordModel.getById(recordId);
        if (!record) {
            return res.status(404).json({ message: 'Parking record not found.' });
        }

        // Ownership check
        if (record.user_id !== req.user.user_id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access forbidden: you do not own this record.' });
        }

        res.status(200).json({ record });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    checkIn,
    checkOut,
    getRecords,
    getRecordById
};
