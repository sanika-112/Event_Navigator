import api from './api';

export const eventService = {
  getApprovedEvents: async (params = {}) => {
    return await api.get('/events', { params });
  },

  getFeaturedEvents: async () => {
    return await api.get('/events/featured');
  },

  getEventBySlugOrId: async (identifier) => {
    return await api.get(`/events/${identifier}`);
  },

  createEvent: async (eventData) => {
    return await api.post('/events', eventData);
  },

  updateEvent: async (id, eventData) => {
    return await api.put(`/events/${id}`, eventData);
  },

  deleteEvent: async (id) => {
    return await api.delete(`/events/${id}`);
  },

  getOrganizerEvents: async () => {
    return await api.get('/events/organizer/my-events');
  },
};
