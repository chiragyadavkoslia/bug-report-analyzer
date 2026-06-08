import axios from 'axios';

const API_BASE_URL = 'http://localhost:8081/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

const appendTokenToUrl = (url) => {
  const token = localStorage.getItem('token');
  if (!token) return url;

  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}token=${encodeURIComponent(token)}`;
};

// Request Interceptor: Attach JWT Token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Handle Unauthorized Errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Redirect to login if not already there
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth Service Endpoints
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  updateProfile: (profileData) => api.put('/auth/profile', profileData),
  getMe: () => api.get('/auth/me'),
  getUsers: () => api.get('/auth/users'),
  getUsersByRole: (role) => api.get(`/auth/users/role/${role}`),
};

// Bugs Service Endpoints
export const bugsAPI = {
  getBugs: (params) => api.get('/bugs', { params }),
  getBugById: (id) => api.get(`/bugs/${id}`),
  createBug: (bugData) => api.post('/bugs', bugData),
  updateBug: (id, bugData) => api.put(`/bugs/${id}`, bugData),
  deleteBug: (id) => api.delete(`/bugs/${id}`),
  assignBug: (id, assigneeId) => api.put(`/bugs/${id}/assign`, null, { params: { assigneeId } }),
  changeStatus: (id, status) => api.put(`/bugs/${id}/status`, null, { params: { status } }),
  uploadAttachment: (id, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/bugs/${id}/attachment`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  getExcelReportUrl: () => appendTokenToUrl(`${API_BASE_URL}/bugs/export/excel`),
  getPdfReportUrl: () => appendTokenToUrl(`${API_BASE_URL}/bugs/export/pdf`),
};

// Comments Service Endpoints
export const commentsAPI = {
  getCommentsForBug: (bugId) => api.get(`/comments/bug/${bugId}`),
  addComment: (bugId, commentData) => api.post(`/comments/bug/${bugId}`, commentData),
  deleteComment: (id) => api.delete(`/comments/${id}`),
};

// Notifications Service Endpoints
export const notificationsAPI = {
  getNotifications: () => api.get('/notifications'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
};

// Dashboard Service Endpoints
export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
};

export default api;
