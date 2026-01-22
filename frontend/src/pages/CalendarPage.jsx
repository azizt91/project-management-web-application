import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useWorkspace } from '../contexts/WorkspaceContext';
import * as workspacesApi from '../api/workspaces';
import {
    ChevronLeft,
    ChevronRight,
    Calendar as CalendarIcon,
    Clock,
    Flag,
    Loader2,
} from 'lucide-react';

// Priority colors
const PRIORITY_COLORS = {
    low: 'bg-gray-100 text-gray-700 border-gray-300',
    medium: 'bg-yellow-50 text-yellow-700 border-yellow-300',
    high: 'bg-orange-50 text-orange-700 border-orange-300',
    urgent: 'bg-red-50 text-red-700 border-red-300',
};

// Calendar Day Component
function CalendarDay({ date, tasks, isToday, isCurrentMonth, onClick }) {
    const dayTasks = tasks.filter(task => {
        if (!task.due_date) return false;
        const taskDate = new Date(task.due_date);
        return taskDate.toDateString() === date.toDateString();
    });

    const isOverdue = date < new Date() && !isToday;

    return (
        <div
            className={`min-h-[100px] p-1 border-r border-b border-gray-200 ${!isCurrentMonth ? 'bg-gray-50' : 'bg-white'
                } ${isToday ? 'bg-indigo-50' : ''}`}
        >
            <div className={`text-sm font-medium mb-1 ${isToday ? 'text-indigo-600' : !isCurrentMonth ? 'text-gray-400' : 'text-gray-700'
                }`}>
                {date.getDate()}
            </div>
            <div className="space-y-1">
                {dayTasks.slice(0, 3).map((task) => (
                    <Link
                        key={task.id}
                        to={`/projects/${task.project_uuid}`}
                        className={`block text-xs px-1.5 py-0.5 rounded truncate border ${PRIORITY_COLORS[task.priority] || PRIORITY_COLORS.low
                            } hover:opacity-80 transition-opacity`}
                        title={task.title}
                    >
                        {task.title}
                    </Link>
                ))}
                {dayTasks.length > 3 && (
                    <div className="text-xs text-gray-500 px-1">
                        +{dayTasks.length - 3} more
                    </div>
                )}
            </div>
        </div>
    );
}

// Calendar Component
function Calendar({ tasks, currentDate, onDateChange }) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    // Get first day of month and calculate calendar grid
    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);
    const startDay = firstDayOfMonth.getDay(); // 0 = Sunday

    // Generate calendar days
    const calendarDays = useMemo(() => {
        const days = [];

        // Previous month days
        const prevMonth = new Date(year, month, 0);
        for (let i = startDay - 1; i >= 0; i--) {
            days.push({
                date: new Date(year, month - 1, prevMonth.getDate() - i),
                isCurrentMonth: false,
            });
        }

        // Current month days
        for (let i = 1; i <= lastDayOfMonth.getDate(); i++) {
            days.push({
                date: new Date(year, month, i),
                isCurrentMonth: true,
            });
        }

        // Next month days
        const remainingDays = 42 - days.length; // 6 rows * 7 days
        for (let i = 1; i <= remainingDays; i++) {
            days.push({
                date: new Date(year, month + 1, i),
                isCurrentMonth: false,
            });
        }

        return days;
    }, [year, month, startDay, lastDayOfMonth]);

    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const goToPrevMonth = () => {
        onDateChange(new Date(year, month - 1, 1));
    };

    const goToNextMonth = () => {
        onDateChange(new Date(year, month + 1, 1));
    };

    const goToToday = () => {
        onDateChange(new Date());
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
                <div className="flex items-center gap-4">
                    <h2 className="text-xl font-bold text-gray-900">
                        {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                    </h2>
                    <button
                        onClick={goToToday}
                        className="px-3 py-1 text-sm text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                    >
                        Today
                    </button>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={goToPrevMonth}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <ChevronLeft size={20} />
                    </button>
                    <button
                        onClick={goToNextMonth}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <ChevronRight size={20} />
                    </button>
                </div>
            </div>

            {/* Week days header */}
            <div className="grid grid-cols-7 border-b border-gray-200">
                {weekDays.map((day) => (
                    <div
                        key={day}
                        className="py-2 text-center text-sm font-medium text-gray-500 border-r last:border-r-0"
                    >
                        {day}
                    </div>
                ))}
            </div>

            {/* Calendar grid */}
            <div className="grid grid-cols-7">
                {calendarDays.map((day, index) => (
                    <CalendarDay
                        key={index}
                        date={day.date}
                        tasks={tasks}
                        isToday={day.date.toDateString() === today.toDateString()}
                        isCurrentMonth={day.isCurrentMonth}
                    />
                ))}
            </div>
        </div>
    );
}

