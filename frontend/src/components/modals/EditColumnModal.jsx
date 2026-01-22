import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { X, Loader2, Trash2, Palette } from 'lucide-react';
import * as boardsApi from '../../api/boards';

const COLUMN_COLORS = [
    '#6b7280', // Gray
    '#f59e0b', // Amber
    '#22c55e', // Green
    '#3b82f6', // Blue
    '#8b5cf6', // Purple
    '#ec4899', // Pink
    '#ef4444', // Red
    '#06b6d4', // Cyan
];

export default function EditColumnModal({ isOpen, onClose, column, onColumnUpdated, onColumnDeleted }) {
    const [formData, setFormData] = useState({
        name: '',
        color: '',
        task_limit: '',
    });
    const [isSaving, setIsSaving] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    useEffect(() => {
        if (column) {
            setFormData({
                name: column.name || '',
                color: column.color || COLUMN_COLORS[0],
                task_limit: column.task_limit || '',
            });
        }
    }, [column]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.name.trim()) {
            toast.error('Column name is required');
            return;
        }

        setIsSaving(true);
        try {
            const updateData = {
                name: formData.name.trim(),
                color: formData.color,
                task_limit: formData.task_limit ? parseInt(formData.task_limit) : null,
            };

            const response = await boardsApi.updateColumn(column.id, updateData);
            toast.success('Column updated successfully!');
            onColumnUpdated?.(response.data || response);
            onClose();
        } catch (error) {
            console.error('Failed to update column:', error);
            toast.error('Failed to update column');
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async () => {
        setIsDeleting(true);
        try {
            await boardsApi.deleteColumn(column.id);
            toast.success('Column deleted successfully!');
            onColumnDeleted?.(column.id);
            onClose();
        } catch (error) {
            console.error('Failed to delete column:', error);
            toast.error('Failed to delete column. Make sure it has no tasks.');
        } finally {
            setIsDeleting(false);
            setShowDeleteConfirm(false);
        }
    };

    if (!isOpen || !column) return null;

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl w-full max-w-md shadow-xl">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-gray-200">
                    <h2 className="text-lg font-semibold text-gray-900">Edit Column</h2>
                    <button
                        onClick={onClose}
                        className="p-1 text-gray-400 hover:text-gray-600 rounded"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-4 space-y-4">
                    {/* Column Name */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Column Name *
                        </label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                            placeholder="Column name"
                        />
                    </div>

                    {/* Color Picker */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            <Palette size={14} className="inline mr-1" />
                            Color
                        </label>
                        <div className="flex gap-2 flex-wrap">
                            {COLUMN_COLORS.map((c) => (
                                <button
                                    key={c}
                                    type="button"
                                    onClick={() => setFormData(prev => ({ ...prev, color: c }))}
                                    className={`w-8 h-8 rounded-full transition-transform ${formData.color === c ? 'ring-2 ring-offset-2 ring-gray-400 scale-110' : 'hover:scale-105'
                                        }`}
                                    style={{ backgroundColor: c }}
                                />
                            ))}
                        </div>
                    </div>

                    {/* WIP Limit */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            WIP Limit (optional)
                        </label>
                        <input
                            type="number"
                            value={formData.task_limit}
                            onChange={(e) => setFormData(prev => ({ ...prev, task_limit: e.target.value }))}
                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                            placeholder="No limit"
                            min="1"
                        />
                        <p className="mt-1 text-xs text-gray-500">
                            Maximum number of tasks allowed in this column
                        </p>
                    </div>

                    {/* Preview */}
                    <div className="p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-2">
                            <div
                                className="w-3 h-3 rounded-full"
                                style={{ backgroundColor: formData.color }}
                            />
                            <span className="font-medium text-gray-900">
                                {formData.name || 'Column Name'}
                            </span>
                            {formData.task_limit && (
                                <span className="text-xs text-gray-500">
                                    (max {formData.task_limit})
                                </span>
                            )}
                        </div>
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
                            <span className="text-sm text-gray-700">Delete this column?</span>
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
                            Delete Column
                        </button>
                    )}
                    <p className="mt-2 text-xs text-gray-500">
                        Note: Column must be empty before deletion
                    </p>
                </div>
            </div>
        </div>
    );
}
