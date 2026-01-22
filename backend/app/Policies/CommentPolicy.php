<?php

namespace App\Policies;

use App\Models\Comment;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class CommentPolicy
{
    use HandlesAuthorization;

    /**
     * Determine if the user can view the comment.
     * User must be a member of the parent workspace.
     */
    public function view(User $user, Comment $comment): bool
    {
        return $comment->task->column->board->project->workspace->hasMember($user);
    }

    /**
     * Determine if the user can update the comment.
     * Only the comment author can update.
     */
    public function update(User $user, Comment $comment): bool
    {
        return $comment->user_id === $user->id;
    }

    /**
     * Determine if the user can delete the comment.
     * Comment author or workspace admin can delete.
     */
    public function delete(User $user, Comment $comment): bool
    {
        // Comment author can delete their own comments
        if ($comment->user_id === $user->id) {
            return true;
        }
        
        // Workspace admin can delete any comment
        return $comment->task->column->board->project->workspace->hasAdmin($user);
    }
}
