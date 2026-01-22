import { useState, useEffect, useRef } from 'react';
import { toast } from 'react-toastify';
import * as tasksApi from '../../api/tasks';
import * as attachmentsApi from '../../api/attachments';
import { useAuth } from '../../contexts/AuthContext';
import {
    X,
    Loader2,
    Calendar,
    User,
    Tag,
    CheckSquare,
    MessageSquare,
    Paperclip,
    Trash2,
    Send,
    Upload,
    File,
    Image,
    Download,
} from 'lucide-react';

export default function TaskModal({ task, onClose, onUpdate, onDelete }) {
    const { user } = useAuth();
    const [taskData, setTaskData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [editingTitle, setEditingTitle] = useState(false);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [newSubtask, setNewSubtask] = useState('');
    const [newComment, setNewComment] = useState('');
    const [isPostingComment, setIsPostingComment] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef(null);

    // Fetch full task details
    useEffect(() => {
        const fetchTask = async () => {
            try {
                const response = await tasksApi.getTask(task.id);
                // JsonResource wraps data in { data: {...} }
                const taskDetails = response.data || response;
                console.log('Task details:', taskDetails);
                setTaskData(taskDetails);
                setTitle(taskDetails.title);
                setDescription(taskDetails.description || '');
            } catch (error) {
                console.error('Failed to fetch task:', error);
                toast.error('Failed to load task details');
            } finally {
                setIsLoading(false);
            }
        };
        fetchTask();
    }, [task.id]);

    // Save title
    const handleSaveTitle = async () => {
        if (!title.trim()) {
            setTitle(taskData.title);
            setEditingTitle(false);
            return;
        }

        if (title !== taskData.title) {
            setIsSaving(true);
            try {
                const response = await tasksApi.updateTask(task.id, { title });
                setTaskData(response.task);
                onUpdate?.(response.task);
            } catch (error) {
                toast.error('Failed to update title');
                setTitle(taskData.title);
            } finally {
                setIsSaving(false);
            }
        }
        setEditingTitle(false);
    };

    // Save description
    const handleSaveDescription = async () => {
        if (description !== (taskData.description || '')) {
            setIsSaving(true);
            try {
                const response = await tasksApi.updateTask(task.id, { description });
                setTaskData(response.task);
                onUpdate?.(response.task);
            } catch (error) {
                toast.error('Failed to update description');
            } finally {
                setIsSaving(false);
            }
        }
    };

    // Toggle subtask
    const handleToggleSubtask = async (subtaskId) => {
        try {
            const response = await tasksApi.toggleSubtask(subtaskId);
            setTaskData((prev) => ({
                ...prev,
                subtasks: prev.subtasks.map((s) =>
                    s.id === subtaskId ? response.subtask : s
                ),
            }));
        } catch (error) {
            toast.error('Failed to toggle subtask');
        }
    };

    // Add subtask
    const handleAddSubtask = async (e) => {
        e.preventDefault();
        if (!newSubtask.trim()) return;

        try {
            const response = await tasksApi.createSubtask(task.id, { title: newSubtask });
            setTaskData((prev) => ({
                ...prev,
                subtasks: [...(prev.subtasks || []), response.subtask],
            }));
            setNewSubtask('');
        } catch (error) {
            toast.error('Failed to add subtask');
        }
    };

    // Delete task
    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this task?')) return;

        setIsDeleting(true);
        try {
            await tasksApi.deleteTask(task.id);
            onDelete?.(task.id);
        } catch (error) {
            toast.error('Failed to delete task');
            setIsDeleting(false);
        }
    };

    if (isLoading) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl mx-4 p-8 flex items-center justify-center">
                    <Loader2 size={32} className="animate-spin text-indigo-600" />
                </div>
            </div>
        );
    }

    if (!taskData) return null;

    const subtaskProgress = {
        completed: taskData.subtasks?.filter((s) => s.is_completed).length || 0,
        total: taskData.subtasks?.length || 0,
    };

    return (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 overflow-y-auto py-8">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl mx-4 my-auto">
                {/* Header */}
                <div className="flex items-start justify-between p-4 border-b border-gray-200">
                    <div className="flex-1 mr-4">
                        {editingTitle ? (
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                onBlur={handleSaveTitle}
                                onKeyDown={(e) => e.key === 'Enter' && handleSaveTitle()}
                                className="text-xl font-semibold text-gray-900 w-full border-b-2 border-indigo-500 outline-none"
                                autoFocus
                            />
                        ) : (
                            <h2
                                onClick={() => setEditingTitle(true)}
                                className="text-xl font-semibold text-gray-900 cursor-pointer hover:text-indigo-600"
                            >
                                {taskData.title}
                            </h2>
                        )}
                        <p className="text-sm text-gray-500 mt-1">
                            Created by {taskData.creator?.name || 'Unknown'}
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-4 grid grid-cols-3 gap-6">
                    {/* Main Content */}
                    <div className="col-span-2 space-y-6">
                        {/* Description */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Description
                            </label>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                onBlur={handleSaveDescription}
                                className="input min-h-32 resize-none"
                                placeholder="Add a description..."
                            />
                        </div>

                        {/* Subtasks */}
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                                    <CheckSquare size={16} />
                                    Subtasks
                                    {subtaskProgress.total > 0 && (
                                        <span className="text-gray-400">
                                            ({subtaskProgress.completed}/{subtaskProgress.total})
                                        </span>
                                    )}
                                </label>
                            </div>

                            {/* Subtask List */}
                            <div className="space-y-2 mb-3">
                                {taskData.subtasks?.map((subtask) => (
                                    <label
                                        key={subtask.id}
                                        className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={subtask.is_completed}
                                            onChange={() => handleToggleSubtask(subtask.id)}
                                            className="w-4 h-4 text-indigo-600 rounded border-gray-300"
                                        />
                                        <span className={subtask.is_completed ? 'line-through text-gray-400' : ''}>
                                            {subtask.title}
                                        </span>
                                    </label>
                                ))}
                            </div>

                            {/* Add Subtask */}
                            <form onSubmit={handleAddSubtask} className="flex gap-2">
                                <input
                                    type="text"
                                    value={newSubtask}
                                    onChange={(e) => setNewSubtask(e.target.value)}
                                    className="input flex-1"
                                    placeholder="Add a subtask..."
                                />
                                <button type="submit" className="btn btn-secondary">
                                    Add
                                </button>
                            </form>
                        </div>

                        {/* Comments Section */}
                        <div>
                            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
                                <MessageSquare size={16} />
                                Comments ({taskData.comments?.length || 0})
                            </label>

                            {/* Comment Input */}
                            <form onSubmit={async (e) => {
                                e.preventDefault();
                                if (!newComment.trim()) return;
                                setIsPostingComment(true);
                                try {
                                    const response = await tasksApi.createComment(task.id, { content: newComment });
                                    setTaskData((prev) => ({
                                        ...prev,
                                        comments: [response.comment, ...(prev.comments || [])],
                                    }));
                                    setNewComment('');
                                    toast.success('Comment added');
                                } catch (error) {
                                    toast.error('Failed to add comment');
                                } finally {
                                    setIsPostingComment(false);
                                }
                            }} className="flex gap-2 mb-4">
                                <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-medium flex-shrink-0">
                                    {user?.name?.charAt(0) || 'U'}
                                </div>
                                <div className="flex-1 flex gap-2">
                                    <input
                                        type="text"
                                        value={newComment}
                                        onChange={(e) => setNewComment(e.target.value)}
                                        className="input flex-1"
                                        placeholder="Write a comment..."
                                    />
                                    <button
                                        type="submit"
                                        disabled={isPostingComment || !newComment.trim()}
                                        className="btn btn-primary px-3"
                                    >
                                        {isPostingComment ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                                    </button>
                                </div>
                            </form>

                            {/* Comments List */}
                            <div className="space-y-3 max-h-48 overflow-y-auto">
                                {taskData.comments?.length === 0 && (
                                    <p className="text-sm text-gray-400 text-center py-4">No comments yet</p>
                                )}
                                {taskData.comments?.map((comment) => (
                                    <div key={comment.id} className="flex gap-2 group">
                                        <div className="w-8 h-8 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center text-xs font-medium flex-shrink-0">
                                            {comment.user?.name?.charAt(0) || 'U'}
                                        </div>
                                        <div className="flex-1 bg-gray-50 rounded-lg p-2">
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="text-sm font-medium text-gray-900">
                                                    {comment.user?.name || 'Unknown'}
                                                </span>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs text-gray-400">
                                                        {new Date(comment.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                                                    </span>
                                                    {comment.user?.id === user?.id && (
                                                        <button
                                                            onClick={async () => {
                                                                try {
                                                                    await tasksApi.deleteComment(comment.id);
                                                                    setTaskData((prev) => ({
                                                                        ...prev,
                                                                        comments: prev.comments.filter((c) => c.id !== comment.id),
                                                                    }));
                                                                } catch (error) {
                                                                    toast.error('Failed to delete comment');
                                                                }
                                                            }}
                                                            className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-opacity"
                                                        >
                                                            <Trash2 size={12} />
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                            <p className="text-sm text-gray-700">{comment.content}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-4">
                        {/* Priority */}
                        <div>
                            <label className="block text-xs font-medium text-gray-500 uppercase mb-1">
                                Priority
                            </label>
                            <span className={`
                inline-flex items-center px-2.5 py-1 rounded-full text-sm font-medium
                ${taskData.priority === 'urgent' ? 'bg-red-100 text-red-700' :
                                    taskData.priority === 'high' ? 'bg-orange-100 text-orange-700' :
                                        taskData.priority === 'low' ? 'bg-gray-100 text-gray-600' :
                                            'bg-blue-100 text-blue-700'}
              `}>
                                {taskData.priority
                                    ? taskData.priority.charAt(0).toUpperCase() + taskData.priority.slice(1)
                                    : 'Medium'}
                            </span>
                        </div>

                        {/* Due Date */}
                        <div>
                            <label className="flex items-center gap-1 text-xs font-medium text-gray-500 uppercase mb-1">
                                <Calendar size={12} />
                                Due Date
                            </label>
                            <p className={`text-sm ${taskData.is_overdue ? 'text-red-600 font-medium' : 'text-gray-700'}`}>
                                {taskData.due_date
                                    ? new Date(taskData.due_date).toLocaleDateString('id-ID', {
                                        day: 'numeric',
                                        month: 'long',
                                        year: 'numeric',
                                    })
                                    : 'No due date'}
                            </p>
                        </div>

                        {/* Assignee */}
                        <div>
                            <label className="flex items-center gap-1 text-xs font-medium text-gray-500 uppercase mb-1">
                                <User size={12} />
                                Assignee
                            </label>
                            {taskData.assignee ? (
                                <div className="flex items-center gap-2">
                                    <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-medium">
                                        {taskData.assignee.initials || taskData.assignee.name?.charAt(0)}
                                    </div>
                                    <span className="text-sm text-gray-700">{taskData.assignee.name}</span>
                                </div>
                            ) : (
                                <p className="text-sm text-gray-400">Unassigned</p>
                            )}
                        </div>

                        {/* Tags */}
                        {taskData.tags?.length > 0 && (
                            <div>
                                <label className="flex items-center gap-1 text-xs font-medium text-gray-500 uppercase mb-1">
                                    <Tag size={12} />
                                    Tags
                                </label>
                                <div className="flex flex-wrap gap-1">
                                    {taskData.tags.map((tag) => (
                                        <span
                                            key={tag.id}
                                            className="px-2 py-0.5 text-xs rounded-full text-white"
                                            style={{ backgroundColor: tag.color }}
                                        >
                                            {tag.name}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Attachments */}
                        <div>
                            <label className="flex items-center gap-1 text-xs font-medium text-gray-500 uppercase mb-2">
                                <Paperclip size={12} />
                                Attachments ({taskData.attachments?.length || 0})
                            </label>

                            {/* Upload Button */}
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    setIsUploading(true);
                                    try {
                                        const response = await attachmentsApi.uploadAttachment(task.id, file);
                                        setTaskData((prev) => ({
                                            ...prev,
                                            attachments: [response.attachment, ...(prev.attachments || [])],
                                        }));
                                        toast.success('File uploaded');
                                    } catch (error) {
                                        toast.error('Failed to upload file');
                                    } finally {
                                        setIsUploading(false);
                                        e.target.value = '';
                                    }
                                }}
                                className="hidden"
                            />
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                disabled={isUploading}
                                className="w-full btn btn-secondary text-sm mb-2"
                            >
                                {isUploading ? (
                                    <><Loader2 size={14} className="animate-spin" /> Uploading...</>
                                ) : (
                                    <><Upload size={14} /> Add File</>
                                )}
                            </button>

                            {/* Attachments List */}
                            <div className="space-y-1 max-h-32 overflow-y-auto">
                                {taskData.attachments?.map((attachment) => (
                                    <div
                                        key={attachment.id}
                                        className="flex items-center gap-2 p-2 bg-gray-50 rounded hover:bg-gray-100 group"
                                    >
                                        {attachment.mime_type?.startsWith('image/') ? (
                                            <Image size={14} className="text-indigo-500 flex-shrink-0" />
                                        ) : (
                                            <File size={14} className="text-gray-500 flex-shrink-0" />
                                        )}
                                        <span className="text-xs text-gray-700 truncate flex-1" title={attachment.name}>
                                            {attachment.name}
                                        </span>
                                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100">
                                            <button
                                                onClick={async () => {
                                                    try {
                                                        const blob = await attachmentsApi.downloadAttachment(attachment.id);
                                                        const url = window.URL.createObjectURL(blob);
                                                        const link = document.createElement('a');
                                                        link.href = url;
                                                        link.download = attachment.name;
                                                        link.click();
                                                        window.URL.revokeObjectURL(url);
                                                    } catch (error) {
                                                        toast.error('Failed to download');
                                                    }
                                                }}
                                                className="text-gray-400 hover:text-indigo-600"
                                            >
                                                <Download size={12} />
                                            </button>
                                            <button
                                                onClick={async () => {
                                                    try {
                                                        await attachmentsApi.deleteAttachment(attachment.id);
                                                        setTaskData((prev) => ({
                                                            ...prev,
                                                            attachments: prev.attachments.filter((a) => a.id !== attachment.id),
                                                        }));
                                                    } catch (error) {
                                                        toast.error('Failed to delete');
                                                    }
                                                }}
                                                className="text-gray-400 hover:text-red-500"
                                            >
                                                <Trash2 size={12} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                                {(!taskData.attachments || taskData.attachments.length === 0) && (
                                    <p className="text-xs text-gray-400 text-center py-2">No files</p>
                                )}
                            </div>
                        </div>

                        {/* Delete Button */}
                        <div className="pt-4 border-t border-gray-200">
                            <button
                                onClick={handleDelete}
                                disabled={isDeleting}
                                className="btn btn-ghost text-red-600 hover:bg-red-50 w-full"
                            >
                                {isDeleting ? (
                                    <Loader2 size={16} className="animate-spin" />
                                ) : (
                                    <Trash2 size={16} />
                                )}
                                Delete Task
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
