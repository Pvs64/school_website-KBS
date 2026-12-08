import API from './api';

export const authService = {
  login: (email, password) => API.post('/auth/login', { email, password }),
  logout: () => API.post('/auth/logout'),
  logoutAll: () => API.post('/auth/logout-all'),
  me: () => API.get('/auth/me'),
  changePassword: (currentPassword, newPassword) =>
    API.post('/auth/change-password', { currentPassword, newPassword }),
};

export default authService;
