// Frontend API Configuration for Production
// This file handles all API endpoint configuration
// Backend URL is NEVER exposed to users - only frontend URL is public

import axios from 'axios';

// ============================================
// API Configuration
// ============================================

// Get API URL based on environment
const getApiUrl = (): string => {
  if (typeof window === 'undefined') {
    // Server-side: use environment variable
    return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
  }

  // Client-side: use environment variable
  // This is set in environment variables, never hardcoded
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  
  if (!apiUrl) {
    console.warn('⚠️ NEXT_PUBLIC_API_URL not set, using localhost');
    return 'http://localhost:3000';
  }

  return apiUrl;
};

// Get WebSocket URL based on environment
const getWsUrl = (): string => {
  if (typeof window === 'undefined') {
    return process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3000';
  }

  const wsUrl = process.env.NEXT_PUBLIC_WS_URL;
  if (!wsUrl) {
    console.warn('⚠️ NEXT_PUBLIC_WS_URL not set, using localhost');
    return 'http://localhost:3000';
  }

  return wsUrl;
};

// ============================================
// Axios Instance Configuration
// ============================================

export const api = axios.create({
  baseURL: getApiUrl(),
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Enable CORS credentials
});

// ============================================
// Request Interceptor - Add Auth Token
// ============================================

api.interceptors.request.use(
  (config) => {
    const token = typeof window !== 'undefined' 
      ? localStorage.getItem('token')
      : null;
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Add request ID for tracking
    config.headers['X-Request-ID'] = `req-${Date.now()}-${Math.random()}`;
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ============================================
// Response Interceptor - Handle Errors
// ============================================

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle 401 Unauthorized
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        // Redirect to login or show auth dialog
        // window.location.href = '/';
      }
    }

    // Handle 403 Forbidden
    if (error.response?.status === 403) {
      console.error('Access Forbidden:', error.response.data);
    }

    // Handle 500 Server Error
    if (error.response?.status === 500) {
      console.error('Server Error:', error.response.data);
    }

    // Handle network errors
    if (!error.response) {
      console.error('Network Error:', error.message);
    }

    return Promise.reject(error);
  }
);

// ============================================
// API Endpoint Configuration
// ============================================
// All endpoints communicate with the hidden backend
// Users only interact through the frontend URL

export const authAPI = {
  // Auth endpoints disabled - using demo auth
  // register: disabled
  // login: disabled
};

export const travelRoutesAPI = {
  create: (data: any) => api.post('/travel-routes', data),
  getMyRoutes: () => api.get('/travel-routes/my-routes'),
  getRoute: (id: string) => api.get(`/travel-routes/${id}`),
  complete: (id: string) => api.put(`/travel-routes/${id}/complete`),
  cancel: (id: string) => api.delete(`/travel-routes/${id}`),
  search: (query: any) => api.post('/travel-routes/search', query),
};

export const parcelsAPI = {
  create: (data: any) => api.post('/parcels', data),
  getMyParcels: () => api.get('/parcels/my-parcels'),
  getActive: () => api.get('/parcels/active'),
  accept: (id: string) => api.put(`/parcels/${id}/accept`),
  confirmPickup: (id: string, otp: string) => 
    api.put(`/parcels/${id}/confirm-pickup`, { otp }),
  confirmDelivery: (id: string, otp: string) => 
    api.put(`/parcels/${id}/confirm-delivery`, { otp }),
  track: (id: string) => api.get(`/parcels/${id}/track`),
};

export const paymentAPI = {
  createOrder: (parcelId: string) => api.post(`/payments/create-order/${parcelId}`),
  verifyPayment: (data: any) => api.post('/payments/verify', data),
  withdraw: (amount: number) => api.post('/payments/withdraw', { amount }),
  getTransactions: () => api.get('/payments/transactions'),
};

export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data: any) => api.put('/users/profile', data),
  getStats: () => api.get('/users/stats'),
};

export const healthAPI = {
  check: () => api.get('/health'),
};

// ============================================
// WebSocket Configuration
// ============================================

export const getWsConnection = () => {
  return getWsUrl();
};

export const wsConfig = {
  url: getWsUrl(),
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  reconnectionAttempts: 5,
};

// ============================================
// API URL Information (for debugging)
// ============================================

export const getApiInfo = () => {
  return {
    apiUrl: getApiUrl(),
    wsUrl: getWsUrl(),
    environment: process.env.NODE_ENV,
    appEnv: process.env.NEXT_PUBLIC_APP_ENV,
  };
};

// ============================================
// Health Check
// ============================================

export const checkApiHealth = async (): Promise<boolean> => {
  try {
    const response = await api.get('/health');
    return response.status === 200;
  } catch (error) {
    console.error('API Health Check Failed:', error);
    return false;
  }
};

export default api;
