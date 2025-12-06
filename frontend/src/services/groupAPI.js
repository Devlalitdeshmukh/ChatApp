import api from './api';

export const groupAPI = {
  createGroup: (groupData) => api.post('/groups/create', groupData),
  getUserGroups: () => api.get('/groups/user'),
  addMember: (data) => api.put('/groups/add-member', data),
  removeMember: (data) => api.put('/groups/remove-member', data)
};