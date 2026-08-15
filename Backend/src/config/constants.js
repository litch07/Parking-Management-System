/**
 * Application-wide constants.
 *
 * MAX_RESERVATION_DAYS_AHEAD = 7
 *
 * Why 7?  A university parking lot is a same-week facility — students
 * and staff plan around their weekly class/meeting schedule.  Allowing
 * 14+ days would let people "camp" on popular slots far in advance
 * without real intent, while 1-3 days is too short for anyone who
 * wants to pre-plan next week.  7 days is the sweet spot: it covers
 * the upcoming week, matches the academic routine, and keeps the
 * booking window tight enough to minimise no-shows and speculative
 * reservations.
 */

const MAX_RESERVATION_DAYS_AHEAD = 7;

module.exports = { MAX_RESERVATION_DAYS_AHEAD };
