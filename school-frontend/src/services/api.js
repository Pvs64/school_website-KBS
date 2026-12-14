import axios from 'axios';

const rawBase = (import.meta.env.VITE_API_URL || '/api').trim().replace(/\/+$/, '');
const BASE_URL = rawBase === '/api' || rawBase.endsWith('/api') ? rawBase : `${rawBase}/api`;

const API = axios.create({
  baseURL: BASE_URL,
  timeout: 45000,
  withCredentials: true,
});

// Retry idempotent GET requests briefly when cloud backend wakes from cold start
API.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error?.config;
    const status = error?.response?.status;
    const isGet = (config?.method || 'get').toLowerCase() === 'get';
    const isTransient =
      !error?.response ||
      error.code === 'ECONNABORTED' ||
      status === 502 ||
      status === 503 ||
      status === 504;

    if (config && isGet && isTransient && (config._retryCount || 0) < 2) {
      config._retryCount = (config._retryCount || 0) + 1;
      await new Promise((resolve) => setTimeout(resolve, config._retryCount * 1200));
      return API(config);
    }
    return Promise.reject(error);
  }
);

export const resolveMediaUrl = (url, { width } = {}) => {
  if (!url) return '';
  let resolved = url;
  if (!/^(https?:|data:|blob:)/i.test(url)) {
    if (BASE_URL.startsWith('http')) {
      const origin = BASE_URL.replace(/\/api\/?$/, '');
      resolved = `${origin}${url.startsWith('/') ? '' : '/'}${url}`;
    }
  }

  // Inject responsive Cloudinary auto-format/quality/width delivery when un-transformed
  if (
    /^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\//i.test(resolved) &&
    !/\/image\/upload\/[^/]*(?:f_auto|q_auto|w_\d+)/i.test(resolved)
  ) {
    const transforms = width ? `f_auto,q_auto,w_${width},c_limit` : 'f_auto,q_auto';
    resolved = resolved.replace('/image/upload/', `/image/upload/${transforms}/`);
  }

  return resolved;
};

export const teachersApi = {
  getAll: (params = {}) => API.get('/teachers', { params }),
  getById: (id) => API.get(`/teachers/${id}`),
  create: (formDataOrJson) =>
    API.post('/teachers', formDataOrJson, {
      headers: formDataOrJson instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
    }),
  update: (id, formDataOrJson) =>
    API.put(`/teachers/${id}`, formDataOrJson, {
      headers: formDataOrJson instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
    }),
  remove: (id) => API.delete(`/teachers/${id}`),
};

export const leadershipApi = {
  getAll: (params = {}) => API.get('/leadership', { params }),
  create: (formDataOrJson) =>
    API.post('/leadership', formDataOrJson, {
      headers: formDataOrJson instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
    }),
  update: (id, formDataOrJson) =>
    API.put(`/leadership/${id}`, formDataOrJson, {
      headers: formDataOrJson instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
    }),
  remove: (id) => API.delete(`/leadership/${id}`),
};

export const galleryApi = {
  getAll: (params = {}) => API.get('/gallery', { params }),
  getOne: (idOrSlug) => API.get(`/gallery/${idOrSlug}`),
  create: (data) =>
    API.post('/gallery', data, {
      headers: data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
    }),
  update: (id, data) =>
    API.put(`/gallery/${id}`, data, {
      headers: data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
    }),
  remove: (id) => API.delete(`/gallery/${id}`),
  addPhotos: (id, formData, onUploadProgress) =>
    API.post(`/gallery/${id}/photos`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress,
    }),
  updatePhoto: (id, photoId, data) =>
    API.put(`/gallery/${id}/photos/${photoId}`, data, {
      headers: data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
    }),
  removePhoto: (id, photoId) => API.delete(`/gallery/${id}/photos/${photoId}`),
};

export const eventsApi = {
  getAll: (params = {}) => API.get('/events', { params }),
  getOne: (idOrSlug) => API.get(`/events/${idOrSlug}`),
  create: (data) =>
    API.post('/events', data, {
      headers: data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
    }),
  update: (id, data) =>
    API.put(`/events/${id}`, data, {
      headers: data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
    }),
  remove: (id) => API.delete(`/events/${id}`),
};

export const announcementsApi = {
  getAll: (params = {}) => API.get('/announcements', { params }),
  getOne: (id) => API.get(`/announcements/${id}`),
  create: (data) =>
    API.post('/announcements', data, {
      headers: data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
    }),
  update: (id, data) =>
    API.put(`/announcements/${id}`, data, {
      headers: data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
    }),
  remove: (id) => API.delete(`/announcements/${id}`),
};

export const cmsApi = {
  getSettings: () => API.get('/settings'),
  updateSettings: (data) => API.put('/settings', data),
  getAbout: () => API.get('/about'),
  updateAbout: (data) => API.put('/about', data),
  getAcademics: () => API.get('/academics'),
  updateAcademics: (data) => API.put('/academics', data),
  getAdmissionsContent: () => API.get('/admissions'),
  updateAdmissionsContent: (data) => API.put('/admissions', data),
};

export const committeesApi = {
  getAll: (params = {}) => API.get('/committees', { params }),
  create: (data) => API.post('/committees', data),
  update: (id, data) => API.put(`/committees/${id}`, data),
  remove: (id) => API.delete(`/committees/${id}`),
};

export const contactApi = {
  submit: (data) => API.post('/contact', data),
  getAll: (params = {}) => API.get('/contact', { params }),
  update: (id, data) => API.patch(`/contact/${id}`, data),
  remove: (id) => API.delete(`/contact/${id}`),
  exportCsvUrl: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return `${BASE_URL}/contact/export${query ? `?${query}` : ''}`;
  },
};

export const admissionsApi = {
  submitEnquiry: (data) => API.post('/admissions/enquiries', data),
  getEnquiries: (params = {}) => API.get('/admissions/enquiries', { params }),
  updateEnquiryStatus: (id, status, notes = '') =>
    API.patch(`/admissions/enquiries/${id}/status`, { status, notes }),
  removeEnquiry: (id) => API.delete(`/admissions/enquiries/${id}`),
};

export const dashboardApi = {
  getOverview: () => API.get('/dashboard/overview'),
  getLogs: (params = {}) => API.get('/dashboard/logs', { params }),
};

export default API;
