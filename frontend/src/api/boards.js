import api from './client';

/**
 * Get board with columns and tasks (main Kanban view)
 */
export const getBoard = async (boardId) => {
    const response = await api.get(`/boards/${boardId}`);
    return response.data;
};

/**
 * Get boards for a project
 */
export const getBoards = async (projectUuid) => {
    const response = await api.get(`/projects/${projectUuid}/boards`);
    return response.data;
};

/**
 * Create board
 */
export const createBoard = async (projectUuid, data) => {
    const response = await api.post(`/projects/${projectUuid}/boards`, data);
    return response.data;
};

/**
 * Update board
 */
export const updateBoard = async (boardId, data) => {
    const response = await api.put(`/boards/${boardId}`, data);
    return response.data;
};

/**
 * Delete board
 */
export const deleteBoard = async (boardId) => {
    const response = await api.delete(`/boards/${boardId}`);
    return response.data;
};

/**
 * Get columns with tasks
 */
export const getColumns = async (boardId) => {
    const response = await api.get(`/boards/${boardId}/columns`);
    return response.data;
};

/**
 * Create column
 */
export const createColumn = async (boardId, data) => {
    const response = await api.post(`/boards/${boardId}/columns`, data);
    return response.data;
};

/**
 * Update column
 */
export const updateColumn = async (columnId, data) => {
    const response = await api.put(`/columns/${columnId}`, data);
    return response.data;
};

/**
 * Delete column
 */
export const deleteColumn = async (columnId) => {
    const response = await api.delete(`/columns/${columnId}`);
    return response.data;
};

/**
 * Reorder columns
 */
export const reorderColumns = async (boardId, columns) => {
    const response = await api.post(`/boards/${boardId}/columns/reorder`, { columns });
    return response.data;
};
