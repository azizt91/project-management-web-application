import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useWorkspace } from '../../contexts/WorkspaceContext';
import SearchModal from '../modals/SearchModal';
import NotificationDropdown from './NotificationDropdown';
import {
    Search,
    Menu,
    Command,
} from 'lucide-react';

export default function Header({ onMenuClick }) {
    const location = useLocation();
    const { user } = useAuth();
    const { currentWorkspace } = useWorkspace();
    const [showSearch, setShowSearch] = useState(false);

    // Get page title from route
    const getPageTitle = () => {
        const path = location.pathname;
        if (path === '/') return 'Dashboard';
        if (path.startsWith('/projects/')) return 'Project';
        if (path === '/team') return 'Team';
        if (path === '/settings') return 'Settings';
        return 'Project Manager';
    };

    // Global keyboard shortcut for search (Ctrl+K or Cmd+K)
    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                setShowSearch(true);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    return (
        <>
            <header className="sticky top-0 z-30 bg-white border-b border-gray-200 px-3 sm:px-4 lg:px-6">
                <div className="flex items-center justify-between h-14 sm:h-16">
                    {/* Left: Menu button (mobile) + Title */}
                    <div className="flex items-center gap-2 sm:gap-4 min-w-0">
                        <button
                            onClick={onMenuClick}
                            className="lg:hidden p-2 -ml-1 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg flex-shrink-0"
                        >
                            <Menu size={20} />
                        </button>
                        <div className="min-w-0">
                            <h1 className="text-base sm:text-lg font-semibold text-gray-900 truncate">{getPageTitle()}</h1>
                            {currentWorkspace && (
                                <p className="text-xs text-gray-500 truncate hidden sm:block">{currentWorkspace.name}</p>
                            )}
                        </div>
                    </div>

                    {/* Right: Search + Notifications + User */}
                    <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                        {/* Search Button */}
                        <button
                            onClick={() => setShowSearch(true)}
                            className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg border border-gray-200"
                        >
                            <Search size={16} />
                            <span className="hidden md:inline text-sm">Search...</span>
                            <kbd className="hidden lg:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-xs bg-gray-100 text-gray-500 rounded">
                                <Command size={10} />K
                            </kbd>
                        </button>

                        {/* Notifications */}
                        <NotificationDropdown />

                        {/* User Avatar */}
                        <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-sm font-medium ml-1 sm:ml-2 flex-shrink-0 overflow-hidden">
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
                    </div>
                </div>
            </header>

            {/* Search Modal */}
            <SearchModal
                isOpen={showSearch}
                onClose={() => setShowSearch(false)}
            />
        </>
    );
}
