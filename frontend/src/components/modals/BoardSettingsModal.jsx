import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { X, Loader2, Settings, Trash2 } from 'lucide-react';
import * as boardsApi from '../../api/boards';

export default function BoardSettingsModal({ isOpen, onClose, board, onBoardUpdated, onBoardDeleted }) {
    const [formData, setFormData] = useState({
        name: '',
        description: '',
    });
    const [isSaving, setIsSaving] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    useEffect(() => {
        if (board) {
            setFormData({
                name: board.name || '',
                description: board.description || '',
            });
        }
    }, [board]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.name.trim()) {
            toast.error('Board name is required');
            return;
        }

        setIsSaving(true);
        try {
            const response = await boardsApi.updateBoard(board.id, formData);
            toast.success('Board updated successfully!');
            onBoardUpdated?.(response.data || response);
            onClose();
        } catch (error) {
            console.error('Failed to update board:', error);
            toast.error('Failed to update board');
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async () => {
        setIsDeleting(true);
        try {
            await boardsApi.deleteBoard(board.id);
            toast.success('Board deleted successfully!');
            onBoardDeleted?.();
            onClose();
        } catch (error) {
            console.error('Failed to delete board:', error);
            toast.error('Failed to delete board');
        } finally {
            setIsDeleting(false);
            setShowDeleteConfirm(false);
        }
    };

    if (!isOpen || !board) return null;

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl w-full max-w-md shadow-xl">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-gray-200">
                    <div className="flex items-center gap-2">
                        <Settings size={20} className="text-gray-600" />
                        <h2 className="text-lg font-semibold text-gray-900">Board Settings</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-1 text-gray-400 hover:text-gray-600 rounded"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-4 space-y-4">
                    {/* Board Name */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Board Name *
                        </label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                            className="input w-full"
                            placeholder="Board name"
                        />
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Description
                        </label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                            className="input w-full resize-none"
                            rows={3}
                            placeholder="Describe this board..."
                        />
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="btn btn-secondary flex-1"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSaving}
                            className="btn btn-primary flex-1"
                        >
                            {isSaving ? (
                                <><Loader2 size={16} className="animate-spin" /> Saving...</>
                            ) : (
                                'Save Changes'
                            )}
                        </button>
                    </div>
                </form>

                {/* Danger Zone */}
                <div className="p-4 border-t border-gray-200">
                    <h3 className="text-sm font-medium text-red-600 mb-2">Danger Zone</h3>

                    {showDeleteConfirm ? (
                        <div className="flex items-center gap-3">
                            <span className="text-sm text-gray-700">Delete this board?</span>
                            <button
                                onClick={handleDelete}
                                disabled={isDeleting}
                                className="btn bg-red-600 hover:bg-red-700 text-white text-sm py-1"
                            >
                                {isDeleting ? 'Deleting...' : 'Yes, Delete'}
                            </button>
                            <button
                                onClick={() => setShowDeleteConfirm(false)}
                                className="btn btn-secondary text-sm py-1"
                            >
                                Cancel
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={() => setShowDeleteConfirm(true)}
                            className="btn border-red-300 text-red-600 hover:bg-red-50 text-sm"
                        >
                            <Trash2 size={14} />
                            Delete Board
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
