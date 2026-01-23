import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useWorkspace } from '../../contexts/WorkspaceContext';
import {
    LayoutDashboard,
    FolderKanban,
    Settings,
    Users,
    ChevronDown,
    Plus,
    LogOut,
    Briefcase,
    X,
    Calendar,
    Activity,
} from 'lucide-react';

export default function Sidebar({ onClose }) {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const { workspaces, currentWorkspace, projects, switchWorkspace } = useWorkspace();
    const [showWorkspaces, setShowWorkspaces] = useState(false);

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const handleNavClick = () => {
        // Close sidebar on mobile when clicking a nav item
        if (onClose) onClose();
    };

    const isActive = (path) => location.pathname === path;

    return (
        <aside className="h-screen w-64 bg-gray-900 text-white flex flex-col">
            {/* Close button for mobile */}
            <button
                onClick={onClose}
                className="lg:hidden absolute top-4 right-4 p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg z-50"
            >
                <X size={20} />
            </button>

            {/* Workspace Selector */}
            <div className="p-4 border-b border-gray-800">
                <button
                    onClick={() => setShowWorkspaces(!showWorkspaces)}
                    className="w-full flex items-center gap-3 p-2 pr-12 lg:pr-2 rounded-lg hover:bg-gray-800 transition-colors"
                >
                    <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-sm font-bold">
                        {currentWorkspace?.name?.charAt(0) || 'W'}
                    </div>
                    <div className="flex-1 text-left">
                        <p className="text-sm font-medium truncate">
                            {currentWorkspace?.name || 'Select Workspace'}
                        </p>
                    </div>
                    <ChevronDown size={16} className={`transition-transform ${showWorkspaces ? 'rotate-180' : ''}`} />
                </button>

                {/* Workspace Dropdown */}
                {showWorkspaces && (
                    <div className="mt-2 bg-gray-800 rounded-lg overflow-hidden">
                        {workspaces.map((workspace) => (
                            <button
                                key={workspace.id}
                                onClick={() => {
                                    switchWorkspace(workspace);
                                    setShowWorkspaces(false);
                                }}
                                className={`w-full flex items-center gap-3 p-3 hover:bg-gray-700 transition-colors ${currentWorkspace?.id === workspace.id ? 'bg-gray-700' : ''
                                    }`}
                            >
                                <Briefcase size={16} />
                                <span className="text-sm truncate">{workspace.name}</span>
                            </button>
                        ))}
                        <button
                            onClick={() => navigate('/workspaces/new')}
                            className="w-full flex items-center gap-3 p-3 text-indigo-400 hover:bg-gray-700 transition-colors border-t border-gray-700"
                        >
                            <Plus size={16} />
                            <span className="text-sm">New Workspace</span>
                        </button>
                    </div>
                )}
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                <Link
                    to="/"
                    onClick={handleNavClick}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${isActive('/') ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                        }`}
                >
                    <LayoutDashboard size={20} />
                    <span>Dashboard</span>
                </Link>

                {/* Projects Section */}
                <div className="mt-6">
                    <div className="flex items-center justify-between px-3 mb-2">
                        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                            Projects
                        </span>
                        <button
                            onClick={() => {
                                navigate('/projects/new');
                                handleNavClick();
                            }}
                            className="p-1 text-gray-500 hover:text-white hover:bg-gray-800 rounded"
                        >
                            <Plus size={14} />
                        </button>
                    </div>
                    <div className="space-y-1">
                        {projects.length === 0 ? (
                            <p className="px-3 py-2 text-sm text-gray-500">No projects yet</p>
                        ) : (
                            projects.map((project) => (
                                <Link
                                    key={project.id}
                                    to={`/projects/${project.id}`}
                                    onClick={handleNavClick}
                                    className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${location.pathname.startsWith(`/projects/${project.id}`)
                                        ? 'bg-indigo-600 text-white'
                                        : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                                        }`}
                                >
                                    <div
                                        className="w-3 h-3 rounded"
                                        style={{ backgroundColor: project.color || '#6366f1' }}
                                    />
                                    <span className="truncate">{project.name}</span>
                                </Link>
                            ))
                        )}
                    </div>
                </div>

                {/* Other Links */}
                <div className="mt-6 pt-6 border-t border-gray-800 space-y-1">
                    <Link
                        to="/team"
                        onClick={handleNavClick}
                        className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${isActive('/team') ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                            }`}
                    >
                        <Users size={20} />
                        <span>Team</span>
                    </Link>
                    <Link
                        to="/calendar"
                        onClick={handleNavClick}
                        className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${isActive('/calendar') ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                            }`}
                    >
                        <Calendar size={20} />
                        <span>Calendar</span>
                    </Link>
                    <Link
                        to="/activity"
                        onClick={handleNavClick}
                        className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${isActive('/activity') ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                            }`}
                    >
                        <Activity size={20} />
                        <span>Activity</span>
                    </Link>
                    <Link
                        to="/settings"
                        onClick={handleNavClick}
                        className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${isActive('/settings') ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                            }`}
                    >
                        <Settings size={20} />
                        <span>Settings</span>
                    </Link>
                </div>
            </nav>

            {/* User Section */}
            <div className="p-4 border-t border-gray-800">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-indigo-600 flex items-center justify-center text-sm font-medium overflow-hidden">
                        {user?.avatar_path ? (
                            <img
                                src={`${import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000'}/storage/${user.avatar_path}`}
                                alt={user?.name}
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            user?.initials || user?.name?.charAt(0) || 'U'
                        )}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{user?.name}</p>
                        <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg"
                        title="Logout"
                    >
                        <LogOut size={18} />
                    </button>
                </div>
            </div>
        </aside>
    );
}
