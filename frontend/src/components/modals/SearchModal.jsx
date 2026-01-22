import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWorkspace } from '../../contexts/WorkspaceContext';
import * as searchApi from '../../api/search';
import {
    Search,
    X,
    FolderKanban,
    CheckSquare,
    Loader2,
    ArrowRight,
    Command,
} from 'lucide-react';

// Debounce hook
function useDebounce(value, delay) {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => clearTimeout(handler);
    }, [value, delay]);

    return debouncedValue;
}

export default function SearchModal({ isOpen, onClose }) {
    const navigate = useNavigate();
    const { currentWorkspace } = useWorkspace();
    const inputRef = useRef(null);

    const [query, setQuery] = useState('');
    const [results, setResults] = useState({ tasks: [], projects: [] });
    const [isLoading, setIsLoading] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState(0);

    const debouncedQuery = useDebounce(query, 300);

    // Focus input when modal opens
    useEffect(() => {
        if (isOpen && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isOpen]);

    // Search when query changes
    useEffect(() => {
        const doSearch = async () => {
            if (!currentWorkspace?.id || debouncedQuery.length < 2) {
                setResults({ tasks: [], projects: [] });
                return;
            }

            setIsLoading(true);
            try {
                const data = await searchApi.search(currentWorkspace.id, debouncedQuery);
                setResults(data);
                setSelectedIndex(0);
            } catch (error) {
                console.error('Search failed:', error);
            } finally {
                setIsLoading(false);
            }
        };

        doSearch();
    }, [debouncedQuery, currentWorkspace?.id]);

    // Keyboard navigation
    const handleKeyDown = useCallback((e) => {
        const allResults = [...results.projects, ...results.tasks];

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setSelectedIndex((prev) => Math.min(prev + 1, allResults.length - 1));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setSelectedIndex((prev) => Math.max(prev - 1, 0));
        } else if (e.key === 'Enter' && allResults[selectedIndex]) {
            e.preventDefault();
            handleSelect(allResults[selectedIndex]);
        } else if (e.key === 'Escape') {
            onClose();
        }
    }, [results, selectedIndex, onClose]);

    const handleSelect = (item) => {
        if (item.type === 'project') {
            navigate(`/projects/${item.id}`);
        } else if (item.type === 'task') {
            navigate(`/projects/${item.project_id}`);
            // Could also open task modal here
        }
        onClose();
        setQuery('');
    };

    // Handle click outside
    const handleBackdropClick = (e) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    if (!isOpen) return null;

    const allResults = [...results.projects, ...results.tasks];
    const hasResults = allResults.length > 0;

    return (
        <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-start justify-center pt-[15vh]"
            onClick={handleBackdropClick}
        >
            <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden">
                {/* Search Input */}
                <div className="flex items-center gap-3 p-4 border-b border-gray-200">
                    <Search size={20} className="text-gray-400" />
                    <input
                        ref={inputRef}
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Search tasks, projects..."
                        className="flex-1 text-lg outline-none placeholder:text-gray-400"
                    />
                    {isLoading && <Loader2 size={20} className="text-indigo-600 animate-spin" />}
                    <button
                        onClick={onClose}
                        className="p-1 text-gray-400 hover:text-gray-600 rounded"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Results */}
                <div className="max-h-[60vh] overflow-y-auto">
                    {query.length < 2 ? (
                        <div className="p-8 text-center text-gray-500">
                            <Search size={48} className="mx-auto mb-4 text-gray-300" />
                            <p>Type at least 2 characters to search</p>
                        </div>
                    ) : !hasResults && !isLoading ? (
                        <div className="p-8 text-center text-gray-500">
                            <p>No results found for "{query}"</p>
                        </div>
                    ) : (
                        <div className="py-2">
                            {/* Projects */}
                            {results.projects.length > 0 && (
                                <div>
                                    <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase">
                                        Projects
                                    </div>
                                    {results.projects.map((project, index) => (
                                        <button
                                            key={`project-${project.id}`}
                                            onClick={() => handleSelect(project)}
                                            className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors ${selectedIndex === index ? 'bg-indigo-50' : ''
                                                }`}
                                        >
                                            <div
                                                className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold"
                                                style={{ backgroundColor: project.color || '#6366f1' }}
                                            >
                                                <FolderKanban size={20} />
                                            </div>
                                            <div className="flex-1 text-left">
                                                <p className="font-medium text-gray-900">{project.name}</p>
                                                {project.description && (
                                                    <p className="text-sm text-gray-500 truncate">{project.description}</p>
                                                )}
                                            </div>
                                            <ArrowRight size={16} className="text-gray-400" />
                                        </button>
                                    ))}
                                </div>
                            )}

                            {/* Tasks */}
                            {results.tasks.length > 0 && (
                                <div>
                                    <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase">
                                        Tasks
                                    </div>
                                    {results.tasks.map((task, index) => {
                                        const actualIndex = results.projects.length + index;
                                        return (
                                            <button
                                                key={`task-${task.id}`}
                                                onClick={() => handleSelect(task)}
                                                className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors ${selectedIndex === actualIndex ? 'bg-indigo-50' : ''
                                                    }`}
                                            >
                                                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${task.completed
                                                        ? 'bg-green-100 text-green-600'
                                                        : 'bg-gray-100 text-gray-600'
                                                    }`}>
                                                    <CheckSquare size={20} />
                                                </div>
                                                <div className="flex-1 text-left min-w-0">
                                                    <p className={`font-medium ${task.completed ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                                                        {task.title}
                                                    </p>
                                                    <p className="text-sm text-gray-500 truncate">
                                                        {task.project_name} → {task.column_name}
                                                    </p>
                                                </div>
                                                <span className={`px-2 py-0.5 text-xs rounded-full ${task.priority === 'urgent' ? 'bg-red-100 text-red-700' :
                                                        task.priority === 'high' ? 'bg-orange-100 text-orange-700' :
                                                            task.priority === 'low' ? 'bg-gray-100 text-gray-600' :
                                                                'bg-blue-100 text-blue-700'
                                                    }`}>
                                                    {task.priority}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex items-center gap-4 px-4 py-3 border-t border-gray-200 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                        <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-gray-600">↑</kbd>
                        <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-gray-600">↓</kbd>
                        to navigate
                    </span>
                    <span className="flex items-center gap-1">
                        <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-gray-600">Enter</kbd>
                        to select
                    </span>
                    <span className="flex items-center gap-1">
                        <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-gray-600">Esc</kbd>
                        to close
                    </span>
                </div>
            </div>
        </div>
    );
}
