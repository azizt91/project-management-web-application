<?php

namespace App\Policies;

use App\Models\Task;
use App\Models\User;
use App\Models\Column;
use Illuminate\Auth\Access\HandlesAuthorization;

class TaskPolicy
{
    use HandlesAuthorization;

    /**
     * Get the workspace from the task.
     */
    private function getWorkspaceFromTask(Task $task)
    {
        return $task->column->board->project->workspace;
    }

    /**
     * Determine if the user can view any tasks.
     */
    public function viewAny(User $user): bool
    {
        return true; // Filter happens in query scope
    }

    /**
     * Determine if the user can view the task.
     * User must be a member of the parent workspace.
     */
    public function view(User $user, Task $task): bool
    {
        return $this->getWorkspaceFromTask($task)->hasMember($user);
    }

    /**
     * Determine if the user can create tasks.
     * Any workspace member can create tasks.
     */
    public function create(User $user, Column $column): bool
    {
        return $column->board->project->workspace->hasMember($user);
    }

    /**
     * Determine if the user can update the task.
     * Any workspace member can update tasks.
     */
    public function update(User $user, Task $task): bool
    {
        return $this->getWorkspaceFromTask($task)->hasMember($user);
    }

    /**
     * Determine if the user can delete the task.
     * Only the task creator or workspace admin can delete.
     */
    public function delete(User $user, Task $task): bool
    {
        $workspace = $this->getWorkspaceFromTask($task);
        
        // Task creator can delete their own tasks
        if ($task->created_by === $user->id) {
            return true;
        }
        
        // Workspace admin can delete any task
        return $workspace->hasAdmin($user);
    }

    /**
     * Determine if the user can move the task.
     * Any workspace member can move tasks.
     */
    public function move(User $user, Task $task): bool
    {
        return $this->getWorkspaceFromTask($task)->hasMember($user);
    }

    /**
     * Determine if the user can complete the task.
     * Any workspace member can complete tasks.
     */
    public function complete(User $user, Task $task): bool
    {
        return $this->getWorkspaceFromTask($task)->hasMember($user);
    }

    /**
     * Determine if the user can manage subtasks.
     * Any workspace member can manage subtasks.
     */
    public function manageSubtasks(User $user, Task $task): bool
    {
        return $this->getWorkspaceFromTask($task)->hasMember($user);
    }

    /**
     * Determine if the user can comment on the task.
     * Any workspace member can comment.
     */
    public function comment(User $user, Task $task): bool
    {
        return $this->getWorkspaceFromTask($task)->hasMember($user);
    }

    /**
     * Determine if the user can manage attachments.
     * Any workspace member can add attachments.
     */
    public function manageAttachments(User $user, Task $task): bool
    {
        return $this->getWorkspaceFromTask($task)->hasMember($user);
    }
}
