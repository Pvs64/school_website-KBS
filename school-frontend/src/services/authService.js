import API from './api';

export const authService = {
  login: (email, password) => API.post('/auth/login', { email, password }),
  logout: () => API.post('/auth/logout'),
  logoutAll: () => API.post('/auth/logout-all'),
  me: () => API.get('/auth/me'),
  requestOtp: (payload) => API.post('/auth/request-otp', payload),
  changePassword: (currentPassword, newPassword, otp) =>
    API.post('/auth/change-password', { currentPassword, newPassword, otp }),
  changeEmail: (currentPassword, newEmail, currentOtp, newOtp) =>
    API.post('/auth/change-email', { currentPassword, newEmail, currentOtp, newOtp }),
  getAdmins: () => API.get('/auth/admins'),
  createAdmin: (payload) => API.post('/auth/admins', payload),
};

export default authService;
