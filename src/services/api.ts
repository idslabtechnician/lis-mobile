import axios from 'axios';
import { Platform } from 'react-native';

// Use host machine IP for Android emulator (10.0.2.2) or localhost for iOS/Web.
// If testing on a physical device, replace 'localhost' with your machine's local IP.
const API_URL = process.env.EXPO_PUBLIC_API_URL || 
  (Platform.OS === 'android' ? 'http://10.0.2.2:5000/api' : 'http://localhost:5000/api');

const api = axios.create({
  baseURL: API_URL,
  timeout: 60000, 
  headers: {
    'Content-Type': 'application/json',
  },
});


// API Calls 

export const getInventoryItems = async () => {
  try {
    const res = await api.get('/inventory');
    return res.data;
  } catch (err: any) {
    console.error("Failed to fetch inventory:", err.response?.data || err.message);
    throw err;
  }
};

export const createReservation = async (reservationData: any) => {
  try {
    const res = await api.post('/reservations', reservationData);
    return res.data;
  } catch (err: any) {
    console.error("Failed to create reservation:", err.response?.data || err.message);
    throw err;
  }
};

export const getAcceptedReservations = async () => {
  try {
    const res = await api.get('/reservations');
    return res.data;
  } catch (err: any) {
    console.error("Failed to fetch reservations:", err.response?.data || err.message);
    throw err;
  }
};

export default api;
