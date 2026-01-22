import api from './client';

/**
 * Search tasks and projects in a workspace
 */
export const search = async (workspaceId, query) => {
    const response = await api.get(`/workspaces/${workspaceId}/search`, {
        params: { q: query },
    });
    return response.data;
};
