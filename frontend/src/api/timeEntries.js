import api from './client';

/**
 * Get time entries for a task
 */
export const getTimeEntries = async (taskId) => {
    const response = await api.get(`/tasks/${taskId}/time-entries`);
    return response.data;
};

/**
 * Start timer for a task
 */
export const startTimer = async (taskId, description = null) => {
    const response = await api.post(`/tasks/${taskId}/time-entries/start`, {
        description,
    });
    return response.data;
};

/**
 * Stop timer for a task
 */
export const stopTimer = async (taskId) => {
    const response = await api.post(`/tasks/${taskId}/time-entries/stop`);
    return response.data;
};

/**
 * Log manual time entry
 */
export const logTime = async (taskId, duration, description = null) => {
    const response = await api.post(`/tasks/${taskId}/time-entries/log`, {
        duration,
        description,
    });
    return response.data;
};

/**
 * Delete time entry
 */
export const deleteTimeEntry = async (timeEntryId) => {
    const response = await api.delete(`/time-entries/${timeEntryId}`);
    return response.data;
};

/**
 * Get current running timer
 */
export const getCurrentTimer = async () => {
    const response = await api.get('/time-entries/current');
    return response.data;
};
