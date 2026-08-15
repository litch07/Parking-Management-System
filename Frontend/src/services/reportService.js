import api from './api';

export const reportService = {
  // Get usage report
  getUsageReport: async (start, end) => {
    const params = { start, end };
    const response = await api.get('/reports/usage', { params });
    return response.data;
  },

  // Get revenue report
  getRevenueReport: async (start, end) => {
    const params = { start, end };
    const response = await api.get('/reports/revenue', { params });
    return response.data;
  },

  // Get unpaid fines
  getUnpaidFinesReport: async () => {
    const response = await api.get('/reports/unpaid-fines');
    return response.data.unpaidFines;
  },

  // Get live occupancy (alias for GET /api/zones)
  getOccupancyReport: async () => {
    const response = await api.get('/reports/occupancy');
    return response.data.occupancy;
  }
};
