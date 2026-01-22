import { useEffect, useCallback, useRef } from 'react';
import echo from '../lib/echo';

/**
 * Hook to subscribe to a board channel and listen for real-time updates
 */
export function useBoardChannel(boardId, handlers = {}) {
    const channelRef = useRef(null);

    useEffect(() => {
        if (!boardId) return;

        const channelName = `board.${boardId}`;
        console.log(`[WebSocket] Subscribing to ${channelName}`);

        const channel = echo.channel(channelName);
        channelRef.current = channel;

        // Task events
        if (handlers.onTaskCreated) {
            channel.listen('TaskCreated', (event) => {
                console.log('[WebSocket] TaskCreated:', event);
                handlers.onTaskCreated(event.task);
            });
        }

        if (handlers.onTaskUpdated) {
            channel.listen('TaskUpdated', (event) => {
                console.log('[WebSocket] TaskUpdated:', event);
                handlers.onTaskUpdated(event.task);
            });
        }

        if (handlers.onTaskDeleted) {
            channel.listen('TaskDeleted', (event) => {
                console.log('[WebSocket] TaskDeleted:', event);
                handlers.onTaskDeleted(event.taskId, event.columnId);
            });
        }

        if (handlers.onTaskMoved) {
            channel.listen('TaskMoved', (event) => {
                console.log('[WebSocket] TaskMoved:', event);
                handlers.onTaskMoved(event.task, event.fromColumnId, event.toColumnId);
            });
        }

        // Column events
        if (handlers.onColumnCreated) {
            channel.listen('ColumnCreated', (event) => {
                console.log('[WebSocket] ColumnCreated:', event);
                handlers.onColumnCreated(event.column);
            });
        }

        if (handlers.onColumnUpdated) {
            channel.listen('ColumnUpdated', (event) => {
                console.log('[WebSocket] ColumnUpdated:', event);
                handlers.onColumnUpdated(event.column);
            });
        }

        if (handlers.onColumnDeleted) {
            channel.listen('ColumnDeleted', (event) => {
                console.log('[WebSocket] ColumnDeleted:', event);
                handlers.onColumnDeleted(event.columnId);
            });
        }

        return () => {
            console.log(`[WebSocket] Leaving ${channelName}`);
            echo.leave(channelName);
        };
    }, [boardId]);

    return channelRef.current;
}

/**
 * Hook to subscribe to workspace channel
 */
export function useWorkspaceChannel(workspaceId, handlers = {}) {
    useEffect(() => {
        if (!workspaceId) return;

        const channelName = `workspace.${workspaceId}`;
        console.log(`[WebSocket] Subscribing to ${channelName}`);

        const channel = echo.channel(channelName);

        if (handlers.onProjectCreated) {
            channel.listen('ProjectCreated', (event) => {
                console.log('[WebSocket] ProjectCreated:', event);
                handlers.onProjectCreated(event.project);
            });
        }

        if (handlers.onProjectUpdated) {
            channel.listen('ProjectUpdated', (event) => {
                console.log('[WebSocket] ProjectUpdated:', event);
                handlers.onProjectUpdated(event.project);
            });
        }

        if (handlers.onProjectDeleted) {
            channel.listen('ProjectDeleted', (event) => {
                console.log('[WebSocket] ProjectDeleted:', event);
                handlers.onProjectDeleted(event.projectId);
            });
        }

        return () => {
            console.log(`[WebSocket] Leaving ${channelName}`);
            echo.leave(channelName);
        };
    }, [workspaceId]);
}

/**
 * Hook to check WebSocket connection status
 */
export function useEchoConnection() {
    const isConnected = useRef(false);

    useEffect(() => {
        const checkConnection = () => {
            if (echo.connector.pusher) {
                const state = echo.connector.pusher.connection.state;
                isConnected.current = state === 'connected';
                console.log('[WebSocket] Connection state:', state);
            }
        };

        // Check initial state
        checkConnection();

        // Listen for state changes
        if (echo.connector.pusher) {
            echo.connector.pusher.connection.bind('state_change', (states) => {
                console.log('[WebSocket] State change:', states.previous, '->', states.current);
                isConnected.current = states.current === 'connected';
            });
        }
    }, []);

    return isConnected;
}
