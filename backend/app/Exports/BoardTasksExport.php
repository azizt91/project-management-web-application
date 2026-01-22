<?php

namespace App\Exports;

use App\Models\Board;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithTitle;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class BoardTasksExport implements FromCollection, WithHeadings, WithMapping, WithStyles, WithTitle, ShouldAutoSize
{
    protected Board $board;

    public function __construct(Board $board)
    {
        $this->board = $board;
    }

    public function collection()
    {
        // Get all tasks from all columns in this board
        return $this->board->columns()
            ->with(['tasks' => function ($query) {
                $query->with(['assignee', 'tags', 'creator'])
                    ->orderBy('position');
            }])
            ->orderBy('position')
            ->get()
            ->flatMap(function ($column) {
                return $column->tasks->map(function ($task) use ($column) {
                    $task->column_name = $column->name;
                    return $task;
                });
            });
    }

    public function headings(): array
    {
        return [
            'ID',
            'Title',
            'Description',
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
            // Style the header row
            1 => [
                'font' => ['bold' => true, 'color' => ['rgb' => 'FFFFFF']],
                'fill' => [
                    'fillType' => \PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID,
                    'startColor' => ['rgb' => '4F46E5'], // Indigo
                ],
            ],
        ];
    }

    public function title(): string
    {
        return $this->board->name;
    }
}
