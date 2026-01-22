import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import * as workspacesApi from '../api/workspaces';
import { useAuth } from './AuthContext';

const WorkspaceContext = createContext(null);

export function WorkspaceProvider({ children }) {
    const { isAuthenticated } = useAuth();
    const [workspaces, setWorkspaces] = useState([]);
    const [currentWorkspace, setCurrentWorkspace] = useState(null);
    const [projects, setProjects] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const hasInitialized = useRef(false);

    // Fetch all workspaces
    const fetchWorkspaces = useCallback(async () => {
        setIsLoading(true);
        try {
            console.log('Fetching workspaces...');
            const response = await workspacesApi.getWorkspaces();
            console.log('Workspaces response:', response);
            setWorkspaces(response.data || []);

            // Set first workspace as current if none selected
            if (response.data?.length > 0) {
                console.log('Setting current workspace:', response.data[0]);
                setCurrentWorkspace(response.data[0]);
            }
        } catch (error) {
            console.error('Failed to fetch workspaces:', error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Fetch projects for a workspace
    const fetchProjects = useCallback(async (workspaceId) => {
        if (!workspaceId) return;

        try {
            console.log('Fetching projects for workspace:', workspaceId);
            const response = await workspacesApi.getProjects(workspaceId);
            console.log('Projects response:', response);
            setProjects(response.data || []);
        } catch (error) {
            console.error('Failed to fetch projects:', error);
            setProjects([]);
        }
    }, []);

    // Fetch workspaces when authenticated
    useEffect(() => {
        if (isAuthenticated && !hasInitialized.current) {
            hasInitialized.current = true;
            fetchWorkspaces();
        } else if (!isAuthenticated) {
            hasInitialized.current = false;
            setWorkspaces([]);
            setCurrentWorkspace(null);
            setProjects([]);
        }
    }, [isAuthenticated, fetchWorkspaces]);

    // Fetch projects when workspace changes
    useEffect(() => {
        if (currentWorkspace?.id) {
            fetchProjects(currentWorkspace.id);
        } else {
            setProjects([]);
        }
    }, [currentWorkspace?.id, fetchProjects]);

    // Switch workspace
    const switchWorkspace = useCallback((workspace) => {
        console.log('Switching workspace to:', workspace);
        setCurrentWorkspace(workspace);
    }, []);

    // Create workspace
    const createWorkspace = useCallback(async (data) => {
        const response = await workspacesApi.createWorkspace(data);
        setWorkspaces((prev) => [...prev, response.workspace]);
        return response.workspace;
    }, []);

    // Create project
    const createProject = useCallback(async (data) => {
        if (!currentWorkspace) throw new Error('No workspace selected');
        const response = await workspacesApi.createProject(currentWorkspace.id, data);
        setProjects((prev) => [...prev, response.project]);
        return response.project;
    }, [currentWorkspace]);

    // Refresh projects (re-fetch)
    const refreshProjects = useCallback(async () => {
        if (currentWorkspace?.id) {
            await fetchProjects(currentWorkspace.id);
        }
    }, [currentWorkspace?.id, fetchProjects]);

    const value = {
        workspaces,
        currentWorkspace,
        projects,
        isLoading,
        fetchWorkspaces,
        fetchProjects,
        switchWorkspace,
        createWorkspace,
        createProject,
        refreshProjects,
    };

    return (
        <WorkspaceContext.Provider value={value}>
            {children}
        </WorkspaceContext.Provider>
    );
}

export function useWorkspace() {
    const context = useContext(WorkspaceContext);
    if (!context) {
        throw new Error('useWorkspace must be used within a WorkspaceProvider');
    }
    return context;
}

