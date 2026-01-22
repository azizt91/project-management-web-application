import { useMemo } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import TaskCard from './TaskCard';
import { Plus, MoreHorizontal } from 'lucide-react';

export default function KanbanColumn({ column, tasks, onAddTask, onTaskClick, onEditColumn }) {
    const { setNodeRef, isOver } = useDroppable({
        id: `column-${column.id}`,
        data: {
            type: 'column',
            column,
        },
    });

    // Task IDs for sortable context
    const taskIds = useMemo(() => tasks.map((task) => task.id), [tasks]);

    // Check WIP limit
    const isAtLimit = column.task_limit && tasks.length >= column.task_limit;

    return (
        <div
            className={`
        flex flex-col w-72 min-w-[288px] flex-shrink-0 bg-gray-100 rounded-xl
        ${isOver ? 'ring-2 ring-indigo-400 ring-inset' : ''}
      `}
        >
            {/* Column Header */}
            <div className="flex items-center justify-between p-3 border-b border-gray-200">
                <div className="flex items-center gap-2">
                    {/* Color indicator */}
                    {column.color && (
                        <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: column.color }}
                        />
                    )}
                    <h3 className="font-semibold text-gray-900 text-sm">{column.name}</h3>
                    <span className="px-2 py-0.5 text-xs font-medium bg-gray-200 text-gray-600 rounded-full">
                        {tasks.length}
                        {column.task_limit && `/${column.task_limit}`}
                    </span>
                </div>
                <div className="flex items-center gap-1">
                    <button
                        onClick={() => onAddTask?.(column)}
                        disabled={isAtLimit}
                        className={`p-1 rounded hover:bg-gray-200 transition-colors ${isAtLimit ? 'opacity-50 cursor-not-allowed' : 'text-gray-500 hover:text-gray-700'
                            }`}
                        title={isAtLimit ? 'Column at WIP limit' : 'Add task'}
                    >
                        <Plus size={16} />
                    </button>
                    <button
                        onClick={() => onEditColumn?.(column)}
                        className="p-1 text-gray-500 hover:text-gray-700 rounded hover:bg-gray-200 transition-colors"
                    >
                        <MoreHorizontal size={16} />
                    </button>
                </div>
            </div>

            {/* Tasks Container */}
            <div
                ref={setNodeRef}
                className="flex-1 p-2 space-y-2 overflow-y-auto min-h-32"
            >
                <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
                    {tasks.map((task) => (
                        <TaskCard
                            key={task.id}
                            task={task}
                            onClick={onTaskClick}
                        />
                    ))}
                </SortableContext>

                {/* Empty State */}
                {tasks.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-8 text-gray-400">
                        <p className="text-sm">No tasks yet</p>
                        <button
                            onClick={() => onAddTask?.(column)}
                            className="mt-2 text-xs text-indigo-500 hover:text-indigo-600"
                        >
                            + Add a task
                        </button>
                    </div>
                )}
            </div>

            {/* WIP Limit Warning */}
            {isAtLimit && (
                <div className="p-2 bg-amber-50 border-t border-amber-200 text-xs text-amber-700 text-center">
                    WIP limit reached
                </div>
            )}
        </div>
    );
}
