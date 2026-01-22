import { useState, useMemo } from 'react';
import { Filter, X, User, Flag, Calendar, ChevronDown } from 'lucide-react';

export default function TaskFilter({ columns, members, onFilterChange }) {
    const [isOpen, setIsOpen] = useState(false);
    const [filters, setFilters] = useState({
        priority: '',
        assignee: '',
        dueDate: '',
    });

    const activeFilterCount = useMemo(() => {
        return Object.values(filters).filter(v => v !== '').length;
    }, [filters]);

    const handleFilterChange = (key, value) => {
        const newFilters = { ...filters, [key]: value };
        setFilters(newFilters);
        onFilterChange?.(newFilters);
    };

    const clearFilters = () => {
        const emptyFilters = { priority: '', assignee: '', dueDate: '' };
        setFilters(emptyFilters);
        onFilterChange?.(emptyFilters);
    };

    const priorities = [
        { value: 'low', label: 'Low', color: 'text-gray-600' },
        { value: 'medium', label: 'Medium', color: 'text-yellow-600' },
        { value: 'high', label: 'High', color: 'text-orange-600' },
        { value: 'urgent', label: 'Urgent', color: 'text-red-600' },
    ];

    const dueDateOptions = [
        { value: 'overdue', label: 'Overdue' },
        { value: 'today', label: 'Due Today' },
        { value: 'week', label: 'Due This Week' },
        { value: 'no-date', label: 'No Due Date' },
    ];

    return (
        <div className="relative">
            {/* Filter Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg border transition-colors ${activeFilterCount > 0
                        ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                        : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
            >
                <Filter size={16} />
                <span>Filter</span>
                {activeFilterCount > 0 && (
                    <span className="w-5 h-5 flex items-center justify-center bg-indigo-600 text-white text-xs rounded-full">
                        {activeFilterCount}
                    </span>
                )}
                <ChevronDown size={14} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Active Filters Pills */}
            {activeFilterCount > 0 && (
                <div className="flex items-center gap-2 mt-2">
                    {filters.priority && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                            <Flag size={12} />
                            {priorities.find(p => p.value === filters.priority)?.label}
                            <button onClick={() => handleFilterChange('priority', '')} className="hover:text-red-600">
                                <X size={12} />
                            </button>
                        </span>
                    )}
                    {filters.assignee && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                            <User size={12} />
                            {members?.find(m => String(m.id) === filters.assignee)?.name || 'Assigned'}
                            <button onClick={() => handleFilterChange('assignee', '')} className="hover:text-red-600">
                                <X size={12} />
                            </button>
                        </span>
                    )}
                    {filters.dueDate && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                            <Calendar size={12} />
                            {dueDateOptions.find(d => d.value === filters.dueDate)?.label}
                            <button onClick={() => handleFilterChange('dueDate', '')} className="hover:text-red-600">
                                <X size={12} />
                            </button>
                        </span>
                    )}
                    <button
                        onClick={clearFilters}
                        className="text-xs text-gray-500 hover:text-red-600"
                    >
                        Clear all
                    </button>
                </div>
            )}

            {/* Dropdown */}
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <div
                        className="fixed inset-0 z-10"
                        onClick={() => setIsOpen(false)}
                    />

                    {/* Dropdown Panel */}
                    <div className="absolute top-full left-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-gray-200 z-20 p-4 space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="font-medium text-gray-900">Filters</h3>
                            {activeFilterCount > 0 && (
                                <button
                                    onClick={clearFilters}
                                    className="text-xs text-gray-500 hover:text-red-600"
                                >
                                    Clear all
                                </button>
                            )}
                        </div>

                        {/* Priority Filter */}
                        <div>
                            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                <Flag size={14} />
                                Priority
                            </label>
                            <select
                                value={filters.priority}
                                onChange={(e) => handleFilterChange('priority', e.target.value)}
                                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                            >
                                <option value="">All Priorities</option>
                                {priorities.map(p => (
                                    <option key={p.value} value={p.value}>{p.label}</option>
                                ))}
                            </select>
                        </div>

                        {/* Assignee Filter */}
                        <div>
                            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                <User size={14} />
                                Assignee
                            </label>
                            <select
                                value={filters.assignee}
                                onChange={(e) => handleFilterChange('assignee', e.target.value)}
                                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                            >
                                <option value="">All Assignees</option>
                                <option value="unassigned">Unassigned</option>
                                {members?.map(m => (
                                    <option key={m.id} value={m.id}>{m.name}</option>
                                ))}
                            </select>
                        </div>

                        {/* Due Date Filter */}
                        <div>
                            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                <Calendar size={14} />
                                Due Date
                            </label>
                            <select
                                value={filters.dueDate}
                                onChange={(e) => handleFilterChange('dueDate', e.target.value)}
                                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                            >
                                <option value="">All Dates</option>
                                {dueDateOptions.map(d => (
                                    <option key={d.value} value={d.value}>{d.label}</option>
                                ))}
                            </select>
                        </div>

                        {/* Apply Button */}
                        <button
                            onClick={() => setIsOpen(false)}
                            className="w-full btn btn-primary text-sm"
                        >
                            Apply Filters
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}

// Helper function to filter tasks based on filters
export function filterTasks(tasks, filters) {
    if (!tasks) return [];

    return tasks.filter(task => {
        // Priority filter
        if (filters.priority && task.priority !== filters.priority) {
            return false;
        }

        // Assignee filter
        if (filters.assignee) {
            if (filters.assignee === 'unassigned') {
                if (task.assignee_id) return false;
            } else {
                if (String(task.assignee_id) !== filters.assignee) return false;
            }
        }

        // Due date filter
        if (filters.dueDate && task.due_date) {
            const dueDate = new Date(task.due_date);
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const endOfWeek = new Date(today);
            endOfWeek.setDate(today.getDate() + (7 - today.getDay()));

            switch (filters.dueDate) {
                case 'overdue':
                    if (dueDate >= today) return false;
                    break;
                case 'today':
                    const dueDateStr = dueDate.toDateString();
                    const todayStr = today.toDateString();
                    if (dueDateStr !== todayStr) return false;
                    break;
                case 'week':
                    if (dueDate < today || dueDate > endOfWeek) return false;
                    break;
                case 'no-date':
                    return false; // Has a date, so skip
            }
        } else if (filters.dueDate === 'no-date' && task.due_date) {
            return false;
        } else if (filters.dueDate === 'no-date' && !task.due_date) {
            return true;
        }

        return true;
    });
}
