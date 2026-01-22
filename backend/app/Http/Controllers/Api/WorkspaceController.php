<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Workspace\AddMemberRequest;
use App\Http\Requests\Workspace\StoreWorkspaceRequest;
use App\Http\Requests\Workspace\UpdateWorkspaceRequest;
use App\Http\Resources\UserResource;
use App\Http\Resources\WorkspaceResource;
use App\Models\User;
use App\Models\Workspace;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class WorkspaceController extends Controller
{
    /**
     * Display a listing of workspaces for the authenticated user.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $workspaces = $request->user()
            ->workspaces()
            ->withCount(['members', 'projects'])
            ->orderBy('name')
            ->get();

        return WorkspaceResource::collection($workspaces);
    }

    /**
     * Store a newly created workspace.
     */
    public function store(StoreWorkspaceRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $user = $request->user();

        // Handle logo upload
        if ($request->hasFile('logo')) {
            $validated['logo_path'] = $request->file('logo')
                ->store('workspaces/logos', 'public');
        }

        $workspace = $user->ownedWorkspaces()->create($validated);

        // Add owner as admin member
        $workspace->members()->attach($user->id, ['role' => 'admin']);

        $workspace->load('owner');
        $workspace->loadCount(['members', 'projects']);

        return response()->json([
            'message' => 'Workspace created successfully.',
            'workspace' => new WorkspaceResource($workspace),
        ], 201);
    }

    /**
     * Display the specified workspace.
     */
    public function show(Workspace $workspace): WorkspaceResource
    {
        $this->authorize('view', $workspace);

        $workspace->load(['owner', 'members', 'projects']);
        $workspace->loadCount(['members', 'projects']);

        return new WorkspaceResource($workspace);
    }

    /**
     * Update the specified workspace.
     */
    public function update(UpdateWorkspaceRequest $request, Workspace $workspace): JsonResponse
    {
        $validated = $request->validated();

        // Handle logo upload
        if ($request->hasFile('logo')) {
            // Delete old logo
            if ($workspace->logo_path) {
                \Storage::disk('public')->delete($workspace->logo_path);
            }
            $validated['logo_path'] = $request->file('logo')
                ->store('workspaces/logos', 'public');
        }

        $workspace->update($validated);

        return response()->json([
            'message' => 'Workspace updated successfully.',
            'workspace' => new WorkspaceResource($workspace),
        ]);
    }

    /**
     * Remove the specified workspace.
     */
    public function destroy(Workspace $workspace): JsonResponse
    {
        $this->authorize('delete', $workspace);

        $workspace->delete();

        return response()->json([
            'message' => 'Workspace deleted successfully.',
        ]);
    }

    /**
     * Get workspace members.
     */
    public function members(Workspace $workspace): JsonResponse
    {
        $this->authorize('view', $workspace);

        $members = $workspace->members()
            ->withPivot('role')
            ->orderBy('name')
            ->get();

        // Mark owner with 'owner' role for display
        $members = $members->map(function ($member) use ($workspace) {
            if ($member->id === $workspace->owner_id) {
                $member->pivot->role = 'owner';
            }
            return $member;
        });

        return response()->json([
            'data' => UserResource::collection($members),
        ]);
    }

    /**
     * Add a member to the workspace.
     */
    public function addMember(AddMemberRequest $request, Workspace $workspace): JsonResponse
    {
        $validated = $request->validated();

        $user = User::where('email', $validated['email'])->first();

        // Check if already a member
        if ($workspace->hasMember($user)) {
            return response()->json([
                'message' => 'User is already a member of this workspace.',
            ], 422);
        }

        $workspace->members()->attach($user->id, ['role' => $validated['role']]);

        return response()->json([
            'message' => 'Member added successfully.',
            'member' => new UserResource($user),
        ]);
    }

    /**
     * Remove a member from the workspace.
     */
    public function removeMember(Workspace $workspace, User $user): JsonResponse
    {
        $this->authorize('manageMembers', $workspace);

        // Cannot remove the owner
        if ($workspace->owner_id === $user->id) {
            return response()->json([
                'message' => 'Cannot remove the workspace owner.',
            ], 422);
        }

        $workspace->members()->detach($user->id);

        return response()->json([
            'message' => 'Member removed successfully.',
        ]);
    }

    /**
     * Leave the workspace.
     */
    public function leave(Request $request, Workspace $workspace): JsonResponse
    {
        $this->authorize('leave', $workspace);

        $workspace->members()->detach($request->user()->id);

        return response()->json([
            'message' => 'Left workspace successfully.',
        ]);
    }
}
