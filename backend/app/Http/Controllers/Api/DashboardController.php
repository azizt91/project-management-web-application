<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Models\Task;
use App\Models\Workspace;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    /**
     * Get dashboard statistics for a workspace
     */
    public function stats(Request $request, Workspace $workspace): JsonResponse
    {
        $user = $request->user();

        // Verify user is member of workspace
        if (!$workspace->members()->where('user_id', $user->id)->exists()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        // Get all project IDs in this workspace
        $projectIds = $workspace->projects()->pluck('id')->toArray();

        if (empty($projectIds)) {
            return response()->json([
                'tasks' => [
                    'total' => 0,
                    'completed' => 0,
                    'overdue' => 0,
                    'my_tasks' => 0,
                    'due_this_week' => 0,
                    'recent_completions' => 0,
                    'completion_rate' => 0,
                ],
                'priority' => [
                    'urgent' => 0,
                    'high' => 0,
                    'medium' => 0,
                    'low' => 0,
                ],
                'projects' => [
                    'total' => 0,
                    'active' => 0,
                ],
            ]);
        }

        // Get all board IDs for these projects
        $boardIds = DB::table('boards')
            ->whereIn('project_id', $projectIds)
            ->pluck('id')
            ->toArray();

        if (empty($boardIds)) {
            return response()->json([
                'tasks' => [
                    'total' => 0,
                    'completed' => 0,
                    'overdue' => 0,
                    'my_tasks' => 0,
                    'due_this_week' => 0,
                    'recent_completions' => 0,
                    'completion_rate' => 0,
                ],
                'priority' => [
                    'urgent' => 0,
                    'high' => 0,
                    'medium' => 0,
                    'low' => 0,
                ],
                'projects' => [
                    'total' => count($projectIds),
                    'active' => count($projectIds),
                ],
            ]);
        }

        // Get all column IDs for these boards
        $columnIds = DB::table('columns')
            ->whereIn('board_id', $boardIds)
            ->pluck('id')
            ->toArray();

        if (empty($columnIds)) {
            return response()->json([
                'tasks' => [
                    'total' => 0,
                    'completed' => 0,
                    'overdue' => 0,
                    'my_tasks' => 0,
                    'due_this_week' => 0,
                    'recent_completions' => 0,
                    'completion_rate' => 0,
                ],
                'priority' => [
                    'urgent' => 0,
                    'high' => 0,
                    'medium' => 0,
                    'low' => 0,
                ],
                'projects' => [
                    'total' => count($projectIds),
                    'active' => count($projectIds),
                ],
            ]);
        }

        // Task statistics
        $totalTasks = Task::whereIn('column_id', $columnIds)->count();
        $completedTasks = Task::whereIn('column_id', $columnIds)
            ->whereNotNull('completed_at')
            ->count();
        $overdueTasks = Task::whereIn('column_id', $columnIds)
            ->whereNull('completed_at')
            ->whereNotNull('due_date')
            ->where('due_date', '<', now())
            ->count();
        $myTasks = Task::whereIn('column_id', $columnIds)
            ->where('assignee_id', $user->id)
            ->whereNull('completed_at')
            ->count();

        // Tasks due this week
        $tasksThisWeek = Task::whereIn('column_id', $columnIds)
            ->whereNull('completed_at')
            ->whereNotNull('due_date')
            ->whereBetween('due_date', [now()->startOfWeek(), now()->endOfWeek()])
            ->count();

        // Priority breakdown
        $priorityStats = Task::whereIn('column_id', $columnIds)
            ->whereNull('completed_at')
            ->select('priority', DB::raw('count(*) as count'))
            ->groupBy('priority')
            ->pluck('count', 'priority')
            ->toArray();

        // Recent activity (last 7 days)
        $recentCompletions = Task::whereIn('column_id', $columnIds)
            ->whereNotNull('completed_at')
            ->where('completed_at', '>=', now()->subDays(7))
            ->count();

        // Project stats
        $totalProjects = $workspace->projects()->count();
        $activeProjects = $totalProjects; // No archived_at column yet

        return response()->json([
            'tasks' => [
                'total' => $totalTasks,
                'completed' => $completedTasks,
                'overdue' => $overdueTasks,
                'my_tasks' => $myTasks,
                'due_this_week' => $tasksThisWeek,
                'recent_completions' => $recentCompletions,
                'completion_rate' => $totalTasks > 0 
                    ? round(($completedTasks / $totalTasks) * 100) 
                    : 0,
            ],
            'priority' => [
                'urgent' => $priorityStats['urgent'] ?? 0,
                'high' => $priorityStats['high'] ?? 0,
                'medium' => $priorityStats['medium'] ?? 0,
                'low' => $priorityStats['low'] ?? 0,
            ],
            'projects' => [
                'total' => $totalProjects,
                'active' => $activeProjects,
            ],
        ]);
    }

    /**
     * Get recent tasks for dashboard
     */
    public function recentTasks(Request $request, Workspace $workspace): JsonResponse
    {
        $user = $request->user();

        // Verify user is member of workspace
        if (!$workspace->members()->where('user_id', $user->id)->exists()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        // Get tasks assigned to user or created by user
        $projectIds = $workspace->projects()->pluck('id')->toArray();
        
        if (empty($projectIds)) {
            return response()->json(['tasks' => []]);
        }

        $boardIds = DB::table('boards')->whereIn('project_id', $projectIds)->pluck('id')->toArray();
        
        if (empty($boardIds)) {
            return response()->json(['tasks' => []]);
        }

        $columnIds = DB::table('columns')->whereIn('board_id', $boardIds)->pluck('id')->toArray();

        if (empty($columnIds)) {
            return response()->json(['tasks' => []]);
        }

        $tasks = Task::whereIn('column_id', $columnIds)
            ->where(function ($query) use ($user) {
                $query->where('assignee_id', $user->id)
                    ->orWhere('created_by', $user->id);
            })
            ->with(['assignee', 'column.board.project'])
            ->orderBy('updated_at', 'desc')
            ->limit(10)
            ->get()
            ->map(function ($task) {
                return [
                    'id' => $task->id,
                    'title' => $task->title,
                    'priority' => $task->priority,
                    'due_date' => $task->due_date?->toDateString(),
                    'is_overdue' => $task->isOverdue(),
                    'completed' => $task->completed_at !== null,
                    'project' => $task->column->board->project->name ?? null,
                    'board' => $task->column->board->name ?? null,
                ];
            });

        return response()->json(['tasks' => $tasks]);
    }
}
