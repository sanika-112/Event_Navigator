import api from './api';

export const notificationService = {
  getMyNotifications: async () => {
    return await api.get('/notifications/my');
  },

  markAsRead: async (id) => {
    return await api.put(`/notifications/${id}/read`);
  },

  markAllAsRead: async () => {
    return await api.put('/notifications/mark-all-read');
  },

  broadcastNotification: async (eventId, title, message) => {
    return await api.post('/notifications/broadcast', { eventId, title, message });
  },
};
