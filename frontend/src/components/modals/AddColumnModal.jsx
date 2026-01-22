import { useState } from 'react';
import { toast } from 'react-toastify';
import { X, Loader2, Columns } from 'lucide-react';
import * as boardsApi from '../../api/boards';

const COLUMN_COLORS = [
    '#f59e0b', // Orange/Amber
    '#22c55e', // Green
    '#3b82f6', // Blue
    '#8b5cf6', // Purple
    '#ec4899', // Pink
    '#ef4444', // Red
    '#06b6d4', // Cyan
    '#6366f1', // Indigo
];

export default function AddColumnModal({ isOpen, onClose, boardId, onColumnAdded }) {
    const [name, setName] = useState('');
    const [color, setColor] = useState(COLUMN_COLORS[0]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!name.trim()) {
            toast.error('Column name is required');
            return;
        }

        setIsSubmitting(true);
        try {
            const response = await boardsApi.createColumn(boardId, {
                name: name.trim(),
                color: color,
            });

            toast.success('Column created successfully!');
            onColumnAdded?.(response.data || response);
            handleClose();
        } catch (error) {
            console.error('Failed to create column:', error);
            toast.error('Failed to create column');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleClose = () => {
        setName('');
        setColor(COLUMN_COLORS[0]);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl w-full max-w-md shadow-xl">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-gray-200">
                    <h2 className="text-lg font-semibold text-gray-900">Add Column</h2>
                    <button
                        onClick={handleClose}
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
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="input w-full"
                            placeholder="e.g., In Progress, Review, Done"
                            autoFocus
                        />
                    </div>

                    {/* Color Picker */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Column Color
                        </label>
                        <div className="flex gap-2 flex-wrap">
                            {COLUMN_COLORS.map((c) => (
                                <button
                                    key={c}
                                    type="button"
                                    onClick={() => setColor(c)}
                                    className={`w-8 h-8 rounded-full transition-transform ${color === c ? 'ring-2 ring-offset-2 ring-gray-400 scale-110' : 'hover:scale-105'
                                        }`}
                                    style={{ backgroundColor: c }}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Preview */}
                    <div className="p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-2">
                            <div
                                className="w-3 h-3 rounded-full"
                                style={{ backgroundColor: color }}
                            />
                            <span className="font-medium text-gray-900">
                                {name || 'New Column'}
                            </span>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 pt-2">
                        <button
                            type="button"
                            onClick={handleClose}
                            className="btn btn-secondary flex-1"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="btn btn-primary flex-1"
                        >
                            {isSubmitting ? (
                                <><Loader2 size={16} className="animate-spin" /> Creating...</>
                            ) : (
                                <><Columns size={16} /> Add Column</>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
