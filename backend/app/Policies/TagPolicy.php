<?php

namespace App\Policies;

use App\Models\Tag;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class TagPolicy
{
    use HandlesAuthorization;

    /**
     * Determine if the user can view tags.
     * User must be a member of the workspace.
     */
    public function view(User $user, Tag $tag): bool
    {
        return $tag->workspace->hasMember($user);
    }

    /**
     * Determine if the user can create tags.
     * Any workspace member can create tags.
     */
    public function create(User $user, \App\Models\Workspace $workspace): bool
    {
        return $workspace->hasMember($user);
    }

    /**
     * Determine if the user can update the tag.
     * Any workspace member can update tags.
     */
    public function update(User $user, Tag $tag): bool
    {
        return $tag->workspace->hasMember($user);
    }

    /**
     * Determine if the user can delete the tag.
     * Only workspace admins can delete tags.
     */
    public function delete(User $user, Tag $tag): bool
    {
        return $tag->workspace->hasAdmin($user);
    }
}
