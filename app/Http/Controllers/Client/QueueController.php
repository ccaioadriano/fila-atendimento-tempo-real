<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Models\QueueEntry;
use App\Services\QueueService;
use Inertia\Inertia;
use Inertia\Response;

class QueueController extends Controller
{
    public function __construct(
        private QueueService $queueService
    ) {
    }

    /**
     * Exibe a página para entrar na fila
     */
    public function join(): Response
    {
        return Inertia::render('Client/JoinQueue');
    }

    /**
     * Processa a entrada na fila
     */
    public function store()
    {
        $queueEntry = $this->queueService->joinQueue();

        return redirect()->route('queue.status', $queueEntry->id);
    }

    /**
     * Exibe o status atual da fila para o cliente
     */
    public function status(QueueEntry $queueEntry): Response
    {
        return Inertia::render('Client/QueueStatus', [
            'queueEntry' => [
                'id' => $queueEntry->id,
                'status' => $queueEntry->status,
                'position' => $queueEntry->position,
            ],
        ]);
    }
}
