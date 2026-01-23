import api from './client';

/**
 * Get single task with all details
 */
export const getTask = async (taskId) => {
    const response = await api.get(`/tasks/${taskId}`);
    return response.data;
};

/**
 * Create task
 */
export const createTask = async (columnId, data) => {
    const response = await api.post(`/columns/${columnId}/tasks`, data);
    return response.data;
};

/**
 * Update task
 */
export const updateTask = async (taskId, data) => {
    const response = await api.put(`/tasks/${taskId}`, data);
    return response.data;
};

/**
 * Delete task
 */
export const deleteTask = async (taskId) => {
    const response = await api.delete(`/tasks/${taskId}`);
    return response.data;
};

/**
 * Move task (drag & drop)
 */
export const moveTask = async (taskId, columnId, position) => {
    const response = await api.put(`/tasks/${taskId}/move`, {
        column_id: columnId,
        position: position,
    });
    return response.data;
};

/**
 * Batch reorder tasks
 */
export const reorderTasks = async (tasks) => {
    const response = await api.post('/tasks/reorder', { tasks });
    return response.data;
};

/**
 * Get subtasks for a task
 */
export const getSubtasks = async (taskId) => {
    const response = await api.get(`/tasks/${taskId}/subtasks`);
    return response.data;
};

/**
 * Create subtask
 */
export const createSubtask = async (taskId, data) => {
    const response = await api.post(`/tasks/${taskId}/subtasks`, data);
    return response.data;
};

/**
 * Update subtask
 */
export const updateSubtask = async (subtaskId, data) => {
    const response = await api.put(`/subtasks/${subtaskId}`, data);
    return response.data;
};

/**
 * Toggle subtask completion
 */
export const toggleSubtask = async (subtaskId) => {
    const response = await api.post(`/subtasks/${subtaskId}/toggle`);
    return response.data;
};

/**
 * Delete subtask
 */
export const deleteSubtask = async (subtaskId) => {
    const response = await api.delete(`/subtasks/${subtaskId}`);
    return response.data;
};

/**
 * Get comments for a task
 */
export const getComments = async (taskId) => {
    const response = await api.get(`/tasks/${taskId}/comments`);
    return response.data;
};

/**
 * Create comment
 */
export const createComment = async (taskId, data) => {
    const response = await api.post(`/tasks/${taskId}/comments`, data);
    return response.data;
};

/**
 * Update comment
 */
export const updateComment = async (commentId, data) => {
    const response = await api.put(`/comments/${commentId}`, data);
    return response.data;
};

/**
 * Delete comment
 */
export const deleteComment = async (commentId) => {
    const response = await api.delete(`/comments/${commentId}`);
    return response.data;
};

/**
 * Add tag to task
 */
export const addTag = async (taskId, tagId) => {
    const response = await api.post(`/tasks/${taskId}/tags/${tagId}`);
    return response.data;
};

/**
 * Remove tag from task
 */
export const removeTag = async (taskId, tagId) => {
    const response = await api.delete(`/tasks/${taskId}/tags/${tagId}`);
    return response.data;
};

/**
 * Duplicate task to same or different column
 */
export const duplicateTask = async (taskId, columnId = null) => {
    const response = await api.post(`/tasks/${taskId}/duplicate`, {
        column_id: columnId,
    });
    return response.data;
};
