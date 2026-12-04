import api from './api';

export const institutionService = {
  getAllInstitutions: async (params = {}) => {
    return await api.get('/institutions', { params });
  },

  getInstitutionById: async (id) => {
    return await api.get(`/institutions/${id}`);
  },

  createInstitution: async (data) => {
    return await api.post('/institutions', data);
  },

  updateInstitution: async (id, data) => {
    return await api.put(`/institutions/${id}`, data);
  },

  deleteInstitution: async (id) => {
    return await api.delete(`/institutions/${id}`);
  },
};
