import { useState, useCallback, useMemo } from 'react';
import {
    DndContext,
    DragOverlay,
    closestCorners,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import KanbanColumn from './KanbanColumn';
import TaskCard from './TaskCard';
import { Plus } from 'lucide-react';

export default function KanbanBoard({
    columns,
    onTaskMove,
    onAddTask,
    onTaskClick,
    onAddColumn,
    onEditColumn,
}) {
    const [activeTask, setActiveTask] = useState(null);

    // Configure sensors for drag detection
    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8, // Minimum drag distance before activation
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    // Get tasks organized by column
    const tasksByColumn = useMemo(() => {
        const map = {};
        columns.forEach((column) => {
            map[column.id] = column.tasks || [];
        });
        return map;
    }, [columns]);

    // Find which column a task belongs to
    const findColumnByTaskId = useCallback((taskId) => {
        for (const column of columns) {
            const task = column.tasks?.find((t) => t.id === taskId);
            if (task) return column;
        }
        return null;
    }, [columns]);

    // Handle drag start
    const handleDragStart = (event) => {
        const { active } = event;
        const column = findColumnByTaskId(active.id);
        if (column) {
            const task = column.tasks.find((t) => t.id === active.id);
            setActiveTask(task);
        }
    };

    // Handle drag over (for visual feedback)
    const handleDragOver = (event) => {
        // Could add column highlighting here
    };

    // Handle drag end
    const handleDragEnd = (event) => {
        const { active, over } = event;
        setActiveTask(null);

        if (!over) return;

        const activeId = active.id;
        const overId = over.id;

        // Find source column
        const sourceColumn = findColumnByTaskId(activeId);
        if (!sourceColumn) return;

        // Determine target column
        let targetColumn;
        let targetPosition;

        // Check if dropped on a column header
        if (String(overId).startsWith('column-')) {
            const columnId = parseInt(String(overId).replace('column-', ''));
            targetColumn = columns.find((c) => c.id === columnId);
            // Calculate position at the end
            targetPosition = (targetColumn?.tasks?.length || 0) * 1000 + 1000;
        } else {
            // Dropped on another task
            targetColumn = findColumnByTaskId(overId);
            if (targetColumn) {
                const tasks = targetColumn.tasks || [];
                const overIndex = tasks.findIndex((t) => t.id === overId);

                if (overIndex >= 0) {
                    // Calculate fractional position
                    const prevPosition = overIndex > 0 ? tasks[overIndex - 1].position : 0;
                    const currentPosition = tasks[overIndex].position;
                    targetPosition = (prevPosition + currentPosition) / 2;
                }
            }
        }

        if (!targetColumn) return;

        // Only call onTaskMove if something changed
        if (sourceColumn.id !== targetColumn.id || activeId !== overId) {
            onTaskMove?.(activeId, targetColumn.id, targetPosition);
        }
    };

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
        >
            <div
                className="flex gap-4 overflow-x-auto pb-4 h-full scroll-smooth"
                style={{
                    WebkitOverflowScrolling: 'touch', // Smooth scrolling on iOS
                    scrollbarWidth: 'thin',
                }}
            >
                {/* Columns */}
                {columns.map((column) => (
                    <KanbanColumn
                        key={column.id}
                        column={column}
                        tasks={tasksByColumn[column.id] || []}
                        onAddTask={onAddTask}
                        onTaskClick={onTaskClick}
                        onEditColumn={onEditColumn}
                    />
                ))}

                {/* Add Column Button */}
                <button
                    onClick={onAddColumn}
                    className="flex flex-col items-center justify-center w-72 min-w-[288px] flex-shrink-0 h-32 bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl text-gray-400 hover:text-gray-600 hover:border-gray-400 hover:bg-gray-100 transition-all"
                >
                    <Plus size={24} />
                    <span className="text-sm mt-1">Add Column</span>
                </button>
            </div>

            {/* Drag Overlay - shows the dragged item */}
            <DragOverlay>
                {activeTask ? (
                    <div className="rotate-3 opacity-90">
                        <TaskCard task={activeTask} />
                    </div>
                ) : null}
            </DragOverlay>
        </DndContext>
    );
}
