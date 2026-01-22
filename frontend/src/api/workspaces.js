import api from './client';

/**
 * Get all workspaces for current user
 */
export const getWorkspaces = async () => {
    const response = await api.get('/workspaces');
    return response.data;
};

/**
 * Get single workspace
 */
export const getWorkspace = async (uuid) => {
    const response = await api.get(`/workspaces/${uuid}`);
    return response.data;
};

/**
 * Create workspace
 */
export const createWorkspace = async (data) => {
    const response = await api.post('/workspaces', data);
    return response.data;
};

/**
 * Update workspace
 */
export const updateWorkspace = async (uuid, data) => {
    const response = await api.put(`/workspaces/${uuid}`, data);
    return response.data;
};

/**
 * Delete workspace
 */
export const deleteWorkspace = async (uuid) => {
    const response = await api.delete(`/workspaces/${uuid}`);
    return response.data;
};

/**
 * Get workspace members
 */
export const getWorkspaceMembers = async (uuid) => {
    const response = await api.get(`/workspaces/${uuid}/members`);
    return response.data;
};

/**
 * Add member to workspace
 */
export const addWorkspaceMember = async (uuid, email, role = 'member') => {
    const response = await api.post(`/workspaces/${uuid}/members`, { email, role });
    return response.data;
};

/**
 * Remove member from workspace
 */
export const removeWorkspaceMember = async (uuid, userId) => {
    const response = await api.delete(`/workspaces/${uuid}/members/${userId}`);
    return response.data;
};

/**
 * Get projects for a workspace
 */
export const getProjects = async (workspaceUuid) => {
    const response = await api.get(`/workspaces/${workspaceUuid}/projects`);
    return response.data;
};

/**
 * Create project
 */
export const createProject = async (workspaceUuid, data) => {
    const response = await api.post(`/workspaces/${workspaceUuid}/projects`, data);
    return response.data;
};

/**
 * Get single project
 */
export const getProject = async (uuid) => {
    const response = await api.get(`/projects/${uuid}`);
    return response.data;
};

/**
 * Update project
 */
export const updateProject = async (uuid, data) => {
    const response = await api.put(`/projects/${uuid}`, data);
    return response.data;
};

/**
 * Delete project
 */
export const deleteProject = async (uuid) => {
    const response = await api.delete(`/projects/${uuid}`);
    return response.data;
};

/**
 * Get tags for a workspace
 */
export const getTags = async (workspaceUuid) => {
    const response = await api.get(`/workspaces/${workspaceUuid}/tags`);
    return response.data;
};

/**
 * Create a new tag for a workspace
 */
export const createTag = async (workspaceUuid, data) => {
    const response = await api.post(`/workspaces/${workspaceUuid}/tags`, data);
    return response.data;
};

/**
 * Delete a tag from workspace
 */
export const deleteTag = async (tagId) => {
    const response = await api.delete(`/tags/${tagId}`);
    return response.data;
};

/**
 * Get activities for a workspace
 */
export const getActivities = async (workspaceUuid, limit = 50) => {
    const response = await api.get(`/workspaces/${workspaceUuid}/activities`, {
        params: { limit },
    });
    return response.data;
};
