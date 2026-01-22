<?php

namespace App\Notifications;

use App\Models\Task;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class TaskDueSoonNotification extends Notification implements ShouldQueue
{
    use Queueable;

    protected Task $task;

    /**
     * Create a new notification instance.
     */
    public function __construct(Task $task)
    {
        $this->task = $task;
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
        $dueDate = $this->task->due_date->format('M d, Y');
        
        return (new MailMessage)
            ->subject('Task Due Soon: ' . $this->task->title)
            ->greeting('Hello ' . $notifiable->name . '!')
            ->line('You have a task that is due soon.')
            ->line('**Task:** ' . $this->task->title)
            ->line('**Project:** ' . $projectName)
            ->line('**Due Date:** ' . $dueDate)
            ->action('View Task', url('/projects/' . ($this->task->column->board->project->uuid ?? '')))
            ->line('Please make sure to complete this task before the deadline.');
    }

    /**
     * Get the array representation of the notification.
     */
    public function toArray(object $notifiable): array
    {
        return [
            'type' => 'task_due_soon',
            'task_id' => $this->task->id,
            'task_title' => $this->task->title,
            'due_date' => $this->task->due_date->toDateString(),
            'project_id' => $this->task->column->board->project->uuid ?? null,
            'project_name' => $this->task->column->board->project->name ?? null,
        ];
    }
}
