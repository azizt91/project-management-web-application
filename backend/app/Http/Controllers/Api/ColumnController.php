<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Column\StoreColumnRequest;
use App\Http\Requests\Column\UpdateColumnRequest;
use App\Http\Resources\ColumnResource;
use App\Models\Board;
use App\Models\Column;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ColumnController extends Controller
{
    /**
     * Display a listing of columns for a board.
     */
    public function index(Board $board): AnonymousResourceCollection
    {
        $this->authorize('view', $board);

        $columns = $board->columns()
            ->withCount('tasks')
            ->orderBy('position')
            ->get();

        return ColumnResource::collection($columns);
    }

    /**
     * Store a newly created column.
     */
    public function store(StoreColumnRequest $request, Board $board): JsonResponse
    {
        $validated = $request->validated();

        // Calculate position if not provided
        if (!isset($validated['position'])) {
            $maxPosition = $board->columns()->max('position') ?? 0;
            $validated['position'] = $maxPosition + 1000;
        }

        $column = $board->columns()->create($validated);

        return response()->json([
            'message' => 'Column created successfully.',
            'column' => new ColumnResource($column),
        ], 201);
    }

    /**
     * Display the specified column with tasks.
     */
    public function show(Column $column): ColumnResource
    {
        $this->authorize('manageColumns', $column->board);

        $column->load([
            'tasks' => function ($query) {
                $query->orderBy('position')
                    ->with(['assignee', 'tags', 'subtasks'])
                    ->withCount(['comments', 'attachments']);
            },
        ]);

        return new ColumnResource($column);
    }

    /**
     * Update the specified column.
     */
    public function update(UpdateColumnRequest $request, Column $column): JsonResponse
    {
        $column->update($request->validated());

        return response()->json([
            'message' => 'Column updated successfully.',
            'column' => new ColumnResource($column),
        ]);
    }

    /**
     * Remove the specified column.
     */
    public function destroy(Column $column): JsonResponse
    {
        $this->authorize('manageColumns', $column->board);

        // Check if column has tasks
        if ($column->tasks()->count() > 0) {
            return response()->json([
                'message' => 'Cannot delete column with tasks. Please move or delete tasks first.',
            ], 422);
        }

        // Check if this is the only column
        $columnCount = $column->board->columns()->count();
        if ($columnCount <= 1) {
            return response()->json([
                'message' => 'Cannot delete the only column. A board must have at least one column.',
            ], 422);
        }

        $column->delete();

        return response()->json([
            'message' => 'Column deleted successfully.',
        ]);
    }

    /**
     * Reorder columns within a board.
     */
    public function reorder(Board $board): JsonResponse
    {
        $this->authorize('manageColumns', $board);

        $validated = request()->validate([
            'columns' => ['required', 'array'],
            'columns.*.id' => ['required', 'exists:columns,id'],
            'columns.*.position' => ['required', 'numeric'],
        ]);

        foreach ($validated['columns'] as $columnData) {
            Column::where('id', $columnData['id'])
                ->where('board_id', $board->id)
                ->update(['position' => $columnData['position']]);
        }

        return response()->json([
            'message' => 'Columns reordered successfully.',
        ]);
    }
}
