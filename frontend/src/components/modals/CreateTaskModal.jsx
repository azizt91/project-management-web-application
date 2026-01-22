import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import * as tasksApi from '../../api/tasks';
import * as workspacesApi from '../../api/workspaces';
import { useWorkspace } from '../../contexts/WorkspaceContext';
import { X, Loader2, User } from 'lucide-react';

export default function CreateTaskModal({ column, onClose, onCreate }) {
    const { currentWorkspace } = useWorkspace();
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        priority: 'medium',
        due_date: '',
        assignee_id: '',
    });
    const [isLoading, setIsLoading] = useState(false);
    const [members, setMembers] = useState([]);

    // Fetch workspace members
    useEffect(() => {
        const fetchMembers = async () => {
            if (!currentWorkspace?.id) return;
            try {
                const response = await workspacesApi.getWorkspaceMembers(currentWorkspace.id);
                setMembers(response.data || response || []);
            } catch (error) {
                console.error('Failed to fetch members:', error);
            }
        };
        fetchMembers();
    }, [currentWorkspace?.id]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.title.trim()) {
            toast.error('Task title is required');
            return;
        }

        setIsLoading(true);
        try {
            const response = await tasksApi.createTask(column.id, {
                ...formData,
                due_date: formData.due_date || null,
                assignee_id: formData.assignee_id || null,
            });
            onCreate(response.task);
        } catch (error) {
            console.error('Failed to create task:', error);
            toast.error(error.message || 'Failed to create task');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-gray-200">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900">New Task</h3>
                        <p className="text-sm text-gray-500">Adding to {column.name}</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-4 space-y-4">
                    {/* Title */}
                    <div>
                        <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                            Title <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            id="title"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            className="input"
                            placeholder="Enter task title"
                            autoFocus
                            required
                        />
                    </div>

                    {/* Description */}
                    <div>
                        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                            Description
                        </label>
                        <textarea
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            className="input min-h-24 resize-none"
                            placeholder="Add a description..."
                            rows={3}
                        />
                    </div>

                    {/* Priority & Due Date */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-1">
                                Priority
                            </label>
                            <select
                                id="priority"
                                name="priority"
                                value={formData.priority}
                                onChange={handleChange}
                                className="input"
                            >
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                                <option value="urgent">Urgent</option>
                            </select>
                        </div>
                        <div>
                            <label htmlFor="due_date" className="block text-sm font-medium text-gray-700 mb-1">
                                Due Date
                            </label>
                            <input
                                type="date"
                                id="due_date"
                                name="due_date"
                                value={formData.due_date}
                                onChange={handleChange}
                                className="input"
                            />
                        </div>
                    </div>

                    {/* Assignee */}
                    <div>
                        <label htmlFor="assignee_id" className="block text-sm font-medium text-gray-700 mb-1">
                            Assignee
                        </label>
                        <select
                            id="assignee_id"
                            name="assignee_id"
                            value={formData.assignee_id}
                            onChange={handleChange}
                            className="input"
                        >
                            <option value="">Unassigned</option>
                            {members.map((member) => (
                                <option key={member.id} value={member.id}>
                                    {member.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                        <button
                            type="button"
                            onClick={onClose}
                            className="btn btn-secondary"
                            disabled={isLoading}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 size={16} className="animate-spin" />
                                    Creating...
                                </>
                            ) : (
                                'Create Task'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

