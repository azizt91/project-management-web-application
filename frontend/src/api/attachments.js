import api from './client';

/**
 * Get attachments for a task
 */
export const getAttachments = async (taskId) => {
    const response = await api.get(`/tasks/${taskId}/attachments`);
    return response.data;
};

/**
 * Upload attachment
 */
export const uploadAttachment = async (taskId, file) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post(`/tasks/${taskId}/attachments`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
};

/**
 * Download attachment
 */
export const downloadAttachment = async (attachmentId) => {
    const response = await api.get(`/attachments/${attachmentId}/download`, {
        responseType: 'blob',
    });
    return response.data;
};

/**
 * Delete attachment
 */
export const deleteAttachment = async (attachmentId) => {
    const response = await api.delete(`/attachments/${attachmentId}`);
    return response.data;
};

/**
 * Helper to format file size
 */
export const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Helper to get file icon based on mime type
 */
export const getFileIcon = (mimeType) => {
    if (mimeType?.startsWith('image/')) return 'image';
    if (mimeType?.startsWith('video/')) return 'video';
    if (mimeType?.includes('pdf')) return 'pdf';
    if (mimeType?.includes('spreadsheet') || mimeType?.includes('excel')) return 'spreadsheet';
    if (mimeType?.includes('document') || mimeType?.includes('word')) return 'document';
    return 'file';
};
