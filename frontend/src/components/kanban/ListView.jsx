import { Calendar, User, Flag } from 'lucide-react';

const priorityColors = {
    urgent: 'bg-red-100 text-red-700',
    high: 'bg-orange-100 text-orange-700',
    medium: 'bg-blue-100 text-blue-700',
    low: 'bg-gray-100 text-gray-600',
};

export default function ListView({ columns, onTaskClick }) {
    const allTasks = columns.flatMap(col =>
        (col.tasks || []).map(task => ({ ...task, columnName: col.name, columnId: col.id }))
    );

    const formatDate = (dateStr) => {
        if (!dateStr) return null;
        const date = new Date(dateStr);
        return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
    };

    const isOverdue = (dateStr) => {
        if (!dateStr) return false;
        return new Date(dateStr) < new Date() && new Date(dateStr).toDateString() !== new Date().toDateString();
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden h-full flex flex-col">

            {/* Horizontal Scroll Wrapper */}
            <div className="flex-1 overflow-x-auto overflow-y-hidden">
                <div className="min-w-[800px] h-full flex flex-col">
                    {/* Table Header */}
                    <div className="grid grid-cols-12 gap-4 px-4 py-3 bg-gray-50 border-b border-gray-200 text-xs font-medium text-gray-500 uppercase flex-shrink-0">
                        <div className="col-span-5">Task</div>
                        <div className="col-span-2">Status</div>
                        <div className="col-span-2">Priority</div>
                        <div className="col-span-2">Due Date</div>
                        <div className="col-span-1">Assignee</div>
                    </div>

                    {/* Task Rows (Vertical Scroll) */}
                    <div className="divide-y divide-gray-100 flex-1 overflow-y-auto">
                        {allTasks.length === 0 ? (
                            <div className="px-4 py-12 text-center text-gray-400">
                                No tasks found
                            </div>
                        ) : (
                            allTasks.map((task) => (
                                <div
                                    key={task.id}
                                    onClick={() => onTaskClick(task)}
                                    className="grid grid-cols-12 gap-4 px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors items-center"
                                >
                                    <div className="col-span-5">
                                        <div className="flex items-center gap-2">
                                            <span className="font-medium text-gray-900 truncate">
                                                {task.title}
                                            </span>
                                            {task.tags?.length > 0 && (
                                                <div className="flex gap-1">
                                                    {task.tags.slice(0, 2).map(tag => (
                                                        <span
                                                            key={tag.id}
                                                            className="px-1.5 py-0.5 text-xs rounded text-white"
                                                            style={{ backgroundColor: tag.color }}
                                                        >
                                                            {tag.name}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="col-span-2">
                                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                                            {task.columnName}
                                        </span>
                                    </div>

                                    <div className="col-span-2">
                                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${priorityColors[task.priority] || priorityColors.medium}`}>
                                            <Flag size={12} />
                                            {task.priority ? task.priority.charAt(0).toUpperCase() + task.priority.slice(1) : 'Medium'}
                                        </span>
                                    </div>

                                    <div className="col-span-2">
                                        {task.due_date ? (
                                            <span className={`inline-flex items-center gap-1 text-sm ${isOverdue(task.due_date) ? 'text-red-600 font-medium' : 'text-gray-600'}`}>
                                                <Calendar size={14} />
                                                {formatDate(task.due_date)}
                                            </span>
                                        ) : (
                                            <span className="text-sm text-gray-300">—</span>
                                        )}
                                    </div>

                                    <div className="col-span-1">
                                        {task.assignee ? (
                                            <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-medium">
                                                {task.assignee.initials || task.assignee.name?.charAt(0)}
                                            </div>
                                        ) : (
                                            <User size={14} className="text-gray-300" />
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {/* Summary - Footer remains fixed width/responsive outside X-scroll */}
            <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 flex items-center justify-between text-sm flex-shrink-0 z-10">
                <span className="text-gray-500">
                    {allTasks.length} tasks total
                </span>
                <div className="flex gap-4 text-gray-500 overflow-x-auto no-scrollbar">
                    {columns.map(col => (
                        <span key={col.id} className="whitespace-nowrap">
                            {col.name}: <span className="font-medium text-gray-700">{col.tasks?.length || 0}</span>
                        </span>
                    ))}
                </div>
            </div>
        </div>
    );
}
