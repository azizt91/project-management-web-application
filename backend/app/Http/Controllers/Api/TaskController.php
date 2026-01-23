<?php

namespace App\Http\Controllers\Api;

use App\Events\TaskCreated;
use App\Events\TaskDeleted;
use App\Events\TaskMoved;
use App\Events\TaskUpdated;
use App\Http\Controllers\Controller;
use App\Http\Requests\Task\BatchReorderTasksRequest;
use App\Http\Requests\Task\MoveTaskRequest;
use App\Http\Requests\Task\StoreTaskRequest;
use App\Http\Requests\Task\UpdateTaskRequest;
use App\Http\Resources\TaskResource;
use App\Models\Activity;
use App\Models\Column;
use App\Models\Task;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;

class TaskController extends Controller
{
    /**
     * Display a listing of tasks for a column.
     */
    public function index(Column $column): AnonymousResourceCollection
    {
        $this->authorize('manageColumns', $column->board);

        $tasks = $column->tasks()
            ->with(['assignee', 'tags', 'subtasks'])
            ->withCount(['comments', 'attachments'])
            ->orderBy('position')
            ->get();

        return TaskResource::collection($tasks);
    }

    /**
     * Store a newly created task.
     */
    public function store(StoreTaskRequest $request, Column $column): JsonResponse
    {
        $validated = $request->validated();
        
        // Calculate position if not provided
        if (!isset($validated['position'])) {
            $validated['position'] = $column->getNextTaskPosition();
        }

        $task = DB::transaction(function () use ($validated, $column, $request) {
            $task = $column->tasks()->create([
                'title' => $validated['title'],
                'description' => $validated['description'] ?? null,
                'priority' => $validated['priority'],
                'position' => $validated['position'],
                'due_date' => $validated['due_date'] ?? null,
                'assignee_id' => $validated['assignee_id'] ?? null,
                'created_by' => $request->user()->id,
            ]);

            // Attach tags if provided
            if (!empty($validated['tag_ids'])) {
                $task->tags()->sync($validated['tag_ids']);
            }

            // Log activity
            Activity::logCreated($task, $request->user());

            return $task;
        });

        $task->load(['assignee', 'tags', 'subtasks', 'creator']);

        // Broadcast event
        // broadcast(new TaskCreated($task))->toOthers();

        return response()->json([
            'message' => 'Task created successfully.',
            'task' => new TaskResource($task),
        ], 201);
    }

    /**
     * Display the specified task.
     */
    public function show(Task $task): TaskResource
    {
        $this->authorize('view', $task);

        $task->load([
            'assignee',
            'creator',
            'tags',
            'subtasks',
            'comments.user',
            'comments.replies.user',
            'attachments.uploader',
            'activities.user',
        ]);

        return new TaskResource($task);
    }

    /**
     * Update the specified task.
     */
    public function update(UpdateTaskRequest $request, Task $task): JsonResponse
    {
        $validated = $request->validated();
        $user = $request->user();

        DB::transaction(function () use ($validated, $task, $user) {
            // Track changes for activity log
            $changes = [];
            foreach (['title', 'description', 'priority', 'due_date', 'assignee_id'] as $field) {
                if (array_key_exists($field, $validated) && $task->$field != $validated[$field]) {
                    $changes[$field] = ['old' => $task->$field, 'new' => $validated[$field]];
                }
            }

            // Handle completion
            if (array_key_exists('completed_at', $validated)) {
                if ($validated['completed_at'] && !$task->completed_at) {
                    $task->markAsCompleted();
                    Activity::logCompleted($task, $user);
                } elseif (!$validated['completed_at'] && $task->completed_at) {
                    $task->markAsIncomplete();
                }
            }

            $task->update($validated);

            // Sync tags if provided
            if (array_key_exists('tag_ids', $validated)) {
                $task->tags()->sync($validated['tag_ids'] ?? []);
            }

            // Log field changes
            foreach ($changes as $field => $change) {
                Activity::logUpdated($task, $user, $field, $change['old'], $change['new']);
            }
        });

        $task->load(['assignee', 'tags', 'subtasks']);

        // Broadcast event
        // broadcast(new TaskUpdated($task))->toOthers();

        return response()->json([
            'message' => 'Task updated successfully.',
            'task' => new TaskResource($task),
        ]);
    }

