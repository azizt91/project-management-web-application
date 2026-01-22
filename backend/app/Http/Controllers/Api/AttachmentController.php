<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Attachment\StoreAttachmentRequest;
use App\Http\Resources\AttachmentResource;
use App\Models\Activity;
use App\Models\Attachment;
use App\Models\Task;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class AttachmentController extends Controller
{
    /**
     * Display a listing of attachments for a task.
     */
    public function index(Task $task): AnonymousResourceCollection
    {
        $this->authorize('view', $task);

        $attachments = $task->attachments()
            ->with('uploader')
            ->orderBy('created_at', 'desc')
            ->get();

        return AttachmentResource::collection($attachments);
    }

    /**
     * Store a newly created attachment.
     */
    public function store(StoreAttachmentRequest $request, Task $task): JsonResponse
    {
        $file = $request->file('file');

        $path = $file->store('attachments/' . $task->id, 'public');

        $attachment = $task->attachments()->create([
            'uploaded_by' => $request->user()->id,
            'name' => $file->getClientOriginalName(),
            'path' => $path,
            'disk' => 'public',
            'mime_type' => $file->getMimeType(),
            'size' => $file->getSize(),
        ]);

        $attachment->load('uploader');

        // Log activity
        Activity::create([
            'task_id' => $task->id,
            'user_id' => $request->user()->id,
            'type' => Activity::TYPE_ATTACHMENT_ADDED,
            'new_value' => $attachment->name,
        ]);

        return response()->json([
            'message' => 'Attachment uploaded successfully.',
            'attachment' => new AttachmentResource($attachment),
        ], 201);
    }

    /**
     * Download the attachment.
     */
    public function download(Attachment $attachment)
    {
        $this->authorize('view', $attachment->task);

        return \Storage::disk($attachment->disk)->download(
            $attachment->path,
            $attachment->name
        );
    }

    /**
     * Remove the specified attachment.
     */
    public function destroy(Attachment $attachment): JsonResponse
    {
        $this->authorize('manageAttachments', $attachment->task);

        $attachmentName = $attachment->name;
        $taskId = $attachment->task_id;

        $attachment->delete();

        // Log activity
        Activity::create([
            'task_id' => $taskId,
            'user_id' => request()->user()->id,
            'type' => Activity::TYPE_ATTACHMENT_REMOVED,
            'old_value' => $attachmentName,
        ]);

        return response()->json([
            'message' => 'Attachment deleted successfully.',
        ]);
    }
}
