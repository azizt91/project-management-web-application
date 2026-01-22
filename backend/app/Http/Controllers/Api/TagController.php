<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Tag\StoreTagRequest;
use App\Http\Requests\Tag\UpdateTagRequest;
use App\Http\Resources\TagResource;
use App\Models\Tag;
use App\Models\Workspace;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class TagController extends Controller
{
    /**
     * Display a listing of tags for a workspace.
     */
    public function index(Workspace $workspace): AnonymousResourceCollection
    {
        $this->authorize('view', $workspace);

        $tags = $workspace->tags()
            ->orderBy('name')
            ->get();

        return TagResource::collection($tags);
    }

    /**
     * Store a newly created tag.
     */
    public function store(StoreTagRequest $request, Workspace $workspace): JsonResponse
    {
        $validated = $request->validated();

        // Check for duplicate name
        $exists = $workspace->tags()->where('name', $validated['name'])->exists();
        if ($exists) {
            return response()->json([
                'message' => 'A tag with this name already exists.',
            ], 422);
        }

        $tag = $workspace->tags()->create($validated);

        return response()->json([
            'message' => 'Tag created successfully.',
            'tag' => new TagResource($tag),
        ], 201);
    }

    /**
     * Update the specified tag.
     */
    public function update(UpdateTagRequest $request, Tag $tag): JsonResponse
    {
        $validated = $request->validated();

        // Check for duplicate name (excluding current tag)
        if (isset($validated['name'])) {
            $exists = $tag->workspace->tags()
                ->where('name', $validated['name'])
                ->where('id', '!=', $tag->id)
                ->exists();
            if ($exists) {
                return response()->json([
                    'message' => 'A tag with this name already exists.',
                ], 422);
            }
        }

        $tag->update($validated);

        return response()->json([
            'message' => 'Tag updated successfully.',
            'tag' => new TagResource($tag),
        ]);
    }

    /**
     * Remove the specified tag.
     */
    public function destroy(Tag $tag): JsonResponse
    {
        $this->authorize('delete', $tag);

        $tag->delete();

        return response()->json([
            'message' => 'Tag deleted successfully.',
        ]);
    }
}
