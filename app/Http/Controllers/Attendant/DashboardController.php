<?php

namespace App\Http\Controllers\Attendant;

use App\Http\Controllers\Controller;
use App\Models\QueueEntry;
use App\Services\QueueService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(
        private QueueService $queueService
    ) {
    }

    /**
     * Exibe o dashboard do atendente com a fila completa
     */
    public function index(): Response
    {
        $queueEntries = QueueEntry::orderBy('position', 'asc')
            ->orderBy('created_at', 'asc')
            ->get()
            ->map(fn ($entry) => [
                'id' => $entry->id,
                'status' => $entry->status,
                'position' => $entry->position,
                'created_at' => $entry->created_at->toDateTimeString(),
            ]);

        return Inertia::render('Attendant/Dashboard', [
            'queueEntries' => $queueEntries,
        ]);
    }

    /**
     * Chama o próximo cliente da fila
     */
    public function callNext(): RedirectResponse
    {
        $nextEntry = $this->queueService->callNext();

        if (!$nextEntry) {
            return redirect()->back()->with('error', 'Não há clientes na fila.');
        }

        return redirect()->back()->with('success', 'Cliente chamado com sucesso.');
    }

    /**
     * Finaliza o atendimento de um cliente
     */
    public function finish(QueueEntry $queueEntry): RedirectResponse
    {
        $this->queueService->finishService($queueEntry);

        return redirect()->back()->with('success', 'Atendimento finalizado com sucesso.');
    }
}
