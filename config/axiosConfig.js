import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: 'https://a910afeb40d2.ngrok-free.app',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosInstance.interceptors.request.use(
  async (config) => {
    try {
      const jwt = await AsyncStorage.getItem('jwt');
      if (jwt) {
        config.headers.Authorization = `Bearer ${jwt}`;
      }
    } catch (err) {
      console.warn('No se pudo obtener el JWT de AsyncStorage', err);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      console.error('Sesión expirada o inválida, redirige a login');
      await AsyncStorage.removeItem('jwt');
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