    /**
     * Remove the specified task.
     */
    public function destroy(Task $task): JsonResponse
    {
        $this->authorize('delete', $task);

        $taskId = $task->id;
        $columnId = $task->column_id;
        $boardId = $task->column->board_id;

        $task->delete();

        // Broadcast event
        // broadcast(new TaskDeleted($taskId, $columnId, $boardId))->toOthers();

        return response()->json([
            'message' => 'Task deleted successfully.',
        ]);
    }

    /**
     * Move a task to a different column and/or position.
     * Uses fractional indexing for efficient reordering.
     */
    public function move(MoveTaskRequest $request, Task $task): JsonResponse
    {
        $validated = $request->validated();
        $user = $request->user();

        $fromColumnId = $task->column_id;
        $toColumnId = $validated['column_id'];
        $newPosition = $validated['position'];

        DB::transaction(function () use ($task, $toColumnId, $newPosition, $fromColumnId, $user) {
            // Get the target column for logging
            $fromColumn = Column::find($fromColumnId);
            $toColumn = Column::find($toColumnId);

            // Update task
            $task->update([
                'column_id' => $toColumnId,
                'position' => $newPosition,
            ]);

            // Auto-complete if moved to done column
            if ($toColumn->is_done_column && !$task->completed_at) {
                $task->markAsCompleted();
                Activity::logCompleted($task, $user);
            }
            // Un-complete if moved from done column
            elseif (!$toColumn->is_done_column && $fromColumn->is_done_column && $task->completed_at) {
                $task->markAsIncomplete();
            }

            // Log move activity
            if ($fromColumnId !== $toColumnId) {
                Activity::logMoved($task, $user, $fromColumn, $toColumn);
            }
        });

        // Broadcast event
        // broadcast(new TaskMoved($task, $fromColumnId, $toColumnId))->toOthers();

        return response()->json([
            'message' => 'Task moved successfully.',
            'task' => new TaskResource($task->fresh(['assignee', 'tags', 'subtasks'])),
        ]);
    }

    /**
     * Batch reorder multiple tasks.
     * Used when multiple cards need position updates.
     */
    public function batchReorder(BatchReorderTasksRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $user = $request->user();

        DB::transaction(function () use ($validated, $user) {
            foreach ($validated['tasks'] as $taskData) {
                $task = Task::find($taskData['id']);
                
                // Authorize each task
                $this->authorize('move', $task);

                $fromColumnId = $task->column_id;
                $toColumnId = $taskData['column_id'];

                // Get columns for logging
                $fromColumn = Column::find($fromColumnId);
                $toColumn = Column::find($toColumnId);

                $task->update([
                    'column_id' => $taskData['column_id'],
                    'position' => $taskData['position'],
                ]);

                // Log if column changed
                if ($fromColumnId !== $toColumnId) {
                    Activity::logMoved($task, $user, $fromColumn, $toColumn);

                    // Auto-complete logic
                    if ($toColumn->is_done_column && !$task->completed_at) {
                        $task->markAsCompleted();
                    } elseif (!$toColumn->is_done_column && $task->completed_at) {
                        $task->markAsIncomplete();
                    }
                }
            }
        });

        return response()->json([
            'message' => 'Tasks reordered successfully.',
        ]);
    }

    /**
     * Calculate new position between two tasks using fractional indexing.
     * 
     * @param  float|null  $beforePosition  Position of task before insertion point
     * @param  float|null  $afterPosition   Position of task after insertion point
     * @return float
     */
    public static function calculatePosition(?float $beforePosition, ?float $afterPosition): float
    {
        return Task::calculatePosition($beforePosition, $afterPosition);
    }

    /**
     * Add a tag to a task.
     */
    public function addTag(Task $task, \App\Models\Tag $tag): JsonResponse
    {
        $this->authorize('update', $task);

        // Check if tag already attached
        if ($task->tags()->where('tags.id', $tag->id)->exists()) {
            return response()->json([
                'message' => 'Tag already attached to this task.',
            ], 422);
        }

        $task->tags()->attach($tag->id);

        // Log activity
        Activity::create([
            'task_id' => $task->id,
            'user_id' => request()->user()->id,
            'type' => Activity::TYPE_TAG_ADDED,
            'new_value' => $tag->name,
            'metadata' => ['tag_id' => $tag->id],
        ]);

        return response()->json([
            'message' => 'Tag added successfully.',
            'task' => new TaskResource($task->load(['assignee', 'tags', 'subtasks'])),
        ]);
    }

