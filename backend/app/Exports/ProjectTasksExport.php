<?php

namespace App\Exports;

use App\Models\Project;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithTitle;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class ProjectTasksExport implements FromCollection, WithHeadings, WithMapping, WithStyles, WithTitle, ShouldAutoSize
{
    protected Project $project;

    public function __construct(Project $project)
    {
        $this->project = $project;
    }

    public function collection()
    {
        // Get all tasks from all boards in this project
        $tasks = collect();
        
        foreach ($this->project->boards()->with(['columns.tasks' => function ($query) {
            $query->with(['assignee', 'tags', 'creator'])->orderBy('position');
        }])->get() as $board) {
            foreach ($board->columns as $column) {
                foreach ($column->tasks as $task) {
                    $task->board_name = $board->name;
                    $task->column_name = $column->name;
                    $tasks->push($task);
                }
            }
        }
        
        return $tasks;
    }

    public function headings(): array
    {
        return [
            'ID',
            'Title',
            'Description',
            'Board',
            'Column',
            'Priority',
            'Status',
            'Assignee',
            'Due Date',
            'Tags',
            'Created At',
        ];
    }

    public function map($task): array
    {
        return [
            $task->id,
            $task->title,
            strip_tags($task->description ?? ''),
            $task->board_name,
            $task->column_name,
            ucfirst($task->priority ?? 'medium'),
            $task->completed_at ? 'Completed' : 'Active',
            $task->assignee?->name ?? 'Unassigned',
            $task->due_date?->format('Y-m-d') ?? '-',
            $task->tags->pluck('name')->implode(', ') ?: '-',
            $task->created_at->format('Y-m-d H:i'),
        ];
    }

    public function styles(Worksheet $sheet): array
    {
        return [
            1 => [
                'font' => ['bold' => true, 'color' => ['rgb' => 'FFFFFF']],
                'fill' => [
                    'fillType' => \PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID,
                    'startColor' => ['rgb' => '4F46E5'],
                ],
            ],
        ];
    }

    public function title(): string
    {
        return $this->project->name;
    }
}
