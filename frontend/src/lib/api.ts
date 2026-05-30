import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API - DISABLED (using demo auth only)
export const authAPI = {
  // register: disabled
  // login: disabled
  // Use frontend demo user instead
};

// Travel Routes API
export const travelRoutesAPI = {
  create: (data: any) => api.post('/travel-routes', data),
  getMyRoutes: () => api.get('/travel-routes/my-routes'),
  getRoute: (id: string) => api.get(`/travel-routes/${id}`),
  complete: (id: string) => api.put(`/travel-routes/${id}/complete`),
  cancel: (id: string) => api.delete(`/travel-routes/${id}`),
};

// Parcels API
export const parcelsAPI = {
  create: (data: any) => api.post('/parcels', data),
  getMyParcels: () => api.get('/parcels/my-parcels'),
  getActive: () => api.get('/parcels/active'),
  accept: (id: string) => api.put(`/parcels/${id}/accept`),
  confirmPickup: (id: string, otp: string) => 
    api.put(`/parcels/${id}/confirm-pickup`, { otp }),
  confirmDelivery: (id: string, otp: string) => 
    api.put(`/parcels/${id}/confirm-delivery`, { otp }),
};

// Payment API
export const paymentAPI = {
  createOrder: (parcelId: string) => api.post(`/payments/create-order/${parcelId}`),
  verifyPayment: (data: any) => api.post('/payments/verify', data),
  withdraw: (amount: number) => api.post('/payments/withdraw', { amount }),
  getTransactions: () => api.get('/payments/transactions'),
};

export default api;
