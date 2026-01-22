import api from './client';

/**
 * Get dashboard statistics for a workspace
 */
export const getDashboardStats = async (workspaceId) => {
    const response = await api.get(`/workspaces/${workspaceId}/dashboard/stats`);
    return response.data;
};

/**
 * Get recent tasks for dashboard
 */
export const getRecentTasks = async (workspaceId) => {
    const response = await api.get(`/workspaces/${workspaceId}/dashboard/recent-tasks`);
    return response.data;
};
