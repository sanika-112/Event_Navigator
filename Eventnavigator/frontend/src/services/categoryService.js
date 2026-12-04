import api from './api';

export const categoryService = {
  getAllCategories: async () => {
    return await api.get('/categories');
  },

  getCategoryBySlug: async (slug) => {
    return await api.get(`/categories/${slug}`);
  },

  createCategory: async (data) => {
    return await api.post('/categories', data);
  },

  updateCategory: async (id, data) => {
    return await api.put(`/categories/${id}`, data);
  },

  deleteCategory: async (id) => {
    return await api.delete(`/categories/${id}`);
  },
};
