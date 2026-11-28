import axios from 'axios';
import toast from 'react-hot-toast';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error.response?.status;
    const message =
      error.response?.data?.message ||
      (error.request ? 'تعذّر الاتصال بالسيرفر، تحقق من الإنترنت' : 'حدث خطأ غير متوقع');

    if (status === 401 && localStorage.getItem('token')) {
      localStorage.removeItem('token');
      window.dispatchEvent(new Event('auth:expired'));
    } else if (!error.config?.silent) {
      toast.error(message, { id: message });
    }
    error.userMessage = message;
    return Promise.reject(error);
  }
);

export default api;
