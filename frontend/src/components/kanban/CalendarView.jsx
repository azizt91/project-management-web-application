import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Flag } from 'lucide-react';

const PRIORITY_COLORS = {
    urgent: 'bg-red-50 text-red-700 border-red-200',
    high: 'bg-orange-50 text-orange-700 border-orange-200',
    medium: 'bg-blue-50 text-blue-700 border-blue-200',
    low: 'bg-gray-50 text-gray-700 border-gray-200',
};

function CalendarDay({ date, tasks, isToday, isCurrentMonth, onClick }) {
    const dayTasks = tasks.filter(task => {
        if (!task.due_date) return false;
        const taskDate = new Date(task.due_date);
        return taskDate.toDateString() === date.toDateString();
    });

    return (
        <div
            className={`min-h-[120px] p-2 border-r border-b border-gray-200 flex flex-col ${!isCurrentMonth ? 'bg-gray-50' : 'bg-white'
                } ${isToday ? 'bg-indigo-50/30' : ''}`}
        >
            <div className={`text-sm font-medium mb-1 flex justify-between items-center ${isToday ? 'text-indigo-600' : !isCurrentMonth ? 'text-gray-400' : 'text-gray-700'
                }`}>
                <span className={isToday ? 'bg-indigo-600 text-white w-6 h-6 rounded-full flex items-center justify-center' : ''}>
                    {date.getDate()}
                </span>
                {dayTasks.length > 0 && (
                    <span className="text-xs text-gray-400 font-normal">
                        {dayTasks.length} tasks
                    </span>
                )}
            </div>

            <div className="space-y-1 flex-1 overflow-y-auto max-h-[140px] custom-scrollbar">
                {dayTasks.map((task) => (
                    <button
                        key={task.id}
                        onClick={(e) => {
                            e.stopPropagation();
                            onClick(task);
                        }}
                        className={`w-full text-left text-xs px-2 py-1.5 rounded border shadow-sm transition-all hover:shadow-md ${PRIORITY_COLORS[task.priority] || PRIORITY_COLORS.low}`}
                    >
                        <div className="font-medium truncate">{task.title}</div>
                        <div className="flex items-center justify-between mt-1 opacity-75">
                            <span className="text-[10px] uppercase tracking-wider">{task.columnName}</span>
                            {task.priority === 'urgent' && <Flag size={10} />}
                        </div>
                    </button>
                ))}
            </div>
        </div>
    );
}

export default function CalendarView({ columns, onTaskClick }) {
    const [currentDate, setCurrentDate] = useState(new Date());

    // Flatten tasks same as ListView
    const allTasks = useMemo(() => {
        return columns.flatMap(col =>
            (col.tasks || []).map(task => ({
                ...task,
                columnName: col.name,
                columnId: col.id
            }))
        );
    }, [columns]);

    const changeMonth = (offset) => {
        const newDate = new Date(currentDate);
        newDate.setMonth(newDate.getMonth() + offset);
        setCurrentDate(newDate);
    };

    // Calendar logic adapted from CalendarPage.jsx
    const { monthName, calendarDays } = useMemo(() => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();

        const firstDayOfMonth = new Date(year, month, 1);
        const lastDayOfMonth = new Date(year, month + 1, 0);
        const startDay = firstDayOfMonth.getDay();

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
        const remainingDays = 42 - days.length;
        for (let i = 1; i <= remainingDays; i++) {
            days.push({
                date: new Date(year, month + 1, i),
                isCurrentMonth: false,
            });
        }

        return {
            monthName: currentDate.toLocaleString('default', { month: 'long', year: 'numeric' }),
            calendarDays: days
        };
    }, [currentDate]);

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-full flex flex-col overflow-hidden">
            {/* Calendar Header */}
            <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-gray-50">
                <div className="flex items-center gap-2 font-bold text-gray-800 text-lg">
                    <CalendarIcon className="text-indigo-600" size={20} />
                    <span>{monthName}</span>
                </div>
                <div className="flex gap-1">
                    <button
                        onClick={() => changeMonth(-1)}
                        className="p-1.5 hover:bg-white rounded-lg border border-transparent hover:border-gray-200 hover:shadow-sm text-gray-600 transition-all"
                    >
                        <ChevronLeft size={20} />
                    </button>
                    <button
                        onClick={() => setCurrentDate(new Date())}
                        className="px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-white rounded-lg border border-transparent hover:border-gray-200 hover:shadow-sm transition-all"
                    >
                        Today
                    </button>
                    <button
                        onClick={() => changeMonth(1)}
                        className="p-1.5 hover:bg-white rounded-lg border border-transparent hover:border-gray-200 hover:shadow-sm text-gray-600 transition-all"
                    >
                        <ChevronRight size={20} />
                    </button>
                </div>
            </div>

            {/* Scrollable Calendar Content */}
            <div className="flex-1 overflow-auto">
                <div className="min-w-[800px] h-full flex flex-col">
                    {/* Days Header */}
                    <div className="grid grid-cols-7 border-b border-gray-200 bg-gray-50 flex-shrink-0">
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                            <div key={day} className="py-2 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                {day}
                            </div>
                        ))}
                    </div>

                    {/* Calendar Grid */}
                    <div className="flex-1 grid grid-cols-7 border-l border-gray-200 auto-rows-fr min-h-[600px]">
                        {calendarDays.map((day, index) => (
                            <CalendarDay
                                key={index}
                                date={day.date}
                                isCurrentMonth={day.isCurrentMonth}
                                isToday={new Date().toDateString() === day.date.toDateString()}
                                tasks={allTasks}
                                onClick={onTaskClick}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
