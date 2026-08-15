const reportModel = require('../models/reportModel');
const zoneModel = require('../models/zoneModel');

const getUsage = async (req, res, next) => {
    try {
        const { start, end } = req.query;
        if (!start || !end) {
            return res.status(400).json({ message: 'start and end query parameters are required (YYYY-MM-DD).' });
        }
        
        const usage = await reportModel.getUsageReport(start, end);
        res.json({ usage });
    } catch (err) {
        next(err);
    }
};

const getRevenue = async (req, res, next) => {
    try {
        const { start, end } = req.query;
        if (!start || !end) {
            return res.status(400).json({ message: 'start and end query parameters are required (YYYY-MM-DD).' });
        }
        
        const revenue = await reportModel.getRevenueReport(start, end);
        res.json({ revenue });
    } catch (err) {
        next(err);
    }
};

const getUnpaidFines = async (req, res, next) => {
    try {
        const unpaidFines = await reportModel.getUnpaidFinesReport();
        res.json({ unpaidFines });
    } catch (err) {
        next(err);
    }
};

const getOccupancy = async (req, res, next) => {
    try {
        const occupancy = await zoneModel.getZonesSummary();
        res.json({ occupancy });
    } catch (err) {
        next(err);
    }
};

module.exports = {
    getUsage,
    getRevenue,
    getUnpaidFines,
    getOccupancy
};
