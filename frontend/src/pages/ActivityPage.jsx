import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { useWorkspace } from '../contexts/WorkspaceContext';
import * as workspacesApi from '../api/workspaces';
import {
    Activity,
    Loader2,
    Plus,
    Edit3,
    ArrowRight,
    UserPlus,
    CheckCircle,
    MessageSquare,
    Paperclip,
    Tag,
    Clock,
    User,
} from 'lucide-react';

// Activity type icons and labels
const ACTIVITY_CONFIG = {
    created: { icon: Plus, label: 'created task', color: 'text-green-600 bg-green-100' },
    updated: { icon: Edit3, label: 'updated', color: 'text-blue-600 bg-blue-100' },
    moved: { icon: ArrowRight, label: 'moved task', color: 'text-purple-600 bg-purple-100' },
    assigned: { icon: UserPlus, label: 'assigned', color: 'text-indigo-600 bg-indigo-100' },
    unassigned: { icon: User, label: 'unassigned', color: 'text-gray-600 bg-gray-100' },
    completed: { icon: CheckCircle, label: 'completed', color: 'text-green-600 bg-green-100' },
    reopened: { icon: Clock, label: 'reopened', color: 'text-orange-600 bg-orange-100' },
    commented: { icon: MessageSquare, label: 'commented on', color: 'text-blue-600 bg-blue-100' },
    attachment_added: { icon: Paperclip, label: 'added attachment to', color: 'text-teal-600 bg-teal-100' },
    attachment_removed: { icon: Paperclip, label: 'removed attachment from', color: 'text-red-600 bg-red-100' },
    tag_added: { icon: Tag, label: 'added tag to', color: 'text-yellow-600 bg-yellow-100' },
    tag_removed: { icon: Tag, label: 'removed tag from', color: 'text-gray-600 bg-gray-100' },
};

// Format relative time
function formatRelativeTime(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
    });
}

// Activity Item Component
function ActivityItem({ activity }) {
    const config = ACTIVITY_CONFIG[activity.type] || {
        icon: Activity,
        label: activity.type,
        color: 'text-gray-600 bg-gray-100',
    };
    const Icon = config.icon;

    // Generate activity description
    const getDescription = () => {
        switch (activity.type) {
            case 'created':
                return (
                    <span>
                        <strong>{activity.user?.name}</strong> {config.label}{' '}
                        <strong>"{activity.task?.title}"</strong>
                    </span>
                );
            case 'updated':
                return (
                    <span>
                        <strong>{activity.user?.name}</strong> {config.label}{' '}
                        <span className="text-gray-500">{activity.field}</span> on{' '}
                        <strong>"{activity.task?.title}"</strong>
                        {activity.old_value && activity.new_value && (
                            <span className="text-gray-500">
                                {' '}from "{activity.old_value}" to "{activity.new_value}"
                            </span>
                        )}
                    </span>
                );
            case 'moved':
                return (
                    <span>
                        <strong>{activity.user?.name}</strong> {config.label}{' '}
                        <strong>"{activity.task?.title}"</strong>
                        {activity.old_value && activity.new_value && (
                            <span className="text-gray-500">
                                {' '}from <span className="font-medium">{activity.old_value}</span> to{' '}
                                <span className="font-medium">{activity.new_value}</span>
                            </span>
                        )}
                    </span>
                );
            case 'assigned':
                return (
                    <span>
                        <strong>{activity.user?.name}</strong> {config.label}{' '}
                        <strong>{activity.new_value}</strong> to{' '}
                        <strong>"{activity.task?.title}"</strong>
                    </span>
                );
            case 'completed':
                return (
                    <span>
                        <strong>{activity.user?.name}</strong> {config.label}{' '}
                        <strong>"{activity.task?.title}"</strong>
                    </span>
                );
            default:
                return (
                    <span>
                        <strong>{activity.user?.name}</strong> {config.label}{' '}
                        <strong>"{activity.task?.title}"</strong>
                    </span>
                );
        }
    };

    return (
        <div className="flex gap-4 p-4 hover:bg-gray-50 transition-colors">
            {/* Avatar */}
            <div className="flex-shrink-0">
                <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-sm font-medium overflow-hidden">
                    {activity.user?.avatar_path ? (
                        <img
                            src={`${import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'}/storage/${activity.user.avatar_path}`}
                            alt={activity.user?.name}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        activity.user?.initials || activity.user?.name?.charAt(0) || 'U'
                    )}
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1 sm:gap-4">
                    <div className="text-sm text-gray-700">
                        {getDescription()}
                    </div>
                    <span className="text-xs text-gray-400 whitespace-nowrap">
                        {formatRelativeTime(activity.created_at)}
                    </span>
                </div>
            </div>

            {/* Icon Badge */}
            <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${config.color}`}>
                <Icon size={16} />
            </div>
        </div>
    );
}

// Group activities by date
function groupActivitiesByDate(activities) {
    const groups = {};
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    activities.forEach(activity => {
        const date = new Date(activity.created_at);
        date.setHours(0, 0, 0, 0);

        let key;
        if (date.getTime() === today.getTime()) {
            key = 'Today';
        } else if (date.getTime() === yesterday.getTime()) {
            key = 'Yesterday';
        } else {
            key = date.toLocaleDateString('id-ID', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined,
            });
        }

        if (!groups[key]) {
            groups[key] = [];
        }
        groups[key].push(activity);
    });

    return groups;
}

export default function ActivityPage() {
    const { currentWorkspace } = useWorkspace();
    const [activities, setActivities] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchActivities = async () => {
            if (!currentWorkspace?.id) return;

            setIsLoading(true);
            try {
                const response = await workspacesApi.getActivities(currentWorkspace.id);
                setActivities(response.data || []);
            } catch (error) {
                console.error('Failed to fetch activities:', error);
                toast.error('Failed to load activities');
            } finally {
                setIsLoading(false);
            }
        };

        fetchActivities();
    }, [currentWorkspace?.id]);

    const groupedActivities = groupActivitiesByDate(activities);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 size={32} className="animate-spin text-indigo-600" />
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-100 rounded-lg">
                    <Activity size={24} className="text-indigo-600" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Activity Log</h1>
                    <p className="text-gray-500">Track all changes in your workspace</p>
                </div>
            </div>

            {/* Activity Feed */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                {activities.length === 0 ? (
                    <div className="p-12 text-center">
                        <Activity size={48} className="mx-auto text-gray-300 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No activities yet</h3>
                        <p className="text-gray-500">
                            Activities will appear here when tasks are created, updated, or moved.
                        </p>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-100">
                        {Object.entries(groupedActivities).map(([date, items]) => (
                            <div key={date}>
                                {/* Date Header */}
                                <div className="px-4 py-3 bg-gray-50 border-b border-gray-100">
                                    <h3 className="text-sm font-semibold text-gray-600">{date}</h3>
                                </div>
                                {/* Activities */}
                                <div className="divide-y divide-gray-50">
                                    {items.map((activity) => (
                                        <ActivityItem key={activity.id} activity={activity} />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
