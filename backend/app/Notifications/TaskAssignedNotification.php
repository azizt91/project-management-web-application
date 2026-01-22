<?php

namespace App\Notifications;

use App\Models\Task;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class TaskAssignedNotification extends Notification implements ShouldQueue
{
    use Queueable;

    protected Task $task;
    protected string $assignerName;

    /**
     * Create a new notification instance.
     */
    public function __construct(Task $task, string $assignerName)
    {
        $this->task = $task;
        $this->assignerName = $assignerName;
    }

    /**
     * Get the notification's delivery channels.
     */
    public function via(object $notifiable): array
    {
        return ['mail', 'database'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        $projectName = $this->task->column->board->project->name ?? 'Unknown Project';
        
        return (new MailMessage)
            ->subject('New Task Assigned: ' . $this->task->title)
            ->greeting('Hello ' . $notifiable->name . '!')
            ->line($this->assignerName . ' has assigned you a new task.')
            ->line('**Task:** ' . $this->task->title)
            ->line('**Project:** ' . $projectName)
            ->line('**Priority:** ' . ucfirst($this->task->priority ?? 'medium'))
            ->when($this->task->due_date, function ($message) {
                return $message->line('**Due Date:** ' . $this->task->due_date->format('M d, Y'));
            })
            ->action('View Task', url('/projects/' . ($this->task->column->board->project->uuid ?? '')))
            ->line('Thank you for using our application!');
    }

    /**
     * Get the array representation of the notification.
     */
    public function toArray(object $notifiable): array
    {
        return [
            'type' => 'task_assigned',
            'task_id' => $this->task->id,
            'task_title' => $this->task->title,
            'assigner_name' => $this->assignerName,
            'project_id' => $this->task->column->board->project->uuid ?? null,
            'project_name' => $this->task->column->board->project->name ?? null,
        ];
    }
}
