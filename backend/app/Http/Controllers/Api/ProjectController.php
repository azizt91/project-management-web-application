<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Project\StoreProjectRequest;
use App\Http\Requests\Project\UpdateProjectRequest;
use App\Http\Resources\ProjectResource;
use App\Models\Project;
use App\Models\Workspace;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ProjectController extends Controller
{
    /**
     * Display a listing of projects for a workspace.
     */
    public function index(Workspace $workspace): AnonymousResourceCollection
    {
        $this->authorize('view', $workspace);

        $projects = $workspace->projects()
            ->withCount('boards')
            ->orderBy('name')
            ->get();

        return ProjectResource::collection($projects);
    }

    /**
     * Store a newly created project.
     */
    public function store(StoreProjectRequest $request, Workspace $workspace): JsonResponse
    {
        $validated = $request->validated();

        $project = $workspace->projects()->create($validated);

        // Create a default board for the project
        $board = $project->boards()->create([
            'name' => 'Main Board',
            'is_default' => true,
            'position' => 1000,
        ]);

        // Create default columns for the board
        $board->createDefaultColumns();

        $project->loadCount('boards');

        return response()->json([
            'message' => 'Project created successfully.',
            'project' => new ProjectResource($project),
        ], 201);
    }

    /**
     * Display the specified project.
     */
    public function show(Project $project): ProjectResource
    {
        $this->authorize('view', $project);

        $project->load([
            'boards' => function ($query) {
                $query->orderBy('position');
            },
        ]);
        $project->loadCount('boards');

        return new ProjectResource($project);
    }

    /**
     * Update the specified project.
     */
    public function update(UpdateProjectRequest $request, Project $project): JsonResponse
    {
        $project->update($request->validated());

        return response()->json([
            'message' => 'Project updated successfully.',
            'project' => new ProjectResource($project),
        ]);
    }

    /**
     * Remove the specified project.
     */
    public function destroy(Project $project): JsonResponse
    {
        $this->authorize('delete', $project);

        $project->delete();

        return response()->json([
            'message' => 'Project deleted successfully.',
        ]);
    }

    /**
     * Archive the project.
     */
    public function archive(Project $project): JsonResponse
    {
        $this->authorize('archive', $project);

        $project->update(['status' => 'archived']);

        return response()->json([
            'message' => 'Project archived successfully.',
            'project' => new ProjectResource($project),
        ]);
    }

    /**
     * Restore the project from archive.
     */
    public function restore(Project $project): JsonResponse
    {
        $this->authorize('archive', $project);

        $project->update(['status' => 'active']);

        return response()->json([
            'message' => 'Project restored successfully.',
            'project' => new ProjectResource($project),
        ]);
    }
}
