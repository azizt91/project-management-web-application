import api from './client';

/**
 * Get all notifications for the current user
 */
export const getNotifications = async () => {
    const response = await api.get('/notifications');
    return response.data;
};

/**
 * Get unread notification count
 */
export const getUnreadCount = async () => {
    const response = await api.get('/notifications/unread-count');
    return response.data;
};

/**
 * Mark a notification as read
 */
export const markAsRead = async (notificationId) => {
    const response = await api.post(`/notifications/${notificationId}/read`);
    return response.data;
};

/**
 * Mark all notifications as read
 */
export const markAllAsRead = async () => {
    const response = await api.post('/notifications/read-all');
    return response.data;
};

/**
 * Delete a notification
 */
export const deleteNotification = async (notificationId) => {
    const response = await api.delete(`/notifications/${notificationId}`);
    return response.data;
};
