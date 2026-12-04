import api from './api';

export const authService = {
  login: async (credentials) => {
    return await api.post('/auth/login', credentials);
  },

  registerStudent: async (studentData) => {
    return await api.post('/auth/register/student', studentData);
  },

  registerOrganizer: async (organizerData) => {
    return await api.post('/auth/register/organizer', organizerData);
  },

  getCurrentUser: async () => {
    return await api.get('/auth/me');
  },

  updateProfile: async (profileData) => {
    return await api.put('/auth/profile', profileData);
  },

  changePassword: async (passwordData) => {
    return await api.put('/auth/password', passwordData);
  },
};
