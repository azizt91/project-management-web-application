import api from './client';

/**
 * Export board to Excel
 */
export const exportBoardToExcel = async (boardId) => {
    const response = await api.get(`/export/boards/${boardId}/excel`, {
        responseType: 'blob',
    });
    return response.data;
};

/**
 * Export board to PDF
 */
export const exportBoardToPdf = async (boardId) => {
    const response = await api.get(`/export/boards/${boardId}/pdf`, {
        responseType: 'blob',
    });
    return response.data;
};

/**
 * Export project to Excel
 */
export const exportProjectToExcel = async (projectUuid) => {
    const response = await api.get(`/export/projects/${projectUuid}/excel`, {
        responseType: 'blob',
    });
    return response.data;
};

/**
 * Export project to PDF
 */
export const exportProjectToPdf = async (projectUuid) => {
    const response = await api.get(`/export/projects/${projectUuid}/pdf`, {
        responseType: 'blob',
    });
    return response.data;
};

/**
 * Helper function to download blob
 */
export const downloadBlob = (blob, filename) => {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.parentNode.removeChild(link);
    window.URL.revokeObjectURL(url);
};
