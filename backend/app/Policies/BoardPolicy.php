<?php

namespace App\Policies;

use App\Models\Board;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class BoardPolicy
{
    use HandlesAuthorization;

    /**
     * Determine if the user can view any boards.
     */
    public function viewAny(User $user): bool
    {
        return true; // Filter happens in query scope
    }

    /**
     * Determine if the user can view the board.
     * User must be a member of the parent workspace.
     */
    public function view(User $user, Board $board): bool
    {
        return $board->project->workspace->hasMember($user);
    }

    /**
     * Determine if the user can create boards.
     * Any workspace member can create boards.
     */
    public function create(User $user, \App\Models\Project $project): bool
    {
        return $project->workspace->hasMember($user);
    }

    /**
     * Determine if the user can update the board.
     * Any workspace member can update.
     */
    public function update(User $user, Board $board): bool
    {
        return $board->project->workspace->hasMember($user);
    }

    /**
     * Determine if the user can delete the board.
     * Only workspace admins can delete boards.
     */
    public function delete(User $user, Board $board): bool
    {
        return $board->project->workspace->hasAdmin($user);
    }

    /**
     * Determine if the user can manage columns on this board.
     * Any workspace member can manage columns.
     */
    public function manageColumns(User $user, Board $board): bool
    {
        return $board->project->workspace->hasMember($user);
    }
}
