// =============================================================
// Fee Calculator — Pure utility function
// =============================================================
// Formula: fee = (baseRate + perHourRate × additionalHours) × zoneMultiplier
//
// Rates (BDT):
//   Base rate (first hour):        30 BDT
//   Per additional hour:           20 BDT  (ceiling-rounded — 1h01m counts as 2 extra hours)
//
// Zone multipliers:
//   student  → 1.0  (cheapest)
//   faculty  → 1.5
//   vip      → 2.0
//   visitor  → 2.5  (most expensive)
//
// Minimum charge is always 1 hour regardless of actual duration.
// =============================================================

const BASE_RATE = 30;         // BDT for the first hour
const PER_HOUR_RATE = 20;     // BDT per additional hour

const ZONE_MULTIPLIERS = {
    student: 1.0,
    faculty: 1.5,
    vip: 2.0,
    visitor: 2.5
};

/**
 * Calculate parking fee based on duration and zone type.
 *
 * @param {Date|string} checkIn  - Check-in timestamp
 * @param {Date|string} checkOut - Check-out timestamp
 * @param {string}      zoneType - One of: 'student', 'faculty', 'vip', 'visitor'
 * @returns {number}    Fee in BDT, rounded to 2 decimal places
 */
const calculateFee = (checkIn, checkOut, zoneType) => {
    const start = new Date(checkIn);
    const end = new Date(checkOut);

    // Duration in hours (fractional)
    const durationMs = end.getTime() - start.getTime();
    const durationHours = durationMs / (1000 * 60 * 60);

    // Minimum charge = 1 hour; additional hours are ceiling-rounded
    const totalHours = Math.max(1, Math.ceil(durationHours));
    const additionalHours = totalHours - 1; // first hour is covered by base rate

    const multiplier = ZONE_MULTIPLIERS[zoneType] || 1.0;

    const fee = (BASE_RATE + PER_HOUR_RATE * additionalHours) * multiplier;

    // Round to 2 decimal places to avoid floating-point artifacts
    return Math.round(fee * 100) / 100;
};

module.exports = {
    calculateFee,
    BASE_RATE,
    PER_HOUR_RATE,
    ZONE_MULTIPLIERS
};
