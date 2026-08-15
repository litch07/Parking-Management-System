import api from './api';

export const adminService = {
  // Get all users
  getUsers: async (role = '') => {
    const params = role ? { role } : {};
    const response = await api.get('/admin/users', { params });
    return response.data.users;
  },

  // Update user status
  updateUserStatus: async (userId, status) => {
    const response = await api.put(`/admin/users/${userId}/status`, { status });
    return response.data;
  },

  // Update user role
  updateUserRole: async (userId, role) => {
    const response = await api.put(`/admin/users/${userId}/role`, { role });
    return response.data;
  }
};