    /**
     * Remove a tag from a task.
     */
    public function removeTag(Task $task, \App\Models\Tag $tag): JsonResponse
    {
        $this->authorize('update', $task);

        $task->tags()->detach($tag->id);

        // Log activity
        Activity::create([
            'task_id' => $task->id,
            'user_id' => request()->user()->id,
            'type' => Activity::TYPE_TAG_REMOVED,
            'old_value' => $tag->name,
            'metadata' => ['tag_id' => $tag->id],
        ]);

        return response()->json([
            'message' => 'Tag removed successfully.',
            'task' => new TaskResource($task->load(['assignee', 'tags', 'subtasks'])),
        ]);
    }

    /**
     * Duplicate a task to the same or different column.
     */
    // public function duplicate(\Illuminate\Http\Request $request, Task $task): JsonResponse
    // {
    //     $this->authorize('update', $task);

    //     $targetColumnId = $request->input('column_id', $task->column_id);
    //     $targetColumn = Column::findOrFail($targetColumnId);

    //     // Verify access to target column
    //     $this->authorize('manageColumns', $targetColumn->board);

    //     $newTask = DB::transaction(function () use ($task, $targetColumn, $request) {
    //         // Create duplicated task
    //         $newTask = $targetColumn->tasks()->create([
    //             'title' => $task->title . ' (Copy)',
    //             'description' => $task->description,
    //             'priority' => $task->priority,
    //             'position' => $targetColumn->getNextTaskPosition(),
    //             'due_date' => $task->due_date,
    //             'assignee_id' => $request->input('keep_assignee', true) ? $task->assignee_id : null,
    //             'created_by' => $request->user()->id,
    //         ]);

    //         // Copy subtasks
    //         foreach ($task->subtasks as $subtask) {
    //             $newTask->subtasks()->create([
    //                 'title' => $subtask->title,
    //                 'is_completed' => false,
    //                 'position' => $subtask->position,
    //             ]);
    //         }

    //         // Copy tags
    //         $newTask->tags()->attach($task->tags->pluck('id'));

    //         // Log activity
    //         Activity::create([
    //             'task_id' => $newTask->id,
    //             'user_id' => $request->user()->id,
    //             'type' => Activity::TYPE_CREATED,
    //             'new_value' => $newTask->title,
    //             'metadata' => ['duplicated_from' => $task->id],
    //         ]);

    //         return $newTask;
    //     });

    //     return response()->json([
    //         'message' => 'Task duplicated successfully.',
    //         'task' => new TaskResource($newTask->load(['assignee', 'tags', 'subtasks'])),
    //     ], 201);
    // }

    public function duplicate(\Illuminate\Http\Request $request, Task $task): JsonResponse
    {
        $this->authorize('update', $task);

        // FIX 1: Gunakan ?? agar jika frontend mengirim null, tetap memakai column_id asli
        $targetColumnId = $request->input('column_id') ?? $task->column_id; 
        $targetColumn = Column::findOrFail($targetColumnId);

        $this->authorize('manageColumns', $targetColumn->board);

        $newTask = DB::transaction(function () use ($task, $targetColumn, $request) {
            // FIX 2: Gunakan Str::limit untuk mencegah error SQL data too long
            $newTitle = \Illuminate\Support\Str::limit($task->title, 248) . ' (Copy)';

            $newTask = $targetColumn->tasks()->create([
                'title' => $newTitle,
                'description' => $task->description,
                'priority' => $task->priority,
                'position' => $targetColumn->getNextTaskPosition(),
                'due_date' => $task->due_date,
                'assignee_id' => $request->input('keep_assignee', true) ? $task->assignee_id : null,
                'created_by' => $request->user()->id,
            ]);

            // Copy subtasks
            foreach ($task->subtasks as $subtask) {
                $newTask->subtasks()->create([
                    'title' => $subtask->title,
                    'is_completed' => false,
                    'position' => $subtask->position,
                ]);
            }

            // Copy tags
            $newTask->tags()->attach($task->tags->pluck('id'));

            // Log activity
            Activity::create([
                'task_id' => $newTask->id,
                'user_id' => $request->user()->id,
                'type' => Activity::TYPE_CREATED,
                'new_value' => $newTask->title,
                'metadata' => ['duplicated_from' => $task->id],
            ]);

            return $newTask;
        });

        // FIX 3: Load 'creator' agar konsisten dengan method store/show
        $newTask->load(['assignee', 'tags', 'subtasks', 'creator']);

        // FIX 4: Tambahkan Broadcast agar UI tersinkronisasi otomatis
        // broadcast(new \App\Events\TaskCreated($newTask))->toOthers();

        return response()->json([
            'message' => 'Task duplicated successfully.',
            'task' => new TaskResource($newTask),
        ], 201);
    }
}
