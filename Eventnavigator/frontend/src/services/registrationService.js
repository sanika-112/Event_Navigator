import api from './api';

export const registrationService = {
  registerForEvent: async (eventId, notes = '') => {
    return await api.post('/registrations/register', { eventId, notes });
  },

  cancelRegistration: async (registrationId, reason = '') => {
    return await api.put(`/registrations/cancel/${registrationId}`, { reason });
  },

  getMyRegistrations: async (status = '') => {
    return await api.get('/registrations/my-registrations', { params: { status } });
  },

  getEventParticipants: async (eventId, params = {}) => {
    return await api.get(`/registrations/event/${eventId}/participants`, { params });
  },

  exportParticipantsCSV: async (eventId) => {
    return await api.get(`/registrations/event/${eventId}/export`, {
      responseType: 'blob',
    });
  },

  updateAttendance: async (registrationId, attendanceStatus) => {
    return await api.put(`/registrations/${registrationId}/attendance`, { attendanceStatus });
  },
};
