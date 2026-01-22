<?php

namespace App\Policies;

use App\Models\Project;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class ProjectPolicy
{
    use HandlesAuthorization;

    /**
     * Determine if the user can view any projects.
     * User must be a member of the workspace.
     */
    public function viewAny(User $user): bool
    {
        return true; // Filter happens in query scope
    }

    /**
     * Determine if the user can view the project.
     * User must be a member of the parent workspace.
     */
    public function view(User $user, Project $project): bool
    {
        return $project->workspace->hasMember($user);
    }

    /**
     * Determine if the user can create projects.
     * Any workspace member can create projects.
     */
    public function create(User $user, \App\Models\Workspace $workspace): bool
    {
        return $workspace->hasMember($user);
    }

    /**
     * Determine if the user can update the project.
     * Any workspace member can update.
     */
    public function update(User $user, Project $project): bool
    {
        return $project->workspace->hasMember($user);
    }

    /**
     * Determine if the user can delete the project.
     * Only workspace admins can delete projects.
     */
    public function delete(User $user, Project $project): bool
    {
        return $project->workspace->hasAdmin($user);
    }

    /**
     * Determine if the user can archive the project.
     * Any workspace member can archive.
     */
    public function archive(User $user, Project $project): bool
    {
        return $project->workspace->hasMember($user);
    }
}
