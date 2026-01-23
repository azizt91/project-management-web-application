<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Task;
use App\Models\TimeEntry;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TimeEntryController extends Controller
{
    /**
     * Get time entries for a task.
     */
    public function index(Task $task): JsonResponse
    {
        $this->authorize('view', $task);

        $entries = $task->timeEntries()
            ->with('user:id,name')
            ->orderBy('created_at', 'desc')
            ->get();

        $totalSeconds = $entries->sum('duration');

        return response()->json([
            'entries' => $entries,
            'total_duration' => $totalSeconds,
            'formatted_total' => $this->formatDuration($totalSeconds),
        ]);
    }

    /**
     * Start a new timer for a task.
     */
    public function start(Request $request, Task $task): JsonResponse
    {
        $this->authorize('update', $task);

        // Check if user already has a running timer for this task
        $runningEntry = TimeEntry::where('task_id', $task->id)
            ->where('user_id', $request->user()->id)
            ->where('is_running', true)
            ->first();

        if ($runningEntry) {
            return response()->json([
                'message' => 'Timer already running for this task.',
                'entry' => $runningEntry,
            ], 422);
        }

        // Stop any other running timers for this user
        TimeEntry::where('user_id', $request->user()->id)
            ->where('is_running', true)
            ->each(fn($entry) => $entry->stop());

        // Start new timer
        $entry = TimeEntry::create([
            'task_id' => $task->id,
            'user_id' => $request->user()->id,
            'started_at' => now(),
            'is_running' => true,
            'description' => $request->input('description'),
        ]);

        return response()->json([
            'message' => 'Timer started.',
            'entry' => $entry->load('user:id,name'),
        ], 201);
    }

    /**
     * Stop the current running timer.
     */
    public function stop(Request $request, Task $task): JsonResponse
    {
        $this->authorize('update', $task);

        $runningEntry = TimeEntry::where('task_id', $task->id)
            ->where('user_id', $request->user()->id)
            ->where('is_running', true)
            ->first();

        if (!$runningEntry) {
            return response()->json([
                'message' => 'No running timer found.',
            ], 404);
        }

        $runningEntry->stop();

        return response()->json([
            'message' => 'Timer stopped.',
            'entry' => $runningEntry->fresh()->load('user:id,name'),
        ]);
    }

    /**
     * Log a manual time entry.
     */
    public function log(Request $request, Task $task): JsonResponse
    {
        $this->authorize('update', $task);

        $validated = $request->validate([
            'duration' => 'required|integer|min:1', // in seconds
            'description' => 'nullable|string|max:255',
        ]);

        $entry = TimeEntry::create([
            'task_id' => $task->id,
            'user_id' => $request->user()->id,
            'duration' => $validated['duration'],
            'description' => $validated['description'] ?? null,
            'started_at' => now()->subSeconds($validated['duration']),
            'ended_at' => now(),
            'is_running' => false,
        ]);

        return response()->json([
            'message' => 'Time entry logged.',
            'entry' => $entry->load('user:id,name'),
        ], 201);
    }

    /**
     * Delete a time entry.
     */
    public function destroy(TimeEntry $timeEntry): JsonResponse
    {
        $this->authorize('update', $timeEntry->task);

        $timeEntry->delete();

        return response()->json([
            'message' => 'Time entry deleted.',
        ]);
    }

    /**
     * Get current user's running timer (if any).
     */
    public function current(Request $request): JsonResponse
    {
        $runningEntry = TimeEntry::where('user_id', $request->user()->id)
            ->where('is_running', true)
            ->with(['task:id,title', 'user:id,name'])
            ->first();

        return response()->json([
            'entry' => $runningEntry,
        ]);
    }

    /**
     * Format duration in seconds to HH:MM:SS
     */
    private function formatDuration(int $seconds): string
    {
        $hours = floor($seconds / 3600);
        $minutes = floor(($seconds % 3600) / 60);
        $secs = $seconds % 60;

        return sprintf('%02d:%02d:%02d', $hours, $minutes, $secs);
    }
}
