import api from './api';

export const certificateService = {
  getMyCertificates: async () => {
    return await api.get('/certificates/my');
  },

  verifyCertificate: async (code) => {
    return await api.get(`/certificates/verify/${code}`);
  },

  issueCertificates: async (eventId, certificateType = 'Participation', onlyAttended = false) => {
    return await api.post(`/certificates/issue/event/${eventId}`, { certificateType, onlyAttended });
  },
};
