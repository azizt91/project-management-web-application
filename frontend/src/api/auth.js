import api from './client';

/**
 * Register a new user
 */
export const register = async (data) => {
    const response = await api.post('/register', data);
    return response.data;
};

/**
 * Login user
 */
export const login = async (credentials) => {
    const response = await api.post('/login', credentials);
    return response.data;
};

/**
 * Logout user
 */
export const logout = async () => {
    const response = await api.post('/logout');
    return response.data;
};

/**
 * Get current user
 */
export const getUser = async () => {
    const response = await api.get('/user');
    return response.data;
};
