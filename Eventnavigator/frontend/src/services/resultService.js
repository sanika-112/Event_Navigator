import api from './api';

export const resultService = {
  getEventResult: async (eventId) => {
    return await api.get(`/results/event/${eventId}`);
  },

  publishResult: async (eventId, resultData) => {
    return await api.post(`/results/event/${eventId}`, resultData);
  },
};
