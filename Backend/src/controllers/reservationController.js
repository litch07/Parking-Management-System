const db = require('../config/db');
const reservationModel = require('../models/reservationModel');
const vehicleModel = require('../models/vehicleModel');

// =============================================================
// POST /api/reservations — Create a reservation
// =============================================================
const createReservation = async (req, res, next) => {
    try {
        const { vehicle_id, slot_id, reservation_date, start_time, end_time } = req.body;

        // --- Input validation ---
        if (!vehicle_id || !slot_id || !reservation_date || !start_time || !end_time) {
            return res.status(400).json({
                message: 'All fields are required: vehicle_id, slot_id, reservation_date, start_time, end_time.'
            });
        }

        if (start_time >= end_time) {
            return res.status(400).json({ message: 'start_time must be before end_time.' });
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
        // We use a MySQL transaction with SELECT ... FOR UPDATE on the
        // Parking_Slots row. This acquires an exclusive InnoDB row-level
        // lock that blocks any other transaction trying to lock the same
        // row until this transaction commits or rolls back.
        //
        // Without this, two near-simultaneous requests could both read
        // the slot as 'available', both pass the conflict check, and both
        // insert — a classic TOCTOU (time-of-check-time-of-use) bug.
        // The FOR UPDATE lock serialises these concurrent attempts at the
        // database level, so the second request will see the slot as
        // 'reserved' after the first commits.
        // =============================================================
        const conn = await db.getConnection();
        try {
            await conn.beginTransaction();

            // Lock the slot row — any concurrent transaction on this slot will block here
            const [slotRows] = await conn.execute(
                'SELECT slot_id, status FROM Parking_Slots WHERE slot_id = ? FOR UPDATE',
                [slot_id]
            );

            if (slotRows.length === 0) {
                await conn.rollback();
                return res.status(404).json({ message: 'Slot not found.' });
            }

            const slot = slotRows[0];

            // Slot must be 'available' to accept a new reservation
            if (slot.status !== 'available') {
                await conn.rollback();
                return res.status(409).json({
                    message: `Slot is currently '${slot.status}' and cannot be reserved.`
                });
            }

            // Check for overlapping reservations on this slot for the same date
            const conflict = await reservationModel.findConflict(
                conn, slot_id, reservation_date, start_time, end_time
            );
            if (conflict) {
                await conn.rollback();
                return res.status(409).json({
                    message: `Reservation conflict: slot is already reserved from ${conflict.start_time} to ${conflict.end_time} on this date.`,
                    conflicting_reservation_id: conflict.reservation_id
                });
            }

            // Insert the reservation
            const reservationId = await reservationModel.create(
                conn, vehicle_id, slot_id, reservation_date, start_time, end_time
            );

            // Update slot status to 'reserved'
            await conn.execute(
                "UPDATE Parking_Slots SET status = 'reserved' WHERE slot_id = ?",
                [slot_id]
            );

            await conn.commit();
            
            const { createNotification } = require('../utils/notify');
            await createNotification(
                vehicle.user_id,
                'Reservation Confirmed',
                `Your reservation for vehicle ${vehicle.license_plate} at slot ${slot.slot_id} on ${reservation_date} from ${start_time} to ${end_time} is confirmed.`
            );

            res.status(201).json({
                message: 'Reservation created successfully.',
                reservation: {
                    reservation_id: reservationId,
                    vehicle_id,
                    slot_id,
                    reservation_date,
                    start_time,
                    end_time,
                    status: 'active'
                }
            });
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
// PUT /api/reservations/:id/cancel — Cancel a reservation
// =============================================================
const cancelReservation = async (req, res, next) => {
    try {
        const reservationId = req.params.id;

        const reservation = await reservationModel.getById(reservationId);
        if (!reservation) {
            return res.status(404).json({ message: 'Reservation not found.' });
        }

        // Ownership check
        if (reservation.user_id !== req.user.user_id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access forbidden: you do not own this reservation.' });
        }

        if (reservation.status === 'cancelled') {
            return res.status(409).json({ message: 'This reservation is already cancelled.' });
        }

        // Cancel the reservation
        await reservationModel.updateStatus(reservationId, 'cancelled');

        // If the slot is still 'reserved' (because of this reservation), revert to 'available'
        const [slotRows] = await db.query(
            'SELECT status FROM Parking_Slots WHERE slot_id = ?',
            [reservation.slot_id]
        );

        if (slotRows.length > 0 && slotRows[0].status === 'reserved') {
            await db.query(
                "UPDATE Parking_Slots SET status = 'available' WHERE slot_id = ?",
                [reservation.slot_id]
            );
        }

        res.status(200).json({ message: 'Reservation cancelled successfully.' });
    } catch (error) {
        next(error);
    }
};

// =============================================================
// GET /api/reservations — List reservations
// =============================================================
const getReservations = async (req, res, next) => {
    try {
        const filters = {
            status: req.query.status || null,
            vehicle_id: req.query.vehicle_id || null
        };

        let reservations;
        if (req.user.role === 'admin') {
            reservations = await reservationModel.getAll(filters);
        } else {
            reservations = await reservationModel.getByUserId(req.user.user_id, filters);
        }

        res.status(200).json({ reservations });
    } catch (error) {
        next(error);
    }
};

// =============================================================
// GET /api/reservations/:id — Single reservation
// =============================================================
const getReservationById = async (req, res, next) => {
    try {
        const reservationId = req.params.id;

        const reservation = await reservationModel.getById(reservationId);
        if (!reservation) {
            return res.status(404).json({ message: 'Reservation not found.' });
        }

        // Ownership check
        if (reservation.user_id !== req.user.user_id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access forbidden: you do not own this reservation.' });
        }

        res.status(200).json({ reservation });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createReservation,
    cancelReservation,
    getReservations,
    getReservationById
};
