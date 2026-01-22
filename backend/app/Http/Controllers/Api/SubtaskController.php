<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Subtask\StoreSubtaskRequest;
use App\Http\Requests\Subtask\UpdateSubtaskRequest;
use App\Http\Resources\SubtaskResource;
use App\Models\Activity;
use App\Models\Subtask;
use App\Models\Task;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class SubtaskController extends Controller
{
    /**
     * Display a listing of subtasks for a task.
     */
    public function index(Task $task): AnonymousResourceCollection
    {
        $this->authorize('view', $task);

        $subtasks = $task->subtasks()
            ->orderBy('position')
            ->get();

        return SubtaskResource::collection($subtasks);
    }

    /**
     * Store a newly created subtask.
     */
    public function store(StoreSubtaskRequest $request, Task $task): JsonResponse
    {
        $validated = $request->validated();

        // Calculate position if not provided
        if (!isset($validated['position'])) {
            $maxPosition = $task->subtasks()->max('position') ?? 0;
            $validated['position'] = $maxPosition + 1000;
        }

        $subtask = $task->subtasks()->create($validated);

        // Log activity
        Activity::create([
            'task_id' => $task->id,
            'user_id' => $request->user()->id,
            'type' => Activity::TYPE_SUBTASK_ADDED,
            'new_value' => $subtask->title,
        ]);

        return response()->json([
            'message' => 'Subtask added successfully.',
            'subtask' => new SubtaskResource($subtask),
        ], 201);
    }

    /**
     * Update the specified subtask.
     */
    public function update(UpdateSubtaskRequest $request, Subtask $subtask): JsonResponse
    {
        $wasCompleted = $subtask->is_completed;
        $subtask->update($request->validated());

        // Log completion if status changed
        if (!$wasCompleted && $subtask->is_completed) {
            Activity::create([
                'task_id' => $subtask->task_id,
                'user_id' => $request->user()->id,
                'type' => Activity::TYPE_SUBTASK_COMPLETED,
                'new_value' => $subtask->title,
            ]);
        }

        return response()->json([
            'message' => 'Subtask updated successfully.',
            'subtask' => new SubtaskResource($subtask),
        ]);
    }

    /**
     * Toggle subtask completion.
     */
    public function toggle(Subtask $subtask): JsonResponse
    {
        $this->authorize('manageSubtasks', $subtask->task);

        $subtask->toggle();

        return response()->json([
            'message' => $subtask->is_completed ? 'Subtask completed.' : 'Subtask reopened.',
            'subtask' => new SubtaskResource($subtask),
        ]);
    }

    /**
     * Remove the specified subtask.
     */
    public function destroy(Subtask $subtask): JsonResponse
    {
        $this->authorize('manageSubtasks', $subtask->task);

        $subtask->delete();

        return response()->json([
            'message' => 'Subtask deleted successfully.',
        ]);
    }

    /**
     * Reorder subtasks.
     */
    public function reorder(Task $task): JsonResponse
    {
        $this->authorize('manageSubtasks', $task);

        $validated = request()->validate([
            'subtasks' => ['required', 'array'],
            'subtasks.*.id' => ['required', 'exists:subtasks,id'],
            'subtasks.*.position' => ['required', 'numeric'],
        ]);

        foreach ($validated['subtasks'] as $subtaskData) {
            Subtask::where('id', $subtaskData['id'])
                ->where('task_id', $task->id)
                ->update(['position' => $subtaskData['position']]);
        }

        return response()->json([
            'message' => 'Subtasks reordered successfully.',
        ]);
    }
}
