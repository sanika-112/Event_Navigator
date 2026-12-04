import api from './api';

export const adminService = {
  getDashboardStats: async () => {
    return await api.get('/admin/stats');
  },

  getAllEvents: async (params = {}) => {
    return await api.get('/admin/events', { params });
  },

  reviewEvent: async (eventId, action, remarks = '') => {
    return await api.put(`/admin/events/${eventId}/review`, { action, remarks });
  },

  getAllUsers: async (params = {}) => {
    return await api.get('/admin/users', { params });
  },

  toggleUserStatus: async (userId) => {
    return await api.put(`/admin/users/${userId}/toggle-status`);
  },

  getAllRegistrations: async (params = {}) => {
    return await api.get('/admin/registrations', { params });
  },
};
