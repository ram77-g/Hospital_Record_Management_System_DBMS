import axios from 'axios';
import { toast } from 'react-hot-toast';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor for handling API responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || error.message || 'An unknown error occurred';
    toast.error(message);

    // Handle specific status codes, e.g., 401 for unauthorized
    if (error.response?.status === 401) {
      // The AuthContext will handle token removal and redirect
      // This prevents circular dependencies if we were to call logout here
      window.dispatchEvent(new Event('auth-error'));
    }

    return Promise.reject(error);
  }
);

export default api;
