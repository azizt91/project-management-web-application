import { useState, useEffect } from 'react';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import * as dashboardApi from '../api/dashboard';
import {
    FolderKanban,
    Users,
    CheckCircle2,
    Clock,
    AlertCircle,
    TrendingUp,
    Plus,
    Calendar,
    Target,
} from 'lucide-react';

// Skeleton component
function Skeleton({ className = '' }) {
    return <div className={`skeleton rounded ${className}`} />;
}

// Dashboard skeleton
function DashboardSkeleton() {
    return (
        <div className="space-y-6 animate-pulse">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="card p-6">
                        <Skeleton className="w-10 h-10 mb-4" />
                        <Skeleton className="w-20 h-8 mb-2" />
                        <Skeleton className="w-32 h-4" />
                    </div>
                ))}
            </div>

            {/* Projects Section */}
            <div>
                <Skeleton className="w-24 h-6 mb-4" />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="card p-6">
                            <Skeleton className="w-full h-4 mb-4" />
                            <Skeleton className="w-3/4 h-3 mb-2" />
                            <Skeleton className="w-1/2 h-3" />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default function DashboardPage() {
    const { currentWorkspace, projects, isLoading } = useWorkspace();
    const [stats, setStats] = useState(null);
    const [recentTasks, setRecentTasks] = useState([]);
    const [isLoadingStats, setIsLoadingStats] = useState(true);

    // Fetch dashboard stats
    useEffect(() => {
        const fetchStats = async () => {
            if (!currentWorkspace?.id) return;

            try {
                setIsLoadingStats(true);
                const [statsData, tasksData] = await Promise.all([
                    dashboardApi.getDashboardStats(currentWorkspace.id),
                    dashboardApi.getRecentTasks(currentWorkspace.id),
                ]);
                setStats(statsData);
                setRecentTasks(tasksData.tasks || []);
            } catch (error) {
                console.error('Failed to fetch dashboard stats:', error);
            } finally {
                setIsLoadingStats(false);
            }
        };

        fetchStats();
    }, [currentWorkspace?.id]);

    if (isLoading) {
        return <DashboardSkeleton />;
    }

    const statCards = [
        {
            label: 'Total Tasks',
            value: stats?.tasks?.total ?? '-',
            icon: Target,
            color: 'bg-indigo-100 text-indigo-600',
        },
        {
            label: 'Completed',
            value: stats?.tasks?.completed ?? '-',
            subtext: stats?.tasks?.completion_rate ? `${stats.tasks.completion_rate}%` : null,
            icon: CheckCircle2,
            color: 'bg-green-100 text-green-600',
        },
        {
            label: 'Overdue',
            value: stats?.tasks?.overdue ?? '-',
            icon: AlertCircle,
            color: 'bg-red-100 text-red-600',
        },
        {
            label: 'My Tasks',
            value: stats?.tasks?.my_tasks ?? '-',
            icon: Clock,
            color: 'bg-purple-100 text-purple-600',
        },
    ];

    return (
        <div className="space-y-6">
            {/* Welcome Message */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-6 text-white">
                <h2 className="text-2xl font-bold mb-2">
                    Welcome to {currentWorkspace?.name || 'your workspace'}! 👋
                </h2>
                <p className="text-indigo-100">
                    Here's an overview of your projects and recent activity.
                </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {statCards.map((stat) => (
                    <div key={stat.label} className="card p-6 hover:shadow-md transition-shadow">
                        <div className={`w-12 h-12 rounded-xl ${stat.color} flex items-center justify-center mb-4`}>
                            <stat.icon size={24} />
                        </div>
                        <div className="flex items-baseline gap-2">
                            <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                            {stat.subtext && (
                                <span className="text-sm text-green-600 font-medium">{stat.subtext}</span>
                            )}
                        </div>
                        <p className="text-sm text-gray-500">{stat.label}</p>
                    </div>
                ))}
            </div>

            {/* Priority Breakdown */}
            {stats?.priority && (
                <div className="card p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Priority Breakdown</h3>
                    <div className="grid grid-cols-4 gap-4">
                        <div className="text-center">
                            <div className="w-12 h-12 mx-auto rounded-full bg-red-100 flex items-center justify-center mb-2">
                                <span className="text-xl font-bold text-red-600">{stats.priority.urgent}</span>
                            </div>
                            <span className="text-sm text-gray-600">Urgent</span>
                        </div>
                        <div className="text-center">
                            <div className="w-12 h-12 mx-auto rounded-full bg-orange-100 flex items-center justify-center mb-2">
                                <span className="text-xl font-bold text-orange-600">{stats.priority.high}</span>
                            </div>
                            <span className="text-sm text-gray-600">High</span>
                        </div>
                        <div className="text-center">
                            <div className="w-12 h-12 mx-auto rounded-full bg-blue-100 flex items-center justify-center mb-2">
                                <span className="text-xl font-bold text-blue-600">{stats.priority.medium}</span>
                            </div>
                            <span className="text-sm text-gray-600">Medium</span>
                        </div>
                        <div className="text-center">
                            <div className="w-12 h-12 mx-auto rounded-full bg-gray-100 flex items-center justify-center mb-2">
                                <span className="text-xl font-bold text-gray-600">{stats.priority.low}</span>
                            </div>
                            <span className="text-sm text-gray-600">Low</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Recent Tasks */}
            {recentTasks.length > 0 && (
                <div className="card p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Tasks</h3>
                    <div className="space-y-3">
                        {recentTasks.slice(0, 5).map((task) => (
                            <div
                                key={task.id}
                                className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                <div className={`w-2 h-2 rounded-full ${task.priority === 'urgent' ? 'bg-red-500' :
                                        task.priority === 'high' ? 'bg-orange-500' :
                                            task.priority === 'low' ? 'bg-gray-400' :
                                                'bg-blue-500'
                                    }`} />
                                <div className="flex-1 min-w-0">
                                    <p className={`font-medium truncate ${task.completed ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                                        {task.title}
                                    </p>
                                    <p className="text-sm text-gray-500">{task.project}</p>
                                </div>
                                {task.due_date && (
                                    <span className={`text-xs px-2 py-1 rounded-full ${task.is_overdue ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'
                                        }`}>
                                        {task.due_date}
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Projects Section */}
            <div>
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Your Projects</h3>
                    <Link
                        to="/projects/new"
                        className="btn btn-primary text-sm"
                    >
                        <Plus size={16} />
                        New Project
                    </Link>
                </div>

                {projects.length === 0 ? (
                    <div className="card p-12 text-center">
                        <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-4">
                            <FolderKanban size={32} className="text-gray-400" />
                        </div>
                        <h4 className="text-lg font-medium text-gray-900 mb-2">No projects yet</h4>
                        <p className="text-gray-500 mb-4">
                            Create your first project to get started with task management.
                        </p>
                        <Link to="/projects/new" className="btn btn-primary">
                            <Plus size={16} />
                            Create Project
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {projects.map((project) => (
                            <Link
                                key={project.id}
                                to={`/projects/${project.id}`}
                                className="card p-6 hover:shadow-md transition-all hover:border-indigo-200 group"
                            >
                                <div className="flex items-start gap-4">
                                    <div
                                        className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold"
                                        style={{ backgroundColor: project.color || '#6366f1' }}
                                    >
                                        {project.name?.charAt(0)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors truncate">
                                            {project.name}
                                        </h4>
                                        <p className="text-sm text-gray-500 truncate">
                                            {project.description || 'No description'}
                                        </p>
                                    </div>
                                </div>
                                <div className="mt-4 flex items-center gap-4 text-sm text-gray-500">
                                    <span className="flex items-center gap-1">
                                        <FolderKanban size={14} />
                                        {project.boards_count || 0} boards
                                    </span>
                                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${project.status === 'active'
                                        ? 'bg-green-100 text-green-700'
                                        : 'bg-gray-100 text-gray-600'
                                        }`}>
                                        {project.status}
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
