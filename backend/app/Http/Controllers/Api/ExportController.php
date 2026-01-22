<?php

namespace App\Http\Controllers\Api;

use App\Exports\BoardTasksExport;
use App\Exports\ProjectTasksExport;
use App\Http\Controllers\Controller;
use App\Models\Board;
use App\Models\Project;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Maatwebsite\Excel\Facades\Excel;

class ExportController extends Controller
{
    /**
     * Export board tasks to Excel
     */
    public function boardToExcel(Board $board)
    {
        $this->authorize('view', $board);

        $filename = str_replace(' ', '_', $board->name) . '_tasks_' . now()->format('Y-m-d') . '.xlsx';
        
        return Excel::download(new BoardTasksExport($board), $filename);
    }

    /**
     * Export board tasks to PDF
     */
    public function boardToPdf(Board $board)
    {
        $this->authorize('view', $board);

        // Load board with columns and tasks
        $board->load([
            'project',
            'columns' => function ($query) {
                $query->orderBy('position');
            },
            'columns.tasks' => function ($query) {
                $query->with(['assignee', 'tags'])
                    ->orderBy('position');
            },
        ]);

        $columns = $board->columns;
        
        // Calculate stats
        $totalTasks = $columns->sum(fn($col) => $col->tasks->count());
        $completedTasks = $columns->sum(fn($col) => $col->tasks->filter(fn($t) => $t->completed_at)->count());
        $overdueTasks = $columns->sum(fn($col) => $col->tasks->filter(fn($t) => $t->isOverdue())->count());

        $pdf = Pdf::loadView('exports.board-pdf', [
            'board' => $board,
            'columns' => $columns,
            'totalTasks' => $totalTasks,
            'completedTasks' => $completedTasks,
            'overdueTasks' => $overdueTasks,
        ]);

        $pdf->setPaper('a4', 'landscape');
        
        $filename = str_replace(' ', '_', $board->name) . '_report_' . now()->format('Y-m-d') . '.pdf';
        
        return $pdf->download($filename);
    }

    /**
     * Export project tasks to Excel
     */
    public function projectToExcel(Project $project)
    {
        $this->authorize('view', $project);

        $filename = str_replace(' ', '_', $project->name) . '_tasks_' . now()->format('Y-m-d') . '.xlsx';
        
        return Excel::download(new ProjectTasksExport($project), $filename);
    }

    /**
     * Export project tasks to PDF
     */
    public function projectToPdf(Project $project)
    {
        $this->authorize('view', $project);

        // Get all boards with columns and tasks
        $project->load([
            'workspace',
            'boards' => function ($query) {
                $query->orderBy('position');
            },
            'boards.columns' => function ($query) {
                $query->orderBy('position');
            },
            'boards.columns.tasks' => function ($query) {
                $query->with(['assignee', 'tags'])
                    ->orderBy('position');
            },
        ]);

        $totalTasks = 0;
        $completedTasks = 0;
        $overdueTasks = 0;

        foreach ($project->boards as $board) {
            foreach ($board->columns as $column) {
                $totalTasks += $column->tasks->count();
                $completedTasks += $column->tasks->filter(fn($t) => $t->completed_at)->count();
                $overdueTasks += $column->tasks->filter(fn($t) => $t->isOverdue())->count();
            }
        }

        $pdf = Pdf::loadView('exports.project-pdf', [
            'project' => $project,
            'totalTasks' => $totalTasks,
            'completedTasks' => $completedTasks,
            'overdueTasks' => $overdueTasks,
        ]);

        $pdf->setPaper('a4', 'landscape');
        
        $filename = str_replace(' ', '_', $project->name) . '_report_' . now()->format('Y-m-d') . '.pdf';
        
        return $pdf->download($filename);
    }
}
