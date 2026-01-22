<?php

namespace App\Policies;

use App\Models\User;
use App\Models\Workspace;
use Illuminate\Auth\Access\HandlesAuthorization;

class WorkspacePolicy
{
    use HandlesAuthorization;

    /**
     * Determine if the user can view any workspaces.
     * Users can only view workspaces they are members of.
     */
    public function viewAny(User $user): bool
    {
        return true; // Filter happens in query scope
    }

    /**
     * Determine if the user can view the workspace.
     * Only members can view.
     */
    public function view(User $user, Workspace $workspace): bool
    {
        return $workspace->hasMember($user);
    }

    /**
     * Determine if the user can create workspaces.
     * Any authenticated user can create a workspace.
     */
    public function create(User $user): bool
    {
        return true;
    }

    /**
     * Determine if the user can update the workspace.
     * Only admins can update.
     */
    public function update(User $user, Workspace $workspace): bool
    {
        return $workspace->hasAdmin($user);
    }

    /**
     * Determine if the user can delete the workspace.
     * Only the owner can delete.
     */
    public function delete(User $user, Workspace $workspace): bool
    {
        return $workspace->owner_id === $user->id;
    }

    /**
     * Determine if the user can manage members.
     * Only admins can add/remove members.
     */
    public function manageMembers(User $user, Workspace $workspace): bool
    {
        return $workspace->hasAdmin($user);
    }

    /**
     * Determine if the user can leave the workspace.
     * Any member can leave, except the owner.
     */
    public function leave(User $user, Workspace $workspace): bool
    {
        return $workspace->hasMember($user) && $workspace->owner_id !== $user->id;
    }
}
