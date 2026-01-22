<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureWorkspaceMember
{
    /**
     * Handle an incoming request.
     * 
     * This middleware ensures that the authenticated user is a member
     * of the workspace being accessed. It extracts the workspace from
     * the route parameters and checks membership.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        
        if (!$user) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        // Extract workspace from various route parameters
        $workspace = $this->extractWorkspace($request);
        
        if ($workspace && !$workspace->hasMember($user)) {
            return response()->json([
                'message' => 'You are not a member of this workspace.',
            ], 403);
        }

        return $next($request);
    }

    /**
     * Extract the workspace from route parameters.
     */
    private function extractWorkspace(Request $request): ?\App\Models\Workspace
    {
        // Direct workspace parameter
        if ($workspace = $request->route('workspace')) {
            return $workspace;
        }

        // Through project
        if ($project = $request->route('project')) {
            return $project->workspace;
        }

        // Through board
        if ($board = $request->route('board')) {
            return $board->project->workspace;
        }

        // Through column
        if ($column = $request->route('column')) {
            return $column->board->project->workspace;
        }

        // Through task
        if ($task = $request->route('task')) {
            return $task->column->board->project->workspace;
        }

        // Through subtask
        if ($subtask = $request->route('subtask')) {
            return $subtask->task->column->board->project->workspace;
        }

        // Through comment
        if ($comment = $request->route('comment')) {
            return $comment->task->column->board->project->workspace;
        }

        // Through tag
        if ($tag = $request->route('tag')) {
            return $tag->workspace;
        }

        return null;
    }
}
