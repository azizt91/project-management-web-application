<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Activity;
use App\Models\Workspace;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ActivityController extends Controller
{
    /**
     * Get all activities for a workspace.
     */
    public function index(Workspace $workspace, Request $request): JsonResponse
    {
        // Check if user is a member of the workspace
        if (!$workspace->hasMember($request->user())) {
            abort(403, 'You are not a member of this workspace.');
        }

        // Get all project IDs in this workspace
        $projectIds = $workspace->projects()->pluck('id');

        // Get all board IDs
        $boardIds = \App\Models\Board::whereIn('project_id', $projectIds)->pluck('id');

        // Get all column IDs
        $columnIds = \App\Models\Column::whereIn('board_id', $boardIds)->pluck('id');

        // Get all task IDs
        $taskIds = \App\Models\Task::whereIn('column_id', $columnIds)->pluck('id');

        // Get activities for these tasks
        $activities = Activity::whereIn('task_id', $taskIds)
            ->with(['user:id,name,avatar_path', 'task:id,title,column_id'])
            ->orderBy('created_at', 'desc')
            ->limit($request->get('limit', 50))
            ->get()
            ->map(function ($activity) {
                return [
                    'id' => $activity->id,
                    'type' => $activity->type,
                    'field' => $activity->field,
                    'old_value' => $activity->old_value,
                    'new_value' => $activity->new_value,
                    'metadata' => $activity->metadata,
                    'created_at' => $activity->created_at,
                    'user' => $activity->user ? [
                        'id' => $activity->user->id,
                        'name' => $activity->user->name,
                        'avatar_path' => $activity->user->avatar_path,
                        'initials' => $activity->user->initials,
                    ] : null,
                    'task' => $activity->task ? [
                        'id' => $activity->task->id,
                        'title' => $activity->task->title,
                    ] : null,
                ];
            });

        return response()->json([
            'data' => $activities,
        ]);
    }
}
