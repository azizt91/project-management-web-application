<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Models\Task;
use App\Models\Workspace;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SearchController extends Controller
{
    /**
     * Global search across tasks and projects
     */
    public function search(Request $request, Workspace $workspace): JsonResponse
    {
        $user = $request->user();
        $query = $request->get('q', '');

        // Verify user is member of workspace
        if (!$workspace->members()->where('user_id', $user->id)->exists()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        if (strlen($query) < 2) {
            return response()->json([
                'tasks' => [],
                'projects' => [],
            ]);
        }

        // Search projects
        $projects = $workspace->projects()
            ->where(function ($q) use ($query) {
                $q->where('name', 'like', "%{$query}%")
                  ->orWhere('description', 'like', "%{$query}%");
            })
            ->limit(5)
            ->get()
            ->map(function ($project) {
                return [
                    'id' => $project->uuid,
                    'name' => $project->name,
                    'description' => $project->description,
                    'color' => $project->color,
                    'type' => 'project',
                ];
            });

        // Get columns for this workspace
        $projectIds = $workspace->projects()->pluck('id')->toArray();
        
        if (empty($projectIds)) {
            return response()->json([
                'tasks' => [],
                'projects' => $projects,
            ]);
        }

        $boardIds = DB::table('boards')->whereIn('project_id', $projectIds)->pluck('id')->toArray();
        
        if (empty($boardIds)) {
            return response()->json([
                'tasks' => [],
                'projects' => $projects,
            ]);
        }

        $columnIds = DB::table('columns')->whereIn('board_id', $boardIds)->pluck('id')->toArray();

        if (empty($columnIds)) {
            return response()->json([
                'tasks' => [],
                'projects' => $projects,
            ]);
        }

        // Search tasks
        $tasks = Task::whereIn('column_id', $columnIds)
            ->where(function ($q) use ($query) {
                $q->where('title', 'like', "%{$query}%")
                  ->orWhere('description', 'like', "%{$query}%");
            })
            ->with(['column.board.project', 'assignee'])
            ->limit(10)
            ->get()
            ->map(function ($task) {
                return [
                    'id' => $task->id,
                    'title' => $task->title,
                    'description' => $task->description,
                    'priority' => $task->priority,
                    'completed' => $task->completed_at !== null,
                    'project_id' => $task->column->board->project->uuid ?? null,
                    'project_name' => $task->column->board->project->name ?? null,
                    'board_name' => $task->column->board->name ?? null,
                    'column_name' => $task->column->name ?? null,
                    'assignee' => $task->assignee ? [
                        'name' => $task->assignee->name,
                        'initials' => strtoupper(substr($task->assignee->name, 0, 2)),
                    ] : null,
                    'type' => 'task',
                ];
            });

        return response()->json([
            'tasks' => $tasks,
            'projects' => $projects,
        ]);
    }
}
