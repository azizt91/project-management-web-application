import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import KanbanBoard from '../components/kanban/KanbanBoard';
import ListView from '../components/kanban/ListView';
import TaskModal from '../components/modals/TaskModal';
import CreateTaskModal from '../components/modals/CreateTaskModal';
import AddColumnModal from '../components/modals/AddColumnModal';
import ShareModal from '../components/modals/ShareModal';
import BoardSettingsModal from '../components/modals/BoardSettingsModal';
import EditColumnModal from '../components/modals/EditColumnModal';
import TaskFilter, { filterTasks } from '../components/TaskFilter';
import { useWorkspace } from '../contexts/WorkspaceContext';
import * as workspacesApi from '../api/workspaces';
import * as boardsApi from '../api/boards';
import * as tasksApi from '../api/tasks';
import * as exportApi from '../api/exports';
import { useBoardChannel } from '../hooks/useWebSocket';
import { ArrowLeft, Settings, Users, Download, FileSpreadsheet, FileText, ChevronDown, Radio, Pencil, LayoutGrid, List, Calendar } from 'lucide-react';

// Skeleton loader
function BoardSkeleton() {
    return (
        <div className="flex gap-4 overflow-x-auto pb-4">
            {[1, 2, 3, 4].map((i) => (
                <div key={i} className="w-72 min-w-72 bg-gray-100 rounded-xl p-3">
                    <div className="skeleton h-6 w-24 rounded mb-4" />
                    <div className="space-y-2">
                        {[1, 2, 3].map((j) => (
                            <div key={j} className="skeleton h-24 rounded-lg" />
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}

export default function ProjectPage() {
    const { projectId } = useParams();
    const navigate = useNavigate();

    const [board, setBoard] = useState(null);
    const [columns, setColumns] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedTask, setSelectedTask] = useState(null);
    const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [selectedColumn, setSelectedColumn] = useState(null);
    const [showExportMenu, setShowExportMenu] = useState(false);
    const [isExporting, setIsExporting] = useState(false);
    const [isConnected, setIsConnected] = useState(false);
    const [isAddColumnModalOpen, setIsAddColumnModalOpen] = useState(false);
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);
    const [isBoardSettingsOpen, setIsBoardSettingsOpen] = useState(false);
    const [isEditColumnModalOpen, setIsEditColumnModalOpen] = useState(false);
    const [editingColumn, setEditingColumn] = useState(null);
    const [filters, setFilters] = useState({ priority: '', assignee: '', dueDate: '' });
    const [members, setMembers] = useState([]);
    const { currentWorkspace } = useWorkspace();
    const [viewMode, setViewMode] = useState('kanban'); // kanban, list

    // WebSocket real-time sync
    useBoardChannel(board?.id, {
        // onTaskCreated: (task) => {
        //     console.log('[WebSocket] Task created:', task);
        //     setColumns((prev) =>
        //         prev.map((col) =>
        //             col.id === task.column_id
        //                 ? { ...col, tasks: [...(col.tasks || []), task] }
        //                 : col
        //         )
        //     );
        //     toast.info(`New task: ${task.title}`, { autoClose: 2000 });
        // },
        // frontend/src/pages/ProjectPage.jsx - di dalam useBoardChannel

        onTaskCreated: (payload) => {
            console.log('[WebSocket] Task created payload:', payload);
            
            // Ambil object task dari payload (karena backend membungkusnya dalam 'task')
            const task = payload.task?.data || payload.task; 
            const columnId = payload.column_id || task.column_id;

            if (!task) return;

            setColumns((prev) =>
                prev.map((col) =>
                    col.id === columnId
                        ? { ...col, tasks: [...(col.tasks || []), task] }
                        : col
                )
            );
            toast.info(`New task: ${task.title}`, { autoClose: 2000 });
        },
        onTaskUpdated: (task) => {
            console.log('[WebSocket] Task updated:', task);
            setColumns((prev) =>
                prev.map((col) => ({
                    ...col,
                    tasks: col.tasks?.map((t) => (t.id === task.id ? { ...t, ...task } : t)),
                }))
            );
        },
        onTaskDeleted: (taskId, columnId) => {
            console.log('[WebSocket] Task deleted:', taskId);
            setColumns((prev) =>
                prev.map((col) => ({
                    ...col,
                    tasks: col.tasks?.filter((t) => t.id !== taskId),
                }))
            );
        },
        onTaskMoved: (taskData) => {
            console.log('[WebSocket] Task moved:', taskData);
            // Refresh board to get updated positions
            fetchBoard();
        },
    });

    // Export handlers
    const handleExportExcel = async () => {
        if (!board) return;
        setIsExporting(true);
        setShowExportMenu(false);
        try {
            const blob = await exportApi.exportBoardToExcel(board.id);
            exportApi.downloadBlob(blob, `${board.name}_tasks.xlsx`);
            toast.success('Excel exported successfully!');
        } catch (error) {
            console.error('Export failed:', error);
            toast.error('Failed to export Excel');
        } finally {
            setIsExporting(false);
        }
    };

    const handleExportPdf = async () => {
        if (!board) return;
        setIsExporting(true);
        setShowExportMenu(false);
        try {
            const blob = await exportApi.exportBoardToPdf(board.id);
            exportApi.downloadBlob(blob, `${board.name}_report.pdf`);
            toast.success('PDF exported successfully!');
        } catch (error) {
            console.error('Export failed:', error);
            toast.error('Failed to export PDF');
        } finally {
            setIsExporting(false);
        }
    };

    // Fetch board data
    const fetchBoard = useCallback(async () => {
        try {
            console.log('Fetching boards for project:', projectId);
            // First get the project to find the default board
            const projectResponse = await boardsApi.getBoards(projectId);
            console.log('Boards response:', projectResponse);
            const boards = projectResponse.data;

            if (!boards || boards.length === 0) {
                toast.error('No boards found for this project');
                setIsLoading(false);
                return;
            }

            // Get the first board with full data
            const boardId = boards[0].id;
            console.log('Fetching board details for:', boardId);
            const boardResponse = await boardsApi.getBoard(boardId);
            console.log('Board detail response:', boardResponse);

            // BoardResource returns { data: { ... } } when using JsonResource
            const boardData = boardResponse.data || boardResponse;

            setBoard(boardData);
            setColumns(boardData.columns || []);
        } catch (error) {
            console.error('Failed to fetch board:', error);
            toast.error('Failed to load board');
        } finally {
            setIsLoading(false);
        }
    }, [projectId]);

    useEffect(() => {
        fetchBoard();
    }, [fetchBoard]);

    // Fetch workspace members for filter
    useEffect(() => {
        const fetchMembers = async () => {
            if (currentWorkspace?.id) {
                try {
                    const response = await workspacesApi.getWorkspaceMembers(currentWorkspace.id);
                    setMembers(response.data || response || []);
                } catch (error) {
                    console.error('Failed to fetch members:', error);
                }
            }
        };
        fetchMembers();
    }, [currentWorkspace?.id]);

    // Apply filters to columns
    const filteredColumns = columns.map(col => ({
        ...col,
        tasks: filterTasks(col.tasks || [], filters),
    }));

    // Handle task move (drag & drop)
    const handleTaskMove = async (taskId, columnId, position) => {
        // Optimistic update
        setColumns((prevColumns) => {
            const newColumns = prevColumns.map((col) => ({
                ...col,
                tasks: col.tasks.filter((t) => t.id !== taskId),
            }));

            // Find the task
            let movedTask = null;
            for (const col of prevColumns) {
                const task = col.tasks.find((t) => t.id === taskId);
                if (task) {
                    movedTask = { ...task, column_id: columnId, position };
                    break;
                }
            }

            if (movedTask) {
                const targetCol = newColumns.find((c) => c.id === columnId);
                if (targetCol) {
                    targetCol.tasks = [...targetCol.tasks, movedTask].sort((a, b) => a.position - b.position);
                }
            }

            return newColumns;
        });

        try {
            await tasksApi.moveTask(taskId, columnId, position);
        } catch (error) {
            console.error('Failed to move task:', error);
            toast.error('Failed to move task');
            // Revert on error
            fetchBoard();
        }
    };

    // Handle add task
    const handleAddTask = (column) => {
        setSelectedColumn(column);
        setIsCreateModalOpen(true);
    };

    // Handle task click
    const handleTaskClick = (task) => {
        setSelectedTask(task);
        setIsTaskModalOpen(true);
    };

    // Handle task created
    const handleTaskCreated = (newTask) => {
        setColumns((prevColumns) => {
            return prevColumns.map((col) => {
                if (col.id === newTask.column_id) {
                    return {
                        ...col,
                        tasks: [...col.tasks, newTask].sort((a, b) => a.position - b.position),
                    };
                }
                return col;
            });
        });
        setIsCreateModalOpen(false);
        toast.success('Task created successfully');
    };

    // Handle task updated
    // const handleTaskUpdated = (updatedTask) => {
    //     setColumns((prevColumns) => {
    //         return prevColumns.map((col) => ({
    //             ...col,
    //             tasks: col.tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t)),
    //         }));
    //     });
    //     setSelectedTask(updatedTask);
    // };

    const handleTaskUpdated = (updatedTask) => {
        // FIX: Jika updatedTask null (dari aksi duplicate), refresh seluruh board
        if (!updatedTask) {
            fetchBoard();
            return;
        }

        setColumns((prevColumns) => {
            return prevColumns.map((col) => ({
                ...col,
                tasks: col.tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t)),
            }));
        });
        setSelectedTask(updatedTask);
    };

    // Handle task deleted
    const handleTaskDeleted = (taskId) => {
        setColumns((prevColumns) => {
            return prevColumns.map((col) => ({
                ...col,
                tasks: col.tasks.filter((t) => t.id !== taskId),
            }));
        });
        setIsTaskModalOpen(false);
        toast.success('Task deleted successfully');
    };

    if (isLoading) {
        return (
            <div className="h-[calc(100vh-8rem)]">
                <div className="flex items-center justify-between mb-6">
                    <div className="skeleton h-8 w-48 rounded" />
                    <div className="skeleton h-10 w-32 rounded" />
                </div>
                <BoardSkeleton />
            </div>
        );
    }

    return (
        <div className="h-[calc(100vh-8rem)] flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/')}
                        className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">{board?.name || 'Board'}</h2>
                        <p className="text-sm text-gray-500">
                            {columns.reduce((acc, col) => acc + (col.tasks?.length || 0), 0)} tasks
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    {/* Task Filter */}
                    <TaskFilter
                        columns={filteredColumns}
                        members={members}
                        onFilterChange={setFilters}
                    />
                    {/* View Switcher */}
                    <div className="flex items-center bg-gray-100 rounded-lg p-1">
                        <button
                            onClick={() => setViewMode('kanban')}
                            className={`p-2 rounded ${viewMode === 'kanban' ? 'bg-white shadow text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}
                            title="Kanban View"
                        >
                            <LayoutGrid size={18} />
                        </button>
                        <button
                            onClick={() => setViewMode('list')}
                            className={`p-2 rounded ${viewMode === 'list' ? 'bg-white shadow text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}
                            title="List View"
                        >
                            <List size={18} />
                        </button>
                    </div>
                    {/* Edit Project */}
                    <Link
                        to={`/projects/${projectId}/edit`}
                        className="btn btn-ghost"
                    >
                        <Pencil size={18} />
                        Edit
                    </Link>
                    {/* Export Dropdown */}
                    <div className="relative">
                        <button
                            onClick={() => setShowExportMenu(!showExportMenu)}
                            disabled={isExporting}
                            className="btn btn-ghost"
                        >
                            <Download size={18} className={isExporting ? 'animate-pulse' : ''} />
                            Export
                            <ChevronDown size={14} />
                        </button>
                        {showExportMenu && (
                            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                                <button
                                    onClick={handleExportExcel}
                                    className="flex items-center gap-3 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                >
                                    <FileSpreadsheet size={16} className="text-green-600" />
                                    Export to Excel
                                </button>
                                <button
                                    onClick={handleExportPdf}
                                    className="flex items-center gap-3 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                >
                                    <FileText size={16} className="text-red-600" />
                                    Export to PDF
                                </button>
                            </div>
                        )}
                    </div>
                    <button
                        onClick={() => setIsShareModalOpen(true)}
                        className="btn btn-ghost"
                    >
                        <Users size={18} />
                        Share
                    </button>
                    <button
                        onClick={() => setIsBoardSettingsOpen(true)}
                        className="btn btn-ghost"
                    >
                        <Settings size={18} />
                    </button>
                </div>
            </div>

            {/* Board View */}
            <div className="flex-1 overflow-hidden">
                {viewMode === 'kanban' ? (
                    <KanbanBoard
                        columns={filteredColumns}
                        onTaskMove={handleTaskMove}
                        onAddTask={handleAddTask}
                        onTaskClick={handleTaskClick}
                        onAddColumn={() => setIsAddColumnModalOpen(true)}
                        onEditColumn={(col) => {
                            setEditingColumn(col);
                            setIsEditColumnModalOpen(true);
                        }}
                    />
                ) : (
                    <ListView
                        columns={filteredColumns}
                        onTaskClick={handleTaskClick}
                        onAddTask={handleAddTask}
                    />
                )}
            </div>

            {/* Task Detail Modal */}
            {isTaskModalOpen && selectedTask && (
                <TaskModal
                    task={selectedTask}
                    onClose={() => setIsTaskModalOpen(false)}
                    onUpdate={handleTaskUpdated}
                    onDelete={handleTaskDeleted}
                />
            )}

            {/* Create Task Modal */}
            {isCreateModalOpen && selectedColumn && (
                <CreateTaskModal
                    column={selectedColumn}
                    onClose={() => setIsCreateModalOpen(false)}
                    onCreate={handleTaskCreated}
                />
            )}

            {/* Add Column Modal */}
            <AddColumnModal
                isOpen={isAddColumnModalOpen}
                onClose={() => setIsAddColumnModalOpen(false)}
                boardId={board?.id}
                onColumnAdded={(newColumn) => {
                    setColumns(prev => [...prev, { ...newColumn, tasks: [] }]);
                }}
            />

            {/* Share Modal */}
            <ShareModal
                isOpen={isShareModalOpen}
                onClose={() => setIsShareModalOpen(false)}
                projectId={projectId}
                projectName={board?.name}
            />

            {/* Board Settings Modal */}
            <BoardSettingsModal
                isOpen={isBoardSettingsOpen}
                onClose={() => setIsBoardSettingsOpen(false)}
                board={board}
                onBoardUpdated={(updatedBoard) => {
                    setBoard(updatedBoard);
                }}
                onBoardDeleted={() => {
                    navigate('/');
                }}
            />

            {/* Edit Column Modal */}
            <EditColumnModal
                isOpen={isEditColumnModalOpen}
                onClose={() => {
                    setIsEditColumnModalOpen(false);
                    setEditingColumn(null);
                }}
                column={editingColumn}
                onColumnUpdated={(updatedColumn) => {
                    setColumns(prev => prev.map(col =>
                        col.id === updatedColumn.id ? { ...col, ...updatedColumn } : col
                    ));
                }}
                onColumnDeleted={(columnId) => {
                    setColumns(prev => prev.filter(col => col.id !== columnId));
                }}
            />
        </div>
    );
}
