import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useWorkspace } from '../contexts/WorkspaceContext';
import * as workspacesApi from '../api/workspaces';
import {
    ArrowLeft,
    FolderKanban,
    Loader2,
    Palette,
    Trash2,
    Save,
} from 'lucide-react';

const PROJECT_COLORS = [
    '#6366f1', // Indigo
    '#8b5cf6', // Purple
    '#ec4899', // Pink
    '#ef4444', // Red
    '#f97316', // Orange
    '#eab308', // Yellow
    '#22c55e', // Green
    '#14b8a6', // Teal
    '#06b6d4', // Cyan
    '#3b82f6', // Blue
];

export default function EditProjectPage() {
    const { projectId } = useParams();
    const navigate = useNavigate();
    const { refreshProjects } = useWorkspace();

    const [formData, setFormData] = useState({
        name: '',
        description: '',
        color: PROJECT_COLORS[0],
    });
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [errors, setErrors] = useState({});

    // Fetch project data
    useEffect(() => {
        const fetchProject = async () => {
            try {
                const response = await workspacesApi.getProject(projectId);
                const project = response.data || response;
                setFormData({
                    name: project.name || '',
                    description: project.description || '',
                    color: project.color || PROJECT_COLORS[0],
                });
            } catch (error) {
                console.error('Failed to fetch project:', error);
                toast.error('Failed to load project');
                navigate(-1);
            } finally {
                setIsLoading(false);
            }
        };

        fetchProject();
    }, [projectId, navigate]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: null }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validation
        const newErrors = {};
        if (!formData.name.trim()) {
            newErrors.name = 'Project name is required';
        }
        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setIsSaving(true);
        try {
            await workspacesApi.updateProject(projectId, formData);
            toast.success('Project updated successfully!');

            if (refreshProjects) {
                await refreshProjects();
            }

            navigate(-1);
        } catch (error) {
            console.error('Failed to update project:', error);
            if (error.response?.data?.errors) {
                setErrors(error.response.data.errors);
            } else {
                toast.error('Failed to update project');
            }
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async () => {
        setIsDeleting(true);
        try {
            await workspacesApi.deleteProject(projectId);
            toast.success('Project deleted successfully!');

            if (refreshProjects) {
                await refreshProjects();
            }

            navigate('/');
        } catch (error) {
            console.error('Failed to delete project:', error);
            toast.error('Failed to delete project');
        } finally {
            setIsDeleting(false);
            setShowDeleteConfirm(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 size={32} className="animate-spin text-indigo-600" />
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto">
            {/* Header */}
            <div className="flex items-center gap-4 mb-6">
                <button
                    onClick={() => navigate(-1)}
                    className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
                >
                    <ArrowLeft size={20} />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Edit Project</h1>
                    <p className="text-gray-500">Update project settings</p>
                </div>
            </div>

            {/* Form */}
            <div className="card p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Project Name */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Project Name *
                        </label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            className={`input w-full ${errors.name ? 'border-red-500 focus:ring-red-500' : ''}`}
                            placeholder="e.g., Mobile App Development"
                        />
                        {errors.name && (
                            <p className="mt-1 text-sm text-red-600">{errors.name}</p>
                        )}
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Description
                        </label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            rows={4}
                            className="input w-full resize-none"
                            placeholder="Describe your project..."
                        />
                    </div>

                    {/* Color Picker */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            <Palette size={16} className="inline mr-1" />
                            Project Color
                        </label>
                        <div className="flex flex-wrap gap-2">
                            {PROJECT_COLORS.map((color) => (
                                <button
                                    key={color}
                                    type="button"
                                    onClick={() => setFormData((prev) => ({ ...prev, color }))}
                                    className={`w-10 h-10 rounded-xl transition-transform ${formData.color === color
                                            ? 'ring-2 ring-offset-2 ring-gray-400 scale-110'
                                            : 'hover:scale-105'
                                        }`}
                                    style={{ backgroundColor: color }}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Preview */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Preview
                        </label>
                        <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                            <div
                                className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-xl"
                                style={{ backgroundColor: formData.color }}
                            >
                                {formData.name?.charAt(0) || 'P'}
                            </div>
                            <div>
                                <h4 className="font-semibold text-gray-900">
                                    {formData.name || 'Project Name'}
                                </h4>
                                <p className="text-sm text-gray-500">
                                    {formData.description || 'No description'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-4 pt-4 border-t border-gray-200">
                        <button
                            type="button"
                            onClick={() => navigate(-1)}
                            className="btn btn-secondary"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSaving}
                            className="btn btn-primary flex-1"
                        >
                            {isSaving ? (
                                <>
                                    <Loader2 size={18} className="animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Save size={18} />
                                    Save Changes
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>

            {/* Danger Zone */}
            <div className="card p-6 mt-6 border-red-200">
                <h3 className="text-lg font-semibold text-red-600 mb-2">Danger Zone</h3>
                <p className="text-sm text-gray-600 mb-4">
                    Deleting a project will remove all boards, tasks, and related data permanently.
                </p>

                {showDeleteConfirm ? (
                    <div className="flex items-center gap-4">
                        <span className="text-sm text-gray-700">Are you sure?</span>
                        <button
                            onClick={handleDelete}
                            disabled={isDeleting}
                            className="btn bg-red-600 hover:bg-red-700 text-white"
                        >
                            {isDeleting ? (
                                <><Loader2 size={16} className="animate-spin" /> Deleting...</>
                            ) : (
                                'Yes, Delete'
                            )}
                        </button>
                        <button
                            onClick={() => setShowDeleteConfirm(false)}
                            className="btn btn-secondary"
                        >
                            Cancel
                        </button>
                    </div>
                ) : (
                    <button
                        onClick={() => setShowDeleteConfirm(true)}
                        className="btn border-red-300 text-red-600 hover:bg-red-50"
                    >
                        <Trash2 size={16} />
                        Delete Project
                    </button>
                )}
            </div>
        </div>
    );
}
