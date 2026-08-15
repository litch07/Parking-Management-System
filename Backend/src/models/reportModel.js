const db = require('../config/db');

const getUsageReport = async (startDate, endDate) => {
    // Append time to dates for inclusive querying if they are just YYYY-MM-DD
    const start = startDate.includes(' ') ? startDate : `${startDate} 00:00:00`;
    const end = endDate.includes(' ') ? endDate : `${endDate} 23:59:59`;

    const query = `
        SELECT 
            DATE(pr.check_in) as date, 
            pz.zone_name, 
            COUNT(pr.record_id) as check_ins
        FROM Parking_Records pr
        JOIN Parking_Slots ps ON pr.slot_id = ps.slot_id
        JOIN Parking_Zones pz ON ps.zone_id = pz.zone_id
        WHERE pr.check_in >= ? AND pr.check_in <= ?
        GROUP BY DATE(pr.check_in), pz.zone_name
        ORDER BY date DESC, pz.zone_name ASC
    `;
    const [rows] = await db.execute(query, [start, end]);
    return rows;
};

const getRevenueReport = async (startDate, endDate) => {
    const start = startDate.includes(' ') ? startDate : `${startDate} 00:00:00`;
    const end = endDate.includes(' ') ? endDate : `${endDate} 23:59:59`;

    const query = `
        SELECT 
            SUM(amount) as total_revenue,
            SUM(CASE WHEN fine_id IS NOT NULL THEN amount ELSE 0 END) as fine_revenue,
            SUM(CASE WHEN record_id IS NOT NULL THEN amount ELSE 0 END) as fee_revenue
        FROM Payments
        WHERE payment_date >= ? AND payment_date <= ?
    `;
    const [rows] = await db.execute(query, [start, end]);
    
    // Handle case where there are no payments (SUM returns null)
    const result = rows[0];
    return {
        total_revenue: parseFloat(result.total_revenue || 0),
        fine_revenue: parseFloat(result.fine_revenue || 0),
        fee_revenue: parseFloat(result.fee_revenue || 0)
    };
};

const getUnpaidFinesReport = async () => {
    const query = `
        SELECT 
            f.fine_id, 
            f.violation_type, 
            f.amount, 
            f.issue_date, 
            f.payment_status,
            v.license_plate, 
            u.name as owner_name, 
            u.email as owner_email
        FROM Fines f
        JOIN Vehicles v ON f.vehicle_id = v.vehicle_id
        JOIN Users u ON v.user_id = u.user_id
        WHERE f.payment_status = 'unpaid'
        ORDER BY f.issue_date DESC
    `;
    const [rows] = await db.execute(query);
    return rows;
};

module.exports = {
    getUsageReport,
    getRevenueReport,
    getUnpaidFinesReport
};
