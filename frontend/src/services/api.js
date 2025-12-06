import axios from 'axios';

// Create axios instance
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5005/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to headers
export const setAuthToken = token => {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common['Authorization'];
  }
};

// Auth endpoints
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (userData) => api.post('/auth/login', userData),
  logout: () => api.post('/auth/logout')
};

// User endpoints
export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (userData) => api.put('/users/profile', userData),
  updateAvatar: (formData) => api.put('/users/avatar', formData),
  getAllUsers: () => api.get('/users'),
  getUserById: (id) => api.get(`/users/${id}`),
  updateUser: (id, userData) => api.put(`/users/${id}`, userData),
  deleteUser: (id) => api.delete(`/users/${id}`)
};

// Chat endpoints
export const chatAPI = {
  sendMessage: (messageData) => api.post('/chats/send', messageData),
  getMessages: (userId) => api.get(`/chats/${userId}`),
  searchMessages: (query) => api.get(`/chats/search?query=${query}`),
  markAsRead: (messageId) => api.put(`/chats/read/${messageId}`)
};

export default api;