// Upcoming Tasks Sidebar
function UpcomingTasks({ tasks }) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcomingTasks = tasks
        .filter(task => task.due_date)
        .sort((a, b) => new Date(a.due_date) - new Date(b.due_date))
        .slice(0, 10);

    const overdueCount = tasks.filter(task => {
        if (!task.due_date) return false;
        return new Date(task.due_date) < today;
    }).length;

    const todayCount = tasks.filter(task => {
        if (!task.due_date) return false;
        return new Date(task.due_date).toDateString() === today.toDateString();
    }).length;

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Overview</h3>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="p-3 bg-red-50 rounded-lg">
                    <div className="text-2xl font-bold text-red-600">{overdueCount}</div>
                    <div className="text-xs text-red-600">Overdue</div>
                </div>
                <div className="p-3 bg-indigo-50 rounded-lg">
                    <div className="text-2xl font-bold text-indigo-600">{todayCount}</div>
                    <div className="text-xs text-indigo-600">Due Today</div>
                </div>
            </div>

            <h4 className="text-sm font-medium text-gray-700 mb-3">Upcoming Tasks</h4>

            {upcomingTasks.length === 0 ? (
                <p className="text-sm text-gray-500">No upcoming tasks with due dates</p>
            ) : (
                <div className="space-y-2">
                    {upcomingTasks.map((task) => {
                        const dueDate = new Date(task.due_date);
                        const isOverdue = dueDate < today;
                        const isToday = dueDate.toDateString() === today.toDateString();

                        return (
                            <Link
                                key={task.id}
                                to={`/projects/${task.project_uuid}`}
                                className="block p-2 hover:bg-gray-50 rounded-lg transition-colors"
                            >
                                <div className="flex items-start gap-2">
                                    <Flag
                                        size={14}
                                        className={`mt-0.5 ${task.priority === 'urgent' ? 'text-red-500' :
                                            task.priority === 'high' ? 'text-orange-500' :
                                                task.priority === 'medium' ? 'text-yellow-500' :
                                                    'text-gray-400'
                                            }`}
                                    />
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-gray-900 truncate">
                                            {task.title}
                                        </p>
                                        <div className="flex items-center gap-1 mt-0.5">
                                            <Clock size={12} className={
                                                isOverdue ? 'text-red-500' :
                                                    isToday ? 'text-indigo-500' :
                                                        'text-gray-400'
                                            } />
                                            <span className={`text-xs ${isOverdue ? 'text-red-500' :
                                                isToday ? 'text-indigo-500' :
                                                    'text-gray-500'
                                                }`}>
                                                {isToday ? 'Today' :
                                                    isOverdue ? 'Overdue' :
                                                        dueDate.toLocaleDateString()}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default function CalendarPage() {
    const { currentWorkspace } = useWorkspace();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [tasks, setTasks] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // Fetch all tasks from all projects in workspace
    useEffect(() => {
        const fetchAllTasks = async () => {
            if (!currentWorkspace?.id) return;

            setIsLoading(true);
            try {
                // Get all projects
                const projectsResponse = await workspacesApi.getProjects(currentWorkspace.id);
                const projects = projectsResponse.data || [];

                // Collect all tasks with due dates
                const allTasks = [];
                for (const project of projects) {
                    if (project.boards) {
                        for (const board of project.boards) {
                            if (board.columns) {
                                for (const column of board.columns) {
                                    if (column.tasks) {
                                        for (const task of column.tasks) {
                                            allTasks.push({
                                                ...task,
                                                project_uuid: project.id,
                                                project_name: project.name,
                                                column_name: column.name,
                                            });
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                setTasks(allTasks);
            } catch (error) {
                console.error('Failed to fetch tasks:', error);
                toast.error('Failed to load calendar data');
            } finally {
                setIsLoading(false);
            }
        };

        fetchAllTasks();
    }, [currentWorkspace?.id]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 size={32} className="animate-spin text-indigo-600" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-100 rounded-lg">
                    <CalendarIcon size={24} className="text-indigo-600" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Calendar</h1>
                    <p className="text-gray-500">View all tasks by due date</p>
                </div>
            </div>

            {/* Main Content */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Calendar */}
                <div className="lg:col-span-3">
                    <Calendar
                        tasks={tasks}
                        currentDate={currentDate}
                        onDateChange={setCurrentDate}
                    />
                </div>

                {/* Sidebar */}
                <div className="lg:col-span-1">
                    <UpcomingTasks tasks={tasks} />
                </div>
            </div>
        </div>
    );
}
