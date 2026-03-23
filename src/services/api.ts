import axios from 'axios';
import { Platform } from 'react-native';

// For Android emulator it should be 10.0.2.2, for physical or iOS simulator it's localhost / computer IP
// Change this IP to your computer's local IP network address if testing on a physical device
const API_URL = Platform.OS === 'android' ? 'http://10.0.2.2:5000/api' : 'http://localhost:5000/api';

// Create a configured axios instance
const api = axios.create({
  baseURL: API_URL,
  timeout: 15000, // 15 second timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// ─── Interceptors ─────────────────────────────────────────────────────
// Request interceptor — prepared for future auth token injection
api.interceptors.request.use(
  (config) => {
    // When authentication is added to the mobile app:
    // const token = await AsyncStorage.getItem('token');
    // if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor — centralized error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle auth expiry — redirect to login when auth is added
      console.warn("Unauthorized request — token may be expired.");
    }
    return Promise.reject(error);
  },
);

export const getInventoryItems = async () => {
  try {
    const res = await api.get('/inventory');
    return res.data;
  } catch (err: any) {
    console.error("API Error - getInventoryItems:", err.response?.data || err.message);
    throw err;
  }
};

export const createReservation = async (reservationData: any) => {
  try {
    const res = await api.post('/reservations', reservationData);
    return res.data;
  } catch (err: any) {
    console.error("API Error - createReservation:", err.response?.data || err.message);
    throw err;
  }
};

export const getAcceptedReservations = async () => {
  try {
    const res = await api.get('/reservations');
    return res.data;
  } catch (err: any) {
    console.error("API Error - getAcceptedReservations:", err.response?.data || err.message);
    throw err;
  }
};

export default api;
