import axios from 'axios';

// Create axios instance
const api = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
});

// Request interceptor - attach token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor - handle errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const { response } = error;

        // Handle 401 Unauthorized - redirect to login
        if (response?.status === 401) {
            localStorage.removeItem('access_token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }

        // Handle validation errors (422)
        if (response?.status === 422) {
            const errors = response.data.errors;
            const firstError = Object.values(errors)[0];
            error.message = Array.isArray(firstError) ? firstError[0] : firstError;
        }

        // Handle other errors
        if (response?.data?.message) {
            error.message = response.data.message;
        }

        return Promise.reject(error);
    }
);

export default api;
