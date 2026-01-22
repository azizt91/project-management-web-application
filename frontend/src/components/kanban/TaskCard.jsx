import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
    Calendar,
    MessageSquare,
    Paperclip,
    CheckSquare,
    User,
    AlertCircle,
} from 'lucide-react';

// Priority color mapping
const priorityColors = {
    low: 'bg-gray-100 text-gray-600',
    medium: 'bg-blue-100 text-blue-600',
    high: 'bg-orange-100 text-orange-600',
    urgent: 'bg-red-100 text-red-600',
};

export default function TaskCard({ task, onClick }) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({
        id: task.id,
        data: {
            type: 'task',
            task,
        },
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    // Calculate subtask progress
    const subtaskProgress = task.subtask_progress || { completed: 0, total: 0 };
    const hasSubtasks = subtaskProgress.total > 0;

    // Check if overdue
    const isOverdue = task.is_overdue && !task.completed_at;

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            onClick={() => onClick?.(task)}
            className={`
        bg-white rounded-lg border border-gray-200 p-3 cursor-grab active:cursor-grabbing
        hover:border-indigo-300 hover:shadow-md transition-all
        ${isDragging ? 'opacity-50 shadow-lg scale-105' : ''}
        ${task.completed_at ? 'opacity-60' : ''}
      `}
        >
            {/* Tags */}
            {task.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-2">
                    {task.tags.map((tag) => (
                        <span
                            key={tag.id}
                            className="px-2 py-0.5 text-xs font-medium rounded-full text-white"
                            style={{ backgroundColor: tag.color }}
                        >
                            {tag.name}
                        </span>
                    ))}
                </div>
            )}

            {/* Title */}
            <h4 className={`text-sm font-medium text-gray-900 mb-2 ${task.completed_at ? 'line-through' : ''}`}>
                {task.title}
            </h4>

            {/* Priority Badge */}
            {task.priority && task.priority !== 'medium' && (
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full mb-2 ${priorityColors[task.priority]}`}>
                    {task.priority === 'urgent' && <AlertCircle size={10} />}
                    {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                </span>
            )}

            {/* Footer: Meta info */}
            <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-100">
                <div className="flex items-center gap-3 text-xs text-gray-500">
                    {/* Due Date */}
                    {task.due_date && (
                        <span className={`flex items-center gap-1 ${isOverdue ? 'text-red-500 font-medium' : ''}`}>
                            <Calendar size={12} />
                            {new Date(task.due_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                        </span>
                    )}

                    {/* Comments Count */}
                    {task.comments_count > 0 && (
                        <span className="flex items-center gap-1">
                            <MessageSquare size={12} />
                            {task.comments_count}
                        </span>
                    )}

                    {/* Attachments Count */}
                    {task.attachments_count > 0 && (
                        <span className="flex items-center gap-1">
                            <Paperclip size={12} />
                            {task.attachments_count}
                        </span>
                    )}

                    {/* Subtasks Progress */}
                    {hasSubtasks && (
                        <span className="flex items-center gap-1">
                            <CheckSquare size={12} />
                            {subtaskProgress.completed}/{subtaskProgress.total}
                        </span>
                    )}
                </div>

                {/* Assignee Avatar */}
                {task.assignee && (
                    <div
                        className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-medium overflow-hidden"
                        title={task.assignee.name}
                    >
                        {task.assignee.avatar_path ? (
                            <img
                                src={`${import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'}/storage/${task.assignee.avatar_path}`}
                                alt={task.assignee.name}
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            task.assignee.initials || task.assignee.name?.charAt(0)
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
