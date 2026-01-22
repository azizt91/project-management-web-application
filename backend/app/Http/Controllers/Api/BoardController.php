<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Board\StoreBoardRequest;
use App\Http\Requests\Board\UpdateBoardRequest;
use App\Http\Resources\BoardResource;
use App\Http\Resources\ColumnResource;
use App\Models\Board;
use App\Models\Project;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class BoardController extends Controller
{
    /**
     * Display a listing of boards for a project.
     */
    public function index(Project $project): AnonymousResourceCollection
    {
        $this->authorize('view', $project);

        $boards = $project->boards()
            ->withCount('columns')
            ->orderBy('position')
            ->get();

        return BoardResource::collection($boards);
    }

    /**
     * Store a newly created board.
     */
    public function store(StoreBoardRequest $request, Project $project): JsonResponse
    {
        $validated = $request->validated();

        // Calculate position if not provided
        if (!isset($validated['position'])) {
            $maxPosition = $project->boards()->max('position') ?? 0;
            $validated['position'] = $maxPosition + 1000;
        }

        $board = $project->boards()->create($validated);

        // Create default columns
        $board->createDefaultColumns();

        $board->load('columns');

        return response()->json([
            'message' => 'Board created successfully.',
            'board' => new BoardResource($board),
        ], 201);
    }

    /**
     * Display the specified board with all columns and tasks.
     * This is the main endpoint for loading the Kanban board view.
     */
    public function show(Board $board): BoardResource
    {
        $this->authorize('view', $board);

        // Eager load all necessary data for the board view
        $board->load([
            'columns' => function ($query) {
                $query->orderBy('position');
            },
            'columns.tasks' => function ($query) {
                $query->orderBy('position')
                    ->with(['assignee', 'tags', 'subtasks'])
                    ->withCount(['comments', 'attachments']);
            },
        ]);

        return new BoardResource($board);
    }

    /**
     * Update the specified board.
     */
    public function update(UpdateBoardRequest $request, Board $board): JsonResponse
    {
        $board->update($request->validated());

        return response()->json([
            'message' => 'Board updated successfully.',
            'board' => new BoardResource($board),
        ]);
    }

    /**
     * Remove the specified board.
     */
    public function destroy(Board $board): JsonResponse
    {
        $this->authorize('delete', $board);

        // Check if this is the only board
        $boardCount = $board->project->boards()->count();
        if ($boardCount <= 1) {
            return response()->json([
                'message' => 'Cannot delete the only board. A project must have at least one board.',
            ], 422);
        }

        $board->delete();

        return response()->json([
            'message' => 'Board deleted successfully.',
        ]);
    }

    /**
     * Get columns with tasks for a specific board.
     * Alternative endpoint for partial board data.
     */
    public function columns(Board $board): AnonymousResourceCollection
    {
        $this->authorize('view', $board);

        $columns = $board->columns()
            ->with([
                'tasks' => function ($query) {
                    $query->orderBy('position')
                        ->with(['assignee', 'tags', 'subtasks'])
                        ->withCount(['comments', 'attachments']);
                },
            ])
            ->orderBy('position')
            ->get();

        return ColumnResource::collection($columns);
    }
}
