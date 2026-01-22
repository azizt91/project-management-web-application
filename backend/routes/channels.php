<?php

use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('board.{boardId}', function ($user, $boardId) {
    $board = \App\Models\Board::find($boardId);
    if (!$board) return false;
    
    return $board->project->workspace->hasMember($user);
});

Broadcast::channel('task.{taskId}', function ($user, $taskId) {
    $task = \App\Models\Task::find($taskId);
    if (!$task) return false;
    
    return $task->column->board->project->workspace->hasMember($user);
});

Broadcast::channel('workspace.{workspaceId}', function ($user, $workspaceId) {
    $workspace = \App\Models\Workspace::find($workspaceId);
    if (!$workspace) return false;
    
    return $workspace->hasMember($user);
});
