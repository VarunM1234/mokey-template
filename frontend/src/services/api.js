import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  setup2FA: () => api.post('/auth/2fa/setup'),
  verify2FA: (token) => api.post('/auth/2fa/verify', { token }),
  disable2FA: (password, token) => api.post('/auth/2fa/disable', { password, token }),
};

// Transactions API
export const transactionsAPI = {
  getAll: (params) => api.get('/transactions', { params }),
  getById: (id) => api.get(`/transactions/${id}`),
  create: (data) => api.post('/transactions', data),
  update: (id, data) => api.put(`/transactions/${id}`, data),
  delete: (id) => api.delete(`/transactions/${id}`),
};

// Analytics API
export const analyticsAPI = {
  getSummary: (params) => api.get('/analytics/summary', { params }),
  getCategoryBreakdown: (params) => api.get('/analytics/category-breakdown', { params }),
  getMonthlyTrends: (params) => api.get('/analytics/monthly-trends', { params }),
  getPaymentMethods: (params) => api.get('/analytics/payment-methods', { params }),
  getTopExpenses: (params) => api.get('/analytics/top-expenses', { params }),
  getSpendingPatterns: (params) => api.get('/analytics/spending-patterns', { params }),
  getDetailedReport: (params) => api.get('/analytics/detailed-report', { params }),
};

// Budgets API
export const budgetsAPI = {
  getAll: (params) => api.get('/budgets', { params }),
  create: (data) => api.post('/budgets', data),
  update: (id, data) => api.put(`/budgets/${id}`, data),
  delete: (id) => api.delete(`/budgets/${id}`),
  getAlerts: () => api.get('/budgets/alerts'),
};

// Investments API
export const investmentsAPI = {
  getAll: (params) => api.get('/investments', { params }),
  create: (data) => api.post('/investments', data),
  update: (id, data) => api.put(`/investments/${id}`, data),
  delete: (id) => api.delete(`/investments/${id}`),
  getSIP: () => api.get('/investments/sip'),
  getPortfolio: () => api.get('/investments/portfolio'),
  updatePrice: (id, currentPrice) => api.post(`/investments/${id}/update-price`, { currentPrice }),
  getStockPrice: (symbol) => api.get(`/investments/market/stocks/${symbol}`),
  searchStocks: (query) => api.get(`/investments/market/search/${query}`),
  getComparison: (params) => api.get('/investments/comparison', { params }),
};

// Export API
export const exportAPI = {
  exportTransactionsCSV: (params) => {
    const queryString = new URLSearchParams(params).toString();
    return `${API_URL}/export/transactions/csv?${queryString}`;
  },
  exportTransactionsPDF: (params) => {
    const queryString = new URLSearchParams(params).toString();
    return `${API_URL}/export/transactions/pdf?${queryString}`;
  },
  exportReportPDF: (params) => {
    const queryString = new URLSearchParams(params).toString();
    return `${API_URL}/export/report/pdf?${queryString}`;
  },
};

export default api;
