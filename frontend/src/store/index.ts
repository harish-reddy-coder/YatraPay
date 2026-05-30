import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  role: string;
  kycStatus: string;
  trustScore: number | string;
  walletBalance: number | string;
  totalEarnings: number | string;
  totalDeliveries?: number;
  successfulDeliveries?: number;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, token: string) => void;
  setDemoUser: () => void;
  logout: () => void;
}

const DEMO_USER: User = {
  id: 'demo-user-001',
  email: 'demo@yatrapay.com',
  fullName: 'Demo User',
  phone: '+91-98765-43210',
  role: 'traveler',
  kycStatus: 'verified',
  trustScore: 4.8,
  walletBalance: 5250.50,
  totalEarnings: 12500.00,
  totalDeliveries: 28,
  successfulDeliveries: 27,
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: DEMO_USER,
      token: 'demo-token-123456',
      isAuthenticated: true,
      setAuth: (user, token) => {
        localStorage.setItem('token', token);
        set({ user, token, isAuthenticated: true });
      },
      setDemoUser: () => {
        set({ user: DEMO_USER, token: 'demo-token-123456', isAuthenticated: true });
      },
      logout: () => {
        localStorage.removeItem('token');
        set({ user: DEMO_USER, token: 'demo-token-123456', isAuthenticated: true });
      },
    }),
    {
      name: 'auth-storage',
    }
  )
);

interface AppState {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const useAppStore = create<AppState>((set) => ({
  activeTab: 'home',
  setActiveTab: (tab) => set({ activeTab: tab }),
}));